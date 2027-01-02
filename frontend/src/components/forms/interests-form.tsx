import {
	keepPreviousData,
	useMutation,
	useQuery,
	useQueryClient,
} from '@tanstack/react-query'
import { toast } from '@yusufceng1z/ding-react'
import { PlusIcon, XIcon } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { DestructiveDialog } from '#/components/dialogs/destructive-dialog'
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from '#/components/ui/combobox'
import { apiFetch } from '#/lib/api'

interface Interest {
	id: number
	name: string
}

type InterestOption =
	| { kind: 'existing', id: number, name: string }
	| { kind: 'create', name: string }

const MIN_INTEREST_LENGTH = 3
const MAX_INTEREST_LENGTH = 100
const SEARCH_DEBOUNCE_MS = 250
const HORSE_INTERESTS_KEY = ['horse-interests'] as const
const INTERESTS_KEY = ['interests'] as const

export function InterestForm() {
	const queryClient = useQueryClient()
	const [search, setSearch] = useState('')
	const [debouncedSearch, setDebouncedSearch] = useState('')

	useEffect(() => {
		const next = search.trim()
		if (!next) {
			setDebouncedSearch('')
			return
		}

		const timer = setTimeout(() => {
			setDebouncedSearch(next)
		}, SEARCH_DEBOUNCE_MS)

		return () => clearTimeout(timer)
	}, [search])

	const {
		data: horseInterests = [],
		isPending: isLoadingHorseInterests,
		isError: isHorseInterestsError,
	} = useQuery({
		queryKey: HORSE_INTERESTS_KEY,
		queryFn: () => apiFetch<Interest[]>('/api/horses/interests'),
	})

	const { data: suggestions = [], isPending: isLoadingSuggestions } = useQuery({
		queryKey: [...INTERESTS_KEY, debouncedSearch],
		queryFn: () => {
			const url = debouncedSearch
				? `/api/interests?name=${encodeURIComponent(debouncedSearch)}`
				: '/api/interests'
			return apiFetch<Interest[]>(url)
		},
		placeholderData: keepPreviousData,
	})

	const addInterest = useMutation({
		mutationFn: (name: string) =>
			apiFetch<Interest>('/api/interests', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name }),
			}),
		onSuccess: (created) => {
			queryClient.setQueryData<Interest[]>(HORSE_INTERESTS_KEY, (prev = []) =>
				prev.some((i) => i.id === created.id) ? prev : [...prev, created],
			)
			queryClient.invalidateQueries({ queryKey: INTERESTS_KEY })
			setSearch('')
			setDebouncedSearch('')
		},
		onError: (err) => {
			toast.error('Could not add interest.')
			console.error(err)
		},
	})

	const removeInterest = useMutation({
		mutationFn: (id: number) =>
			apiFetch<void>('/api/horses/remove-interest', {
				method: 'DELETE',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ id }),
			}),
		onMutate: async (id) => {
			await queryClient.cancelQueries({ queryKey: HORSE_INTERESTS_KEY })
			const removed = queryClient
				.getQueryData<Interest[]>(HORSE_INTERESTS_KEY)
				?.find((i) => i.id === id)

			queryClient.setQueryData<Interest[]>(HORSE_INTERESTS_KEY, (prev = []) =>
				prev.filter((i) => i.id !== id),
			)

			return { removed }
		},
		onError: (err, _id, context) => {
			if (context?.removed) {
				const removed = context.removed
				queryClient.setQueryData<Interest[]>(
					HORSE_INTERESTS_KEY,
					(prev = []) =>
						prev.some((i) => i.id === removed.id) ? prev : [...prev, removed],
				)
			}
			toast.error('Could not remove interest.')
			console.error(err)
		},
		onSettled: () => {
			queryClient.invalidateQueries({ queryKey: HORSE_INTERESTS_KEY })
		},
	})

	const trimmed = search.trim()
	const normalizedQuery = trimmed.toLowerCase()

	const exactMatchInHorse = useMemo(
		() =>
			normalizedQuery.length > 0 &&
			horseInterests.some((i) => i.name.toLowerCase() === normalizedQuery),
		[horseInterests, normalizedQuery],
	)

	const options = useMemo<InterestOption[]>(() => {
		const horseIds = new Set(horseInterests.map((i) => i.id))
		const available: InterestOption[] = suggestions
			.filter((i) => !horseIds.has(i.id))
			.map((i) => ({ kind: 'existing', id: i.id, name: i.name }))

		const existsInSuggestions = suggestions.some(
			(i) => i.name.toLowerCase() === normalizedQuery,
		)

		const canCreate =
			trimmed.length >= MIN_INTEREST_LENGTH &&
			trimmed.length <= MAX_INTEREST_LENGTH &&
			!existsInSuggestions &&
			!exactMatchInHorse

		if (canCreate) {
			available.push({ kind: 'create', name: trimmed })
		}

		return available
	}, [
		horseInterests,
		suggestions,
		normalizedQuery,
		trimmed,
		exactMatchInHorse,
	])

	const emptyMessage = useMemo(() => {
		if (isLoadingSuggestions) return 'Searching...'
		if (trimmed.length > 0 && trimmed.length < MIN_INTEREST_LENGTH) {
			return `Type at least ${MIN_INTEREST_LENGTH} characters to create a new interest.`
		}
		if (trimmed.length > MAX_INTEREST_LENGTH) {
			return `Interest names must be ${MAX_INTEREST_LENGTH} characters or fewer.`
		}
		if (exactMatchInHorse) return 'You already added this interest.'
		return 'No interests found.'
	}, [isLoadingSuggestions, trimmed.length, exactMatchInHorse])

	return (
		<div className="flex flex-col gap-4">
			{isLoadingHorseInterests ? (
                <p className="text-center text-sm text-muted-foreground">
                    Loading interests...
                </p>
            ) : isHorseInterestsError ? (
                <p className="text-center text-sm text-destructive">
                    Could not load your interests.
                </p>
            ) : horseInterests.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">
                    No interests yet — search or create one below.
                </p>
            ) : (
                <ul className="flex flex-wrap gap-2">
                    {horseInterests.map((interest) => (
                        <li
                            key={interest.id}
                            className="inline-flex items-center gap-1 rounded-full border border-border bg-secondary py-1 pr-1.5 pl-3 text-sm font-medium text-secondary-foreground"
                        >
                            <span>{interest.name}</span>
                            <DestructiveDialog
                                title={`Remove ${interest.name}?`}
                                description={`This will remove "${interest.name}" from your interests.`}
                                confirmLabel="Remove"
                                onConfirm={() => removeInterest.mutate(interest.id)}
                            >
                                <button
                                    type='button'
                                    aria-label={`Remove ${interest.name}`}
                                    className="inline-flex size-5 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                                >
                                    <XIcon className="size-3.5" />
                                </button>
                            </DestructiveDialog>
                        </li>
                    ))}
                </ul>
            )}

			<Combobox<InterestOption>
				items={options}
				value={null}
				filter={null}
				autoHighlight
				inputValue={search}
				onInputValueChange={(next, details) => {
					if (details.reason === 'item-press') return
					setSearch(next)
				}}
				onValueChange={(option) => {
					if (!option || addInterest.isPending) return
					addInterest.mutate(option.name)
				}}
				itemToStringLabel={(item) => item.name}
				itemToStringValue={(item) => item.name}
				isItemEqualToValue={(a, b) => a.kind === b.kind && a.name === b.name}
				disabled={addInterest.isPending}
			>
				<ComboboxInput
					className='w-full'
					placeholder='Search or create an interest...'
					showClear={search.length > 0}
				/>
				<ComboboxContent>
					<ComboboxEmpty>{emptyMessage}</ComboboxEmpty>
					<ComboboxList>
						{(option: InterestOption) =>
							option.kind === 'create' ? (
								<ComboboxItem
									key={`create-${option.name}`}
									value={option}
									className='font-medium text-primary'
								>
									<PlusIcon className='size-4' />
									<span>Create "{option.name}"</span>
								</ComboboxItem>
							) : (
								<ComboboxItem key={option.id} value={option}>
									{option.name}
								</ComboboxItem>
							)
						}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
		</div>
	)
}

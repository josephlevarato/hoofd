import type { HorseProfile } from '#/types/horse'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import useHorseStore from '#/stores/auth'
import { toast } from '@yusufceng1z/ding-react'
import { useForm } from '@tanstack/react-form'

import { z } from 'zod'

import {
    Card,
    CardContent,
    CardHeader,
    CardDescription,
} from '#/components/ui/card'

import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import {
    Field,
    FieldGroup,
    FieldLabel,
} from '#/components/ui/field'
import { RadioGroupChoiceCard } from '#/components/ui/choice-card'
import { Textarea } from '#/components/ui/textarea'

export const Route = createFileRoute('/profile')({
    component: RouteComponent,
    beforeLoad: () => {
        const { authenticated } = useHorseStore.getState()
        if (!authenticated) {
            throw Route.redirect({
                to: '/login',
            })
        }
    }
})

const ZodSchema = z.object({
    username: z.string().min(3),
    picture: z.union([z.file(), z.undefined()]),
    gender: z.enum(['male', 'female', 'other']),
    height: z.number().int().min(100).max(250),
    width: z.number().int().min(40).max(200),
    biography: z.string().min(10),
    city: z.string().min(3),
    country: z.string().min(3),
})

const choices = [
    {
        title: 'Male',
        value: 'male',
        description: 'Bro is a stallion'
    },
    {
        title: 'Female',
        value: 'female',
        description: 'Sis is about to slayyyy'
    },
    {
        title: 'Other',
        value: 'other',
        description: 'Genders are overrated anyway'
    }
]

const PROFILE_TOAST_ID = 'profile'

function RouteComponent() {
    const { updateProfile } = useHorseStore()
    const navigate = useNavigate({ from: '/profile' })

    const form = useForm({
        defaultValues: {
            username: '',
            gender: '',
            biography: '',
            picture: undefined as File | undefined,
            height: 0,
            width: 0,
            city: '',
            country: '',
        },
        validators: {
            onChange: ZodSchema
        },
        onSubmit: async ({ value }) => {
            toast.loading('Creating your profile...', { id: PROFILE_TOAST_ID })

            try {
                const formData = new FormData()
                formData.append('username', value.username)
                formData.append('biography', value.biography)
                formData.append('gender', value.gender)
                if (value.picture) formData.append('picture', value.picture)
                formData.append('bodyHeight', String(value.height))
                formData.append('bodyWidth', String(value.width))
                formData.append('city', value.city)
                formData.append('country', value.country)

                const res = await fetch('/api/horses/profile', {
                    method: 'POST',
                    credentials: 'include',
                    body: formData
                })
                
                if (res.ok) {
                    toast.success('Profile created!', { id: PROFILE_TOAST_ID })

                    const profile: HorseProfile = await res.json()
                    updateProfile(profile)
                    navigate({ to: '/' })
                } else {
                    throw new Error(`Profile creation failed (${res.status})`)
                }
            } catch (e) {
                toast.error('Could not save your profile informations', {
                    id: PROFILE_TOAST_ID,
                    duration: 5_000,
                })
                console.error(e)
            }
        }
    })

    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-3xl text-center font-bold">
                Create your profile
            </h1>
            <Card>
                <CardHeader>
                    <CardDescription className="text-center">
                        Complete your profile so other horses can find you
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form
                        onSubmit={(e) => {
                            e.preventDefault()
                            e.stopPropagation()
                            form.handleSubmit()
                        }}
                    >
                        <FieldGroup>
                            <form.Field
                                name="username"
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Username
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <form.Field
                                name="biography"
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Biography
                                            </FieldLabel>
                                            <Textarea
                                                id={field.name}
                                                name={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <form.Field
                                name="gender"
                                children={(field) => (
                                    <Field>
                                        <FieldLabel>
                                            Gender
                                        </FieldLabel>
                                        <RadioGroupChoiceCard
                                            id={field.name}
                                            name={field.name}
                                            value={field.state.value}
                                            onChange={(g) => {
                                                if (g) field.handleChange(g)
                                            }}
                                            onBlur={field.handleBlur}
                                            choices={choices}
                                        />
                                    </Field>
                                )}
                            />

                            <form.Field
                                name="picture"
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Picture
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                onBlur={field.handleBlur}
                                                type="file"
                                                accept="image/*"
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                onChange={(e) => field.handleChange(e.target.files?.[0])}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <div className="flex gap-2">
                                <form.Field
                                    name="height"
                                    children={(field) => {
                                        return (
                                            <Field>
                                                <FieldLabel htmlFor={field.name}>
                                                    Height
                                                </FieldLabel>
                                                <Input
                                                    id={field.name}
                                                    name={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    type="number"
                                                    aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                    onChange={(e) => field.handleChange(Number(e.target.value))}
                                                />
                                            </Field>
                                        )
                                    }}
                                />
                                <form.Field
                                    name="width"
                                    children={(field) => {
                                        return (
                                            <Field>
                                                <FieldLabel htmlFor={field.name}>
                                                    Width
                                                </FieldLabel>
                                                <Input
                                                    id={field.name}
                                                    name={field.name}
                                                    value={field.state.value}
                                                    onBlur={field.handleBlur}
                                                    type="number"
                                                    aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                    onChange={(e) => field.handleChange(Number(e.target.value))}
                                                />
                                            </Field>
                                        )
                                    }}
                                />
                            </div>

                            <form.Field
                                name="city"
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                City
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <form.Field
                                name="country"
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Country
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                onChange={(e) => field.handleChange(e.target.value)}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <form.Subscribe
                                selector={(state) => [state.canSubmit, state.isSubmitting]}
                                children={([canSubmit, isSubmitting]) => (
                                    <Button type="submit" disabled={!canSubmit || isSubmitting}>
                                        Save
                                    </Button>
                                )}
                            />
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

import { useState, useEffect } from 'react'

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@/components/ui/combobox'

interface Interest {
    id: number
    name: string
}

export function InterestForm() {
    const [interests, setInterests] = useState<Interest[]>([])

    useEffect(() => {
        fetch('/api/horses/interests')
            .then((r) => r.json())
            .then((d: Interest[]) => {
                setInterests(d)
            })
    }, [])

    return (
        <Combobox
            items={interests}
            itemToStringValue={(i) => i.name}
            >
            <ComboboxInput placeholder="Select an interest or create one" />
            <ComboboxContent>
                <ComboboxEmpty>No items found.</ComboboxEmpty>
                <ComboboxList>
                {(interest) => (
                    <ComboboxItem key={interest.value} value={interest.id}>
                    {interest.name}
                    </ComboboxItem>
                )}
                </ComboboxList>
            </ComboboxContent>
        </Combobox>
    )
}
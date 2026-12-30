import React, { useState } from 'react'
import z from 'zod'
import { useForm } from '@tanstack/react-form'
import { Button } from '#/components/ui/button'
import { Input } from '#/components/ui/input'
import { RadioGroupChoiceCard } from '#/components/ui/choice-card'
import { Textarea } from '#/components/ui/textarea'
import { ProfileImage } from '#/components/ui/profile-image'

import {
    Field,
    FieldGroup,
    FieldLabel,
} from '#/components/ui/field'

const ZodProfileForm = z.object({
    username: z.string().min(3),
    picture: z.union([z.file(), z.undefined()]),
    gender: z.enum(['male', 'female', 'other']),
    height: z.number().int().min(100).max(250),
    width: z.number().int().min(40).max(200),
    biography: z.string().min(10),
    city: z.string().min(3),
    country: z.string().min(3),
})

interface Props {
    onSubmit: (value: z.infer<typeof ZodProfileForm>) => Promise<void>
    profileUrl?: string
    defaultValues?: z.infer<typeof ZodProfileForm>
}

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

export function ProfileForm({ onSubmit, profileUrl ,defaultValues }: Props) {

    const [preview, setPreview] = useState(profileUrl ?? '')

    const createPreview = (e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) setPreview(URL.createObjectURL(file))
    }

    const form = useForm({
        defaultValues: defaultValues ?? {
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
            onChange: ZodProfileForm
        },
        onSubmit: ({ value }) => onSubmit(ZodProfileForm.parse(value)),
    })

    return (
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
                                <div className="flex gap-2 items-center">
                                    {preview && (
                                         <ProfileImage
                                            url={preview}
                                            fallback="preview"
                                        />
                                    )}

                                    <Input
                                        id={field.name}
                                        name={field.name}
                                        onBlur={field.handleBlur}
                                        type="file"
                                        accept="image/*"
                                        aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                        onChange={(e) => {
                                            createPreview(e)
                                            field.handleChange(e.target.files?.[0])
                                        }}
                                    />
                                </div>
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
    )
}

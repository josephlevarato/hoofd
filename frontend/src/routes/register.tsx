import { createFileRoute, Link, useNavigate } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'
import { toast } from '@yusufceng1z/ding-react'
import useHorseStore from '#/stores/auth'
import { format, sub, isBefore } from 'date-fns'

import {
    Card,
    CardContent,
    CardHeader,
    CardDescription,
} from '#/components/ui/card'
import z from 'zod'
import { Button } from '#/components/ui/button'
import { DatePicker } from '#/components/ui/date-picker'
import { Input } from '#/components/ui/input'

import {
    Field,
    FieldGroup,
    FieldLabel,
    FieldDescription,
} from '#/components/ui/field'

function isLegal(date: Date | undefined) {
    if (!date) return false
    const minimum = sub(new Date(), { years: 18 })

    return isBefore(date, minimum)
}

const REGISTER_TOAST_ID = 'register'

export const Route = createFileRoute('/register')({
  component: RouteComponent,
  beforeLoad: () => {
        const { authenticated, horse } = useHorseStore.getState()
        if (authenticated && !!horse) {
            throw Route.redirect({
                to: horse.profile ? '/' : '/profile/create',
            })
        }
    }
})

const ZodSchema = z.object({
    email: z.email().nonempty(),
    password: z.string().min(6).nonempty(),
    confirm: z.string(),
    birthday: z.union([z.date(), z.undefined()]),
})
    .refine((data) => data.confirm === data.password, {
        message: "Passwords are not matching",
        path: ['confirm'],
    })
    .refine((data) => data.birthday !== undefined, {
        message: "Birthday is required",
        path: ['birthday'],
    })
    .refine((data) => isLegal(data.birthday), {
        message: 'You need to be at least 18 years old',
        path: ['birthday'],
    })

function RouteComponent() {
    const navigate = useNavigate({ from: '/register' })
    const createAccount = async(payload: z.infer<typeof ZodSchema>) => {
        const res = await fetch('/api/auth/register', {
            method: 'POST',
            credentials: 'include',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: payload.email,
                password: payload.password,
                birthday: format(payload.birthday!, 'yyyy-MM-dd')
            })
        })

        if (!res.ok) {
            throw new Error(`Register failed (${res.status})`)
        }
    }

    const form = useForm({
        defaultValues: {
            email: '',
            password: '',
            confirm: '',
            birthday: undefined as Date | undefined,
        },
        validators: {
            onChange: ZodSchema,
        },
        onSubmit: async ({ value }) => {
            toast.loading('Creating account...', { id: REGISTER_TOAST_ID })
            try {
                await createAccount(value)
                toast.success('Welcome!', { id: REGISTER_TOAST_ID })
                navigate({ to: '/profile/create' })
            } catch (e) {
                toast.error('Something did not work out', {
                    id: REGISTER_TOAST_ID,
                    duration: 5_000,
                })

                console.error(e)
            }
        }
    })

    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-3xl text-center font-bold">
                Join the herd
            </h1>
            <Card>
                <CardHeader>
                    <CardDescription className="text-center">
                        Create your account, then build your profile.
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
                                name="email"
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Email
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                type="email"
                                                onChange={(e) => field.handleChange(e.target.value)}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <form.Field
                                name="password"
                                validators={{
                                onChange: ({ value }) =>
                                    !value
                                    ? 'Field is required'
                                    :  undefined,
                                }}
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Password
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                type="password"
                                                onChange={(e) => field.handleChange(e.target.value)}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <form.Field
                                name="confirm"
                                validators={{
                                onChange: ({ value }) =>
                                    !value
                                    ? 'Field is required'
                                    :  undefined,
                                }}
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Repeat password
                                            </FieldLabel>
                                            <Input
                                                id={field.name}
                                                name={field.name}
                                                value={field.state.value}
                                                onBlur={field.handleBlur}
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                                type="password"
                                                onChange={(e) => field.handleChange(e.target.value)}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <form.Field
                                name="birthday"
                                children={(field) => {
                                    return (
                                        <Field>
                                            <FieldLabel htmlFor={field.name}>
                                                Birthday
                                            </FieldLabel>
                                            <DatePicker
                                                id={field.name}
                                                name={field.name}
                                                value={field.state.value}
                                                onChange={(date) => {
                                                    if (date) {
                                                        field.handleChange(date)
                                                    }
                                                }}
                                                onBlur={field.handleBlur}
                                                aria-invalid={field.state.meta.isTouched && !field.state.meta.isValid}
                                            />
                                        </Field>
                                    )
                                }}
                            />

                            <form.Subscribe
                                selector={(state) => [state.canSubmit, state.isSubmitting]}
                                children={([canSubmit, isSubmitting]) => (
                                    <Button type="submit" disabled={!canSubmit || isSubmitting}>
                                        Register
                                    </Button>
                                )}
                            />
                            <FieldDescription className="text-center">
                                Already have an account? <Link to="/login">Log in</Link>
                            </FieldDescription>
                        </FieldGroup>
                    </form>
                </CardContent>
            </Card>
        </div>
    )
}

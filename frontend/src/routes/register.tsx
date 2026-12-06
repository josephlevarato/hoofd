import { createFileRoute } from '@tanstack/react-router'
import { useForm } from '@tanstack/react-form'

import {
    Card,
    CardContent,
    CardHeader,
    CardDescription,
} from '#/components/ui/card'
import z from 'zod'

export const Route = createFileRoute('/register')({
  component: RouteComponent,
})

const ZodSchema = z.object({
    email: z.email().nonempty(),
    password: z.string().min(6).nonempty(),
    confirm: z.string()
})
    .refine((data) => data.confirm === data.password, {
        message: "Passwords are not matching",
        path: ['confirm'],
    })

function RouteComponent() {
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

                </CardContent>
            </Card>
        </div>
    )
}

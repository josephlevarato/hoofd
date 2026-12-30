import type { HorseProfile, HorseProfileForm } from '#/types/horse'
import { ProfileForm } from '#/components/forms/profile-form'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import useHorseStore from '#/stores/auth'
import { toast } from '@yusufceng1z/ding-react'

import {
    Card,
    CardContent,
    CardHeader,
    CardDescription,
} from '#/components/ui/card'

export const Route = createFileRoute('/profile/create')({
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

const PROFILE_TOAST_ID = 'profile'

function RouteComponent() {
    const { updateProfile } = useHorseStore()
    const navigate = useNavigate({ from: '/profile/create' })

    async function handleSubmit(value: HorseProfileForm) {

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
                    <ProfileForm onSubmit={handleSubmit} />
                </CardContent>
            </Card>
        </div>
    )
}

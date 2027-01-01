import type { HorseProfile, HorseProfileForm } from '#/types/horse'
import BottomNavigation from '#/components/ui/bottom-navigation'
import { InterestForm } from '#/components/forms/interests-form'
import { createFileRoute } from '@tanstack/react-router'
import useHorseStore from '#/stores/auth'
import { ProfileForm } from '#/components/forms/profile-form'
import { toast } from '@yusufceng1z/ding-react'

import {
    Card,
    CardContent,
    CardHeader,
    CardDescription,
} from '#/components/ui/card'

export const Route = createFileRoute('/profile/edit')({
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
    const profile = useHorseStore((state) => state.horse?.profile)

    async function updateHorseProfile(value: HorseProfileForm) {
        toast.loading('Updating your profile...', { id: PROFILE_TOAST_ID })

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
                method: 'PUT',
                credentials: 'include',
                body: formData
            })

            if (res.ok) {
                toast.success('Profile updated!', { id: PROFILE_TOAST_ID })

                const profile: HorseProfile = await res.json()
                updateProfile(profile)
            } else {
                throw new Error(`Profile update failed (${res.status})`)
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
                Your profile
            </h1>
            <Card>
                <CardHeader>
                    <CardDescription className="text-center">
                        Tell us more about what makes you... you.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <InterestForm />
                </CardContent>
            </Card>
            <hr />
            <Card className="mb-18">
                <CardHeader>
                    <CardDescription className="text-center">
                        Complete your profile so other horses can find you
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {profile && (
                        <ProfileForm
                            profileUrl={profile.picture}
                            defaultValues={{
                                username: profile.username,
                                picture: undefined,
                                biography: profile.biography,
                                gender: profile.gender,
                                height: profile.bodyHeight,
                                width: profile.bodyWidth,
                                city: profile.city,
                                country: profile.country,
                            }}
                            onSubmit={updateHorseProfile}
                        />
                    )}
                </CardContent>
            </Card>
            <BottomNavigation />
        </div>
    )
}

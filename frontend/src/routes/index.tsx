import { createFileRoute } from '@tanstack/react-router'
import useHorseStore from '#/stores/auth'
import BottomNavigation from '#/components/ui/bottom-navigation'

export const Route = createFileRoute('/')({
  component: Home,
  beforeLoad: () => {
    const { authenticated } = useHorseStore.getState()
    if (!authenticated) {
      throw Route.redirect({
        to: '/login',
      })
    }
    
    const { horse } = useHorseStore.getState()
    if (!horse?.profile) {
      throw Route.redirect({
        to: '/profile/create',
      })
    }
  }
})

function Home() {
  return (
    <div>
      <p className="mt-4 text-lg">
        Edit <code>src/routes/index.tsx</code> to get started.
      </p>
      <BottomNavigation />
    </div>
  )
}

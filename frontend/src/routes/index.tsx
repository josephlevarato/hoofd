import { createFileRoute } from '@tanstack/react-router'
import useHorseStore from '#/stores/auth'

export const Route = createFileRoute('/')({
  component: Home,
  beforeLoad: () => {
    /* const authenticated = useHorseStore((h) => h.authenticated)
    if (!authenticated) {
      throw Route.redirect({
        to: '/login',
      })
    } */
  }
})

function Home() {
  return (
    <div className="p-8">
      <p className="mt-4 text-lg">
        Edit <code>src/routes/index.tsx</code> to get started.
      </p>
    </div>
  )
}

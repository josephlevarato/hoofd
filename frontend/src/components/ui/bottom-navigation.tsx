import { useNavigate, useLocation } from '@tanstack/react-router'
import { Globe, Target, ChessKnight } from 'lucide-react'

import { Button } from '#/components/ui/button'

export default function BottomNavigation() {
    const location = useLocation()
    const navigate = useNavigate()

    return (
        <nav className="btm-nvgtn fixed bottom-0 left-0 right-0 border-t border-gray-200">
            <div className="flex justify-center gap-1 items-center  p-4">
                <Button
                    variant={location.pathname === '/' ? 'default' : 'ghost'}
                    onClick={() => navigate({ to: '/' })}
                >
                    <Globe />
                    Discover
                </Button>
                <Button
                    variant={location.pathname === '/matches' ? 'default' : 'ghost'}
                    onClick={() => navigate({ to: '/matches' })}
                >
                    <Target />
                    Matches
                </Button>
                <Button
                    variant={location.pathname === '/profile/edit' ? 'default' : 'ghost'}
                    onClick={() => navigate({ to: '/profile/edit' })}
                >
                    <ChessKnight />
                    Profile
                </Button>
            </div>
        </nav>
    )
}
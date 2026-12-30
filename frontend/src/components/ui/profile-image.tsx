import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@/components/ui/avatar'

interface Props {
    width?: number
    url: string
    fallback: string
}

export function ProfileImage({ url, fallback, width = 24 }: Props) {
    return (
        <Avatar className={`h-${width} w-${width}`}>
            <AvatarImage src={url} alt={fallback} />
            <AvatarFallback>{fallback}</AvatarFallback>
        </Avatar>
    )
}
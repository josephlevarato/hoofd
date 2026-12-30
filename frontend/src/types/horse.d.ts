export enum Gender {
    MALE = "male",
    FEMALE = "female",
    OTHER = "other",
}

export interface Horse {
    id: string
    email: string
    birthday: string
    profile: HorseProfile | null
}

export interface HorseProfile {
    id: number
    picture: string
    username: string
    biography: string
    gender: Gender
    birthday: string
    bodyHeight: number
    bodyWidth: number
    city: string
    country: string
}

export interface HorseProfileForm {
    picture?: File
    username: string
    biography: string
    gender: 'male' | 'female' | 'other'
    height: number
    width: number
    city: string
    country: string
}

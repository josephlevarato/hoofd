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
    gender: Gender
    birthday: string
    bodyHeight: number
    bodyLength: number
    city: string
    country: string
}

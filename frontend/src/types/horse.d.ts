export enum Gender {
    MALE = "MALE",
    FEMALE = "FEMALE",
    OTHER = "OTHER"
}

export interface Horse {
    id: string
    email: string
    birthday: string
    profile: HorseProfile | null
}

export interface HorseProfile {
    picture: string
}

/*     firstName:  string
    lastName:   string
    email:      string
    picture:    string
    gender:     Gender
    birthday:   Date
    bodyHeight: number
    bodyLength: number
    city:       string
    country:    string */
import useHorseStore from '#/stores/auth'

export class ApiError extends Error {
    constructor(public status: number, message: string) {
        super(message ?? `API Error (${status})`)
    }
}

let onUnauthorized: (() => void) | null = null

export function registerUnauthorizedHandler(handler: () => void) {
    onUnauthorized = handler
}

export async function apiFetch<T>(
    input: RequestInfo | URL,
    init?: RequestInit &  { skipAuthRedirect?: boolean },
): Promise<T> {
    const { skipAuthRedirect, ...fetchInit } = init ?? {}

    const res = await fetch(input, {
        credentials: 'include',
        ...fetchInit,
    })

    if (res.status === 401 && !skipAuthRedirect) {
        useHorseStore.getState().clearAuth()
        onUnauthorized?.()
        throw new ApiError(res.status, 'Unauthorized')
    }

    if (res.status === 204) {
        return undefined as T
    }

    if (!res.ok) {
        const message = await res.text()
        throw new ApiError(res.status, message)
    }

    return res.json() as Promise<T>
}
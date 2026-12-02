export type UserResponse = {
    fullName: string
    email: string
    role: UserRole
}

export type UserRequest = {
    email: string
    password: string
    confirmpw: string
    fullName: string
}

export type UserProviderType = {
    user: UserResponse | undefined
    isLoading: boolean
}

export type RecoveryPwDto = {
    otpCode: string
    password: string
}

export type UserRole = "ADMIN" | "USER"

export type TeamMemberUpdate = UserResponse & {
    active: boolean
}

export type TeamMember = TeamMemberUpdate & {
    id: number
    createdAt: string
    updatedAt: string | null
    hasPhoto: boolean
}

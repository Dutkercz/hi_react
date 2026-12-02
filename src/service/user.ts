import type { RecoveryPwDto, TeamMember, TeamMemberUpdate, UserRequest, UserResponse } from "@/types/user"
import { axiosService } from "./axiosService"

export const userService = {
    me: async () : Promise<UserResponse> => {
        const response = await axiosService.get("/users")
        return response.data 
    },
    listTeam: async (signal?: AbortSignal) => {
        const response = await axiosService.get<TeamMember[]>("/users/team", { signal })
        return response.data
    },
    updateTeamMember: async (id: number, data: TeamMemberUpdate) => {
        const response = await axiosService.put<TeamMember>(`/users/team/${id}`, data)
        return response.data
    },
    deleteTeamMember: async (id: number) => {
        await axiosService.delete(`/users/team/${id}`)
    },
    getTeamMemberPhoto: async (id: number, signal?: AbortSignal) => {
        const response = await axiosService.get<Blob>(`/users/team/${id}/photo`, {
            responseType: "blob",
            signal,
        })
        return response.data
    },
    uploadImage: async (image: File) => {
        const formData = new FormData()
        formData.append("file", image)

        const response = await axiosService.post("/users/updaload-img", formData, {
            headers: {
                "Content-Type": "multipart/form-data"
            }
        })
        return response.data
    },
    getImg: async () => {
        const response = await axiosService.get("/users/download-img", {
            responseType: 'blob'
          });
          return URL.createObjectURL(response.data)
    },
    registerUser: async (data: UserRequest) : Promise<UserResponse> => {
        const response = await axiosService.post<UserResponse>("/users", data, {
            withCredentials: true
        })
        return response.data
    },
    sendRecoveryPwEmail: async (email: string) => {
        const response = await axiosService.post(`/users/recovery-pw/${email}`)
        return response.data
    },
    recoveryPwRedefine: async (redefineDto : RecoveryPwDto) => {
        const response = await axiosService.post(`/users/recovery-pw`, redefineDto)
        return response.data
    }
}

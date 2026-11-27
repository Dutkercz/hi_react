import { axiosService } from "@/service/axiosService"
import type { RoomDashboardDto, RoomUpdateRequest } from "@/types/room"

export const roomService = {
    getAll: async (): Promise<RoomDashboardDto> => {
        const response = await axiosService.get("/rooms")
        return response.data
    },
    updateRoomConfig: async (id: number, room: RoomUpdateRequest) => {
        const response = await axiosService.patch(`/rooms/${id}`, room)
        return response.data
    },
    addRoom: async () => {
        const response = await axiosService.post("/rooms")
        return response.data
    },
    deleteRoom: async (id: number) => {
        const response = await axiosService.delete(`/rooms/${id}`)
        return response.data
    }
}

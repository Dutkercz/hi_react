import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import type { AxiosError } from "axios"
import { toast } from "sonner"
import { roomService } from "@/service/room"
import type { BackendError } from "@/types/backendError"
import type { RoomUpdateRequest } from "@/types/room"

export const useAdminRooms = () => {
  const queryClient = useQueryClient()

  const { data, isLoading, isError } = useQuery({
    queryKey: ["rooms"],
    queryFn: () => roomService.getAll(),
  })

  const updateRoomConfigMutation = useMutation({
    mutationFn: ({ id, room }: { id: number; room: RoomUpdateRequest }) => {
      return roomService.updateRoomConfig(id, room)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] })
      toast.success("Sucesso ao atualizar a configuração do apartamento")
    },
    onError: (erro: AxiosError<BackendError>) => {
      const mensagemApi = erro.response?.data?.detail || "Erro desconhecido"
      toast.error("Erro ao atualizar a configuração do apartamento: " + mensagemApi)
    },
  })

  const handleSubmitEdit = (id: number, room: RoomUpdateRequest) => {
    updateRoomConfigMutation.mutate({ id, room })
  }

  const addRoomMutation = useMutation({
    mutationFn: () => roomService.addRoom(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] })
      toast.success("Sucesso ao adicionar novo Apartamento")
    },
    onError: (error: AxiosError<BackendError>) => {
      toast.error(
        "Erro ao adicionar apartamento: " + error.response?.data.detail
      )
    },
  })

  const handleAddRoom = () => {
    addRoomMutation.mutate()
  }

  const deleteRoomMutation = useMutation({
    mutationFn: (id: number) => roomService.deleteRoom(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["rooms"] })
      toast.success("Sucesso ao excluir Apartamento")
    },
    onError: (error: AxiosError<BackendError>) => {
      toast.error("Erro ao excluir apartamento: " + error.response?.data.detail)
    },
  })

  const handleDeleteRoom = (id: number) => {
    deleteRoomMutation.mutate(id)
  }

  const rooms =
    data?.rooms
      ?.slice()
      .sort(
        (first, second) => Number(first.roomNumber) - Number(second.roomNumber)
      ) ?? []

  return {
    rooms,
    isLoading,
    isError,
    handleSubmitEdit,
    handleAddRoom,
    handleDeleteRoom,
  }
}

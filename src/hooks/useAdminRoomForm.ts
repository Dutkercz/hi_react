import { useState } from "react"
import type { RoomResponse, RoomUpdateRequest } from "@/types/room"

export const useAdminRoomForm = (
  room: RoomResponse,
  onSubmitEdit: (id: number, update: RoomUpdateRequest) => void
) => {
  const [singleBeds, setSingleBeds] = useState(String(room.singleBeds))
  const [doubleBeds, setDoubleBeds] = useState(String(room.doubleBeds))

  const confirmEdit = () => {
    onSubmitEdit(room.id, {
      singleBeds: Number(singleBeds),
      doubleBeds: Number(doubleBeds),
    })
  }

  return { singleBeds, setSingleBeds, doubleBeds, setDoubleBeds, confirmEdit }
}

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import type { RoomResponse } from "@/types/room"
import ExtendedRoomCard from "./ExtendedRoomCard"
import SimpleRoomCard from "./SimpleRoomCard"

type RoomDetailsDialogProps = {
  room: RoomResponse
  canManageConsumptions: boolean
}

export default function RoomDetailsDialog({
  room,
  canManageConsumptions,
}: RoomDetailsDialogProps) {
  return (
    <Dialog>
      <DialogTrigger
        render={
          <Button
            variant="outline"
            className="h-full w-full min-w-0 items-stretch justify-stretch p-0 text-left whitespace-normal hover:bg-transparent"
          />
        }
      >
        <SimpleRoomCard room={room} />
      </DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
        <DialogTitle className="sr-only">
          Detalhes do apartamento {room.roomNumber ?? "—"}
        </DialogTitle>
        <ExtendedRoomCard
          room={room}
          canManageConsumptions={canManageConsumptions}
        />
      </DialogContent>
    </Dialog>
  )
}

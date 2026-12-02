import { useAdminRooms } from "@/hooks/useAdminRooms"
import SpinnerComp from "@/components/spinner/Spinner"
import { Card, CardDescription, CardTitle } from "@/components/ui/card"
import AdminRoomCard from "./AdminRoomCard"
import { Button } from "../ui/button"
import ErrorComp from "../error/ErrorComp"

const AdminRoom = () => {

    const { rooms, isLoading, isError, handleSubmitEdit, handleAddRoom, handleDeleteRoom } = useAdminRooms()

    if (isLoading) return <SpinnerComp />
    if (isError) return <ErrorComp />

    return (
        <div>
            <CardTitle className="m-1 text-center text-2xl">Gerenciar Apartamentos</CardTitle>
            <CardDescription className="ml-2 text-center">Editar a configuração dos apartamentos</CardDescription>
            <div className="grid gap-2 m-2 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                {rooms.map((room) => (
                    <div key={room.id} className="p-2 border bg-muted rounded-lg">
                        <AdminRoomCard onSubmitEdit={handleSubmitEdit} onSubmitDelete={handleDeleteRoom}
                        room={room} key={room.id} />
                    </div>
                ))}
                <Card className="h-47 flex items-center justify-center border bg-muted rounded-lg">
                    <Button
                        onClick={handleAddRoom} >Adicionar Apartamento</Button>
                </Card>
            </div>
        </div>
    )
}

export default AdminRoom
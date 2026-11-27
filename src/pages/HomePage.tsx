import ExtendedRoomCard from '@/components/room/ExtendedRoomCard'
import { roomService } from '@/service/room'
import { useQuery } from '@tanstack/react-query'
import SpinnerComp from '@/components/spinner/Spinner'
import React from 'react'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import SimpleRoomCard from '@/components/room/SimpleRoomCard'

const HomePage = () => {

  const { data, isLoading } = useQuery({
    queryKey: ['rooms'],
    queryFn: () => roomService.getAll(),
  })

  const orderedRooms = React.useMemo(() => {
    if (!data?.rooms) return [];

    return [...data.rooms].sort((a, b) => {
      if (a.status === 'OCCUPIED' && b.status !== 'OCCUPIED') return -1;
      if (a.status !== 'OCCUPIED' && b.status === 'OCCUPIED') return 1;
      return 0;
    });
  }, [data]);

  if (isLoading) return <><SpinnerComp /></>

  return (
    <Card className='min-h-screen bg-background'>
      <div className='mx-auto'>
        <CardHeader className='mb-4'>
          <CardTitle className='text-xl text-center'>Visão geral</CardTitle>
          <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 
          border rounded-lg bg-muted p-2  gap-2'>
            <Card className='justify-center'>
              <CardContent className='flex items-center justify-around'>
                <CardTitle>{data?.totalRooms}</CardTitle>
                <CardDescription>Apartamentos</CardDescription>
              </CardContent>
            </Card>

            <Card>
              <div className='flex items-center justify-around'>
                <CardTitle>{data?.availableRooms}</CardTitle>
                <CardDescription>Livres</CardDescription>
              </div>
            </Card>

            <Card>
              <div className='flex items-center justify-around'>
                <CardTitle>{data?.occupiedRooms}</CardTitle>
                <CardDescription>Ocupados</CardDescription>
              </div>
            </Card>

            <Card>
              <div className='flex items-center justify-around'>
                <CardTitle>{data?.roomsWithPendingPayment}</CardTitle>
                <CardDescription>Pendente de Acerto</CardDescription>
              </div>
            </Card>

          </div>
        </CardHeader>
        <Separator className="m-4" />
        <CardContent>
          <div className='grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'>
            {orderedRooms.map((room) => (
              <Dialog key={room.id}>
                <DialogTrigger
                  render={<Button
                    variant='outline'
                    className='h-full min-w-0 w-full items-stretch justify-stretch whitespace-normal p-0 text-left hover:bg-transparent'
                  />}
                >
                  <SimpleRoomCard room={room} />
                </DialogTrigger>
                <DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-xl'>
                  <ExtendedRoomCard room={room} />
                </DialogContent>
              </Dialog>
            )
            )}
          </div>
        </CardContent>
      </div>
    </Card>
  )
}

export default HomePage
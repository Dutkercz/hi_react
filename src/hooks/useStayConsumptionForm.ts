import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { isAxiosError } from "axios"
import { toast } from "sonner"
import { getErrorDetail } from "@/lib/backendError"
import { immediatePaymentMethods } from "@/lib/stayConsumptionPayment"
import { stayService } from "@/service/stay"
import type { RoomDashboardDto } from "@/types/room"
import type { StayConsumptionRequest } from "@/types/stays"
import { productsQuery, useProducts } from "./useProducts"
import { stayDetailsKey } from "./useStayDetails"

export const useStayConsumptionForm = (stayId: number, onClose: () => void) => {
  const queryClient = useQueryClient()
  const [quantities, setQuantities] = useState<Partial<Record<number, number>>>(
    {}
  )
  const [payment, setPayment] = useState("")
  const catalog = useProducts()
  const mutation = useMutation({
    mutationFn: (items: StayConsumptionRequest[]) =>
      stayService.addConsumption(stayId, items),
    onSuccess: async (stay) => {
      await Promise.all([
        queryClient.cancelQueries({ queryKey: stayDetailsKey(stayId) }),
        queryClient.cancelQueries({ queryKey: ["rooms"] }),
      ])
      queryClient.setQueryData(stayDetailsKey(stayId), stay)
      queryClient.setQueryData<RoomDashboardDto>(["rooms"], (dashboard) => {
        if (!dashboard) return dashboard
        const { paidPrice, remainingPrice, totalPrice, isPaid } = stay
        const rooms = dashboard.rooms.map((room) =>
          room.stay?.id === stay.id
            ? {
                ...room,
                stay: {
                  ...room.stay,
                  paidPrice,
                  remainingPrice,
                  totalPrice,
                  isPaid,
                },
              }
            : room
        )
        const roomsWithPendingPayment = rooms.filter(
          (room) => room.stay && !room.stay.isPaid
        ).length
        return { ...dashboard, rooms, roomsWithPendingPayment }
      })
      onClose()
      void queryClient.invalidateQueries({ queryKey: ["rooms"] })
      void queryClient.invalidateQueries({ queryKey: productsQuery.queryKey })
      toast.success("Consumo lançado com sucesso!")
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 400) {
        void queryClient.invalidateQueries({ queryKey: productsQuery.queryKey })
      }
    },
  })

  const lines = (catalog.data ?? []).map((product) => ({
    product,
    quantity: quantities[product.id] ?? 0,
  }))
  const subtotal = lines.reduce(
    (total, { product, quantity }) => total + product.price * quantity,
    0
  )
  const overStock = lines.some(
    ({ product, quantity }) => quantity > product.stockQuantity
  )
  const canSubmit =
    catalog.isSuccess &&
    !catalog.isFetching &&
    !mutation.isPending &&
    !overStock &&
    subtotal > 0
  const formError = mutation.isError
    ? (getErrorDetail(mutation.error) ??
      "Não foi possível lançar o consumo. Tente novamente.")
    : overStock && "O estoque mudou. Ajuste as quantidades para continuar."

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!canSubmit) return

    const paymentMethod = immediatePaymentMethods.find(
      (method) => method === payment
    )
    const items = lines.flatMap(({ product, quantity }) =>
      quantity > 0
        ? [
            {
              productId: product.id,
              quantity,
              ...(paymentMethod && { paymentMethod }),
            },
          ]
        : []
    )
    mutation.mutate(items)
  }

  const changeQuantity = (productId: number, delta: -1 | 1) => {
    setQuantities((current) => ({
      ...current,
      [productId]: (current[productId] ?? 0) + delta,
    }))
  }

  return {
    catalog,
    lines,
    subtotal,
    canSubmit,
    formError,
    payment,
    setPayment,
    isSubmitting: mutation.isPending,
    handleSubmit,
    changeQuantity,
  }
}

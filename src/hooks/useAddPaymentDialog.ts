import { useState } from "react"
import type { PaymentMethod } from "@/types/payment"
import type { RoomResponse } from "@/types/room"
import { useAddPayment } from "./useAddPayment"

export const useAddPaymentDialog = (
  room: RoomResponse,
  setOpen: (open: boolean) => void
) => {
  const [amount, setAmount] = useState("")
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("PIX")
  const setOpenAndReset = (open: boolean) => {
    if (!open) {
      setAmount("")
    }
    setOpen(open)
  }
  const { handleSubmit, formatCurrency, remainingPrice, isPending } =
    useAddPayment({ room, setOpen: setOpenAndReset })

  return {
    amount,
    setAmount,
    paymentMethod,
    setPaymentMethod,
    formatCurrency,
    remainingPrice,
    isPending,
    submit: () => handleSubmit(amount, paymentMethod),
  }
}

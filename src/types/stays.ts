import type { PaymentMethod } from "./payment"
import type { StayResponse } from "./room"

export type StayConsumptionRequest = {
    productId: number
    quantity: number
    paymentMethod?: PaymentMethod
}

export type StayConsumption = {
    id: number
    productId: number
    productName: string
    quantity: number
    unitPrice: number
    totalPrice: number
    paymentMethod: PaymentMethod | "WITH_FINANCE_DEPT" | null
}

export type StayDetails = StayResponse & {
    consumptions: StayConsumption[]
}

export type RefundPayment = {
    amount: number
}

export type StayRequest = {
    clientId: number
    roomId: number
    checkIn: string
    checkOut: string
    totalGuests: number
    isPaid: boolean
    method?: PaymentMethod
    stayGuests: StayGuest[]
}

export type StayGuest = {
    name: string
}

export type MonthlyOccupation = {
    roomNumber: string
    checkIn: string
    checkOut: string
    clientName: string
}

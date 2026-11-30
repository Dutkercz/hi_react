import type { StayConsumption } from "@/types/stays"

export const paymentLabels: Record<
  NonNullable<StayConsumption["paymentMethod"]>,
  string
> = {
  PIX: "Pix",
  CASH: "Dinheiro",
  CREDIT_CARD: "Cartão de crédito",
  DEBIT_CARD: "Cartão de débito",
  WITH_FINANCE_DEPT: "Financeiro",
}

export const immediatePaymentMethods = [
  "PIX",
  "CASH",
  "CREDIT_CARD",
  "DEBIT_CARD",
] as const

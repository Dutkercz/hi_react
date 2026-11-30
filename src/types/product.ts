export type ProductRequest = {
  productName: string
  price: number
  stockQuantity: number
}

export type BarProduct = ProductRequest & {
  id: number
}

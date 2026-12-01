import { axiosService } from "@/service/axiosService"
import type { BarProduct, ProductRequest } from "@/types/product"

export const productService = {
  getAll: async (signal?: AbortSignal) => {
    const response = await axiosService.get<BarProduct[]>("/products", {
      signal,
    })
    return response.data
  },
  create: async (product: ProductRequest) => {
    const response = await axiosService.post<BarProduct>("/products", product)
    return response.data
  },
  updateStock: async (id: number, stockQuantity: number) => {
    const response = await axiosService.patch<BarProduct>(`/products/${id}`, {
      stockQuantity,
    })
    return response.data
  },
}

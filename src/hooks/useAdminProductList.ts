import { useState, type FormEvent } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { getErrorDetail } from "@/lib/backendError"
import { productService } from "@/service/product"
import type { BarProduct } from "@/types/product"
import { productsQuery, useProducts } from "./useProducts"
import type { AxiosError } from "axios"
import type { BackendError } from "@/types/backendError"
import { useErrorResponse } from "./errorResponse"

export const useAdminProductList = () => {
  const catalog = useProducts()
  const errorResponse = useErrorResponse()
  const queryClient = useQueryClient()
  const [selectedProduct, setSelectedProduct] = useState<BarProduct | null>(
    null
  )
  const [stockQuantity, setStockQuantity] = useState("")
  const updateStock = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      productService.updateStock(id, quantity),
    onSuccess: (updatedProduct) => {
      queryClient.cancelQueries({ queryKey: productsQuery.queryKey })
      queryClient.setQueryData<BarProduct[]>(
        productsQuery.queryKey,
        (current) =>
          current?.map((product) =>
            product.id === updatedProduct.id ? updatedProduct : product
          )
      )
      void queryClient.invalidateQueries({ queryKey: productsQuery.queryKey })
      setSelectedProduct(null)
      toast.success("Estoque atualizado com sucesso!")
    },
    onError : (error : AxiosError<BackendError | BackendError[]>) => {
      toast.error("Erro ao atualizar estoque: " + errorResponse(error))
    }
  })

  const openUpdateDialog = (product: BarProduct) => {
    setStockQuantity(String(product.stockQuantity))
    updateStock.reset()
    setSelectedProduct(product)
  }

  const changeUpdateDialog = (open: boolean) => {
    if (!open && !updateStock.isPending) setSelectedProduct(null)
  }

  const changeStockQuantity = (value: string) => {
    setStockQuantity(value)
    updateStock.reset()
  }

  const handleUpdateStock = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedProduct || updateStock.isPending) return

    const quantity = Number(stockQuantity)
    if (
      !Number.isSafeInteger(quantity) ||
      quantity < 0 ||
      quantity > 2147483647
    )
      return

    updateStock.mutate({ id: selectedProduct.id, quantity })
  }

  const error = updateStock.isError
    ? (getErrorDetail(updateStock.error) ??
      "Não foi possível atualizar o estoque. Tente novamente.")
    : null

  return {
    catalog,
    selectedProduct,
    stockQuantity,
    openUpdateDialog,
    changeUpdateDialog,
    changeStockQuantity,
    handleUpdateStock,
    isPending: updateStock.isPending,
    error,
  }
}

import { queryOptions, useQuery } from "@tanstack/react-query"
import { productService } from "@/service/product"

export const productsQuery = queryOptions({
  queryKey: ["bar-products"],
  queryFn: ({ signal }) => productService.getAll(signal),
})

export const useProducts = () => useQuery(productsQuery)

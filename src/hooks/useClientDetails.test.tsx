import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { act, renderHook, waitFor } from "@testing-library/react"
import type { PropsWithChildren } from "react"
import { expect, it, vi } from "vitest"
import { clientService } from "@/service/client"
import { useClientDetails } from "./useClientDetails"

vi.mock("@/service/client", () => ({
  clientService: { clientDetails: vi.fn() },
}))

it("mantém os detalhes de cada cliente no seu próprio cache", async () => {
  vi.mocked(clientService.clientDetails).mockImplementation(async (id) => ({
    id,
    idClient: String(id),
    firstName: id === 1 ? "Ana" : "Beatriz",
    lastName: "Silva",
    cnpj: "",
    phoneNumber: "",
    status: "ACTIVE",
    createdAt: "2026-01-10",
    addresses: [],
    stays: [],
  }))

  const queryClient = new QueryClient()
  const wrapper = ({ children }: PropsWithChildren) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  )
  const { result } = renderHook(
    () => ({
      first: useClientDetails(1),
      second: useClientDetails(2),
    }),
    { wrapper }
  )

  act(() => result.current.first.setOpen(true))
  await waitFor(() => expect(result.current.first.userDetail.data?.id).toBe(1))
  expect(result.current.second.userDetail.data).toBeUndefined()

  act(() => result.current.second.setOpen(true))
  await waitFor(() => expect(result.current.second.userDetail.data?.id).toBe(2))
  expect(result.current.first.userDetail.data?.id).toBe(1)
})

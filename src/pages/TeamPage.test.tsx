import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { MemoryRouter } from "react-router-dom"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { userService } from "@/service/user"
import type { TeamMember, UserRole } from "@/types/user"
import TeamPage from "./TeamPage"

const session = vi.hoisted(() => ({
  role: "ADMIN" as UserRole,
  logout: vi.fn(),
}))

vi.mock("@/hooks/useUser", () => ({
  useUser: () => ({
    data: {
      fullName: "Beatriz Lopes",
      email: "beatriz@example.test",
      role: session.role,
    },
    isSuccess: true,
  }),
}))

vi.mock("@/hooks/useAuth", () => ({
  useAuth: () => ({ logout: session.logout }),
}))

vi.mock("@/service/user", () => ({
  userService: {
    listTeam: vi.fn(),
    updateTeamMember: vi.fn(),
    deleteTeamMember: vi.fn(),
    getTeamMemberPhoto: vi.fn(),
  },
}))

const admin: TeamMember = {
  id: 1,
  fullName: "Beatriz Lopes",
  email: "beatriz@example.test",
  role: "ADMIN",
  active: true,
  createdAt: "2026-12-01T09:00:00",
  updatedAt: null,
  hasPhoto: false,
}

const employee: TeamMember = {
  ...admin,
  id: 2,
  fullName: "Ana Rocha",
  email: "ana@example.test",
  role: "USER",
}

const renderTeam = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <TeamPage />
      </MemoryRouter>
    </QueryClientProvider>
  )
  return userEvent.setup()
}

describe("Equipe", () => {
  beforeEach(() => {
    vi.resetAllMocks()
    session.role = "ADMIN"
    vi.mocked(userService.listTeam).mockResolvedValue([admin, employee])
  })

  it("mostra os dados e atualiza o funcionário pelo formulário", async () => {
    const user = renderTeam()
    expect(await screen.findByText(employee.email)).toBeInTheDocument()
    expect(screen.getByText("Sua conta")).toBeInTheDocument()
    expect(
      screen.queryByRole("button", { name: "Excluir Beatriz Lopes" })
    ).not.toBeInTheDocument()
    expect(screen.queryByLabelText(/senha/i)).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "Editar Ana Rocha" }))
    const dialog = screen.getByRole("dialog", { name: "Editar funcionário" })
    const fullName = within(dialog).getByLabelText("Nome completo")
    await user.clear(fullName)
    await user.type(fullName, "Ana da Rocha")
    await user.selectOptions(within(dialog).getByLabelText("Situação"), "false")
    const updated = { ...employee, fullName: "Ana da Rocha", active: false }
    vi.mocked(userService.updateTeamMember).mockResolvedValue(updated)
    vi.mocked(userService.listTeam).mockResolvedValue([admin, updated])

    await user.click(
      within(dialog).getByRole("button", { name: "Salvar alterações" })
    )
    expect(
      await screen.findByRole("heading", { name: "Ana da Rocha" })
    ).toBeInTheDocument()
    expect(screen.getByText("Inativo")).toBeInTheDocument()
    expect(userService.updateTeamMember).toHaveBeenCalledWith(2, {
      fullName: "Ana da Rocha",
      email: employee.email,
      role: "USER",
      active: false,
    })
  })

  it("exclui o funcionário somente após confirmar e mantém o card em caso de erro", async () => {
    const user = renderTeam()
    await user.click(
      await screen.findByRole("button", { name: "Excluir Ana Rocha" })
    )
    await user.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: "Cancelar",
      })
    )
    expect(userService.deleteTeamMember).not.toHaveBeenCalled()
    await user.click(screen.getByRole("button", { name: "Excluir Ana Rocha" }))
    vi.mocked(userService.deleteTeamMember).mockRejectedValueOnce(
      new Error("Temporário")
    )
    await user.click(screen.getByRole("button", { name: "Confirmar exclusão" }))
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível excluir"
    )
    expect(screen.getByText(employee.email)).toBeInTheDocument()

    vi.mocked(userService.deleteTeamMember).mockResolvedValue(undefined)
    vi.mocked(userService.listTeam).mockResolvedValue([admin])
    await user.click(screen.getByRole("button", { name: "Confirmar exclusão" }))
    await waitFor(() =>
      expect(screen.queryByText(employee.email)).not.toBeInTheDocument()
    )
    expect(userService.deleteTeamMember).toHaveBeenLastCalledWith(2)
  })

  it("não consulta a equipe para uma conta sem acesso administrativo", () => {
    session.role = "USER"
    renderTeam()
    expect(screen.getByRole("alert")).toHaveTextContent(
      "exclusiva para administradores"
    )
    expect(userService.listTeam).not.toHaveBeenCalled()
  })
})

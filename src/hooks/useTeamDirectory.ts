import { useState } from "react"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { userService } from "@/service/user"
import type { TeamMember } from "@/types/user"
import { useAuth } from "./useAuth"

const teamQueryKey = ["users"] as const

export const useTeamDirectory = (accountEmail: string) => {
  const { logout } = useAuth()
  const queryClient = useQueryClient()
  const [editing, setEditing] = useState<TeamMember | null>(null)
  const [deleting, setDeleting] = useState<TeamMember | null>(null)
  const team = useQuery({
    queryKey: teamQueryKey,
    queryFn: ({ signal }) => userService.listTeam(signal),
  })

  const handleSaved = async (member: TeamMember) => {
    const editedOwnAccount = editing?.email === accountEmail
    setEditing(null)
    toast.success("Funcionário atualizado com sucesso.")
    if (editedOwnAccount && member.email !== accountEmail) {
      logout()
      return
    }
    await queryClient.cancelQueries({ queryKey: teamQueryKey, exact: true })
    queryClient.setQueryData<TeamMember[]>(teamQueryKey, (current) =>
      current?.map((item) => (item.id === member.id ? member : item))
    )
    void queryClient.invalidateQueries({ queryKey: teamQueryKey, exact: true })
    if (editedOwnAccount)
      void queryClient.invalidateQueries({ queryKey: ["user"] })
  }

  const handleDeleted = async (id: number) => {
    setDeleting(null)
    await queryClient.cancelQueries({ queryKey: teamQueryKey, exact: true })
    queryClient.setQueryData<TeamMember[]>(teamQueryKey, (current) =>
      current?.filter((member) => member.id !== id)
    )
    queryClient.removeQueries({ queryKey: ["users", "photo", id] })
    void queryClient.invalidateQueries({ queryKey: teamQueryKey, exact: true })
    toast.success("Funcionário excluído com sucesso.")
  }

  return {
    team,
    editing,
    setEditing,
    deleting,
    setDeleting,
    handleSaved,
    handleDeleted,
  }
}

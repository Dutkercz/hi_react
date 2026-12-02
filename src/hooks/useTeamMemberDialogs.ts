import { useState, type FormEvent } from "react"
import { useMutation } from "@tanstack/react-query"
import { getErrorDetail } from "@/lib/backendError"
import { userService } from "@/service/user"
import type { TeamMember, TeamMemberUpdate } from "@/types/user"

export const useEditTeamMember = (
  member: TeamMember,
  onSaved: (member: TeamMember) => void
) => {
  const [form, setForm] = useState<TeamMemberUpdate>({
    fullName: member.fullName,
    email: member.email,
    role: member.role,
    active: member.active,
  })
  const update = useMutation({
    mutationFn: (data: TeamMemberUpdate) =>
      userService.updateTeamMember(member.id, data),
    onSuccess: onSaved,
  })

  const change = (patch: Partial<TeamMemberUpdate>) => {
    setForm((current) => ({ ...current, ...patch }))
    if (update.isError) update.reset()
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (update.isPending) return
    update.mutate({
      ...form,
      fullName: form.fullName.trim(),
      email: form.email.trim(),
    })
  }

  const error = update.isError
    ? (getErrorDetail(update.error) ??
      "Não foi possível salvar os dados do funcionário.")
    : null

  return { form, change, submit, isPending: update.isPending, error }
}

export const useDeleteTeamMember = (
  id: number,
  onDeleted: (id: number) => void
) => {
  const remove = useMutation({
    mutationFn: () => userService.deleteTeamMember(id),
    onSuccess: () => onDeleted(id),
  })

  const confirmDeletion = () => {
    if (!remove.isPending) remove.mutate()
  }

  const error = remove.isError
    ? (getErrorDetail(remove.error) ??
      "Não foi possível excluir o funcionário.")
    : null

  return { confirmDeletion, isPending: remove.isPending, error }
}

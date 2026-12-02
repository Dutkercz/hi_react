import { useState } from "react"
import { useAuth } from "./useAuth"

export const useLoginPage = () => {
  const { form, isLoading, login, isLogged, recoveryPwEmail } = useAuth()
  const [email, setEmail] = useState("")
  const [sendMailModal, openSendMailModal] = useState(false)

  const sendRecoveryEmail = () => {
    recoveryPwEmail(email)
    setEmail("")
    openSendMailModal(false)
  }

  return {
    form,
    login,
    isLoading,
    isLogged,
    email,
    setEmail,
    sendMailModal,
    openSendMailModal,
    sendRecoveryEmail,
  }
}

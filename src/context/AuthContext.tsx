import { createContext } from "react"
import { useAuthSession } from "@/hooks/useAuthSession"
import type { AuthContextType } from "@/types/auth"

const AuthContext = createContext<AuthContextType | undefined>(undefined)

type AuthProviderProps = {
  children: React.ReactElement
}

export const AuthProvider = ({ children }: AuthProviderProps) => {
  const session = useAuthSession()

  return <AuthContext.Provider value={session}>{children}</AuthContext.Provider>
}

export default AuthContext

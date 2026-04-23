"use client"

import { createContext, useContext, useState, type ReactNode } from "react"

export type Step =
  | "welcome"
  | "age-check"
  | "not-eligible"
  | "registration-check"
  | "registration-guide"
  | "voter-dashboard"

export type UserState = {
  age: number | null
  isRegistered: boolean | null
  state: string | null
  step: Step
}

type Ctx = {
  user: UserState
  setAge: (age: number) => void
  setRegistered: (value: boolean) => void
  setUserState: (value: string) => void
  goTo: (step: Step) => void
  reset: () => void
}

const initial: UserState = {
  age: null,
  isRegistered: null,
  state: null,
  step: "welcome",
}

const ElectionContext = createContext<Ctx | null>(null)

export function ElectionProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserState>(initial)

  const value: Ctx = {
    user,
    setAge: (age) =>
      setUser((u) => ({
        ...u,
        age,
        step: age >= 18 ? "registration-check" : "not-eligible",
      })),
    setRegistered: (value) =>
      setUser((u) => ({
        ...u,
        isRegistered: value,
        step: value ? "voter-dashboard" : "registration-guide",
      })),
    setUserState: (value) => setUser((u) => ({ ...u, state: value })),
    goTo: (step) => setUser((u) => ({ ...u, step })),
    reset: () => setUser(initial),
  }

  return <ElectionContext.Provider value={value}>{children}</ElectionContext.Provider>
}

export function useElection() {
  const ctx = useContext(ElectionContext)
  if (!ctx) throw new Error("useElection must be used within ElectionProvider")
  return ctx
}

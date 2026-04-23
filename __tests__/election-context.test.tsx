import { describe, it, expect, vi } from "vitest"
import { act, render, renderHook, screen } from "@testing-library/react"
import { ElectionProvider, useElection } from "@/lib/election-context"

function wrapper({ children }: { children: React.ReactNode }) {
  return <ElectionProvider>{children}</ElectionProvider>
}

describe("useElection state machine", () => {
  it("starts on the welcome step with empty user data", () => {
    const { result } = renderHook(() => useElection(), { wrapper })
    expect(result.current.user.step).toBe("welcome")
    expect(result.current.user.age).toBeNull()
    expect(result.current.user.isRegistered).toBeNull()
  })

  it("routes to registration-check when age >= 18", () => {
    const { result } = renderHook(() => useElection(), { wrapper })
    act(() => result.current.setAge(21))
    expect(result.current.user.age).toBe(21)
    expect(result.current.user.step).toBe("registration-check")
  })

  it("routes to not-eligible when age < 18", () => {
    const { result } = renderHook(() => useElection(), { wrapper })
    act(() => result.current.setAge(16))
    expect(result.current.user.step).toBe("not-eligible")
  })

  it("routes to voter-dashboard when user confirms they are registered", () => {
    const { result } = renderHook(() => useElection(), { wrapper })
    act(() => result.current.setAge(22))
    act(() => result.current.setRegistered(true))
    expect(result.current.user.isRegistered).toBe(true)
    expect(result.current.user.step).toBe("voter-dashboard")
  })

  it("routes to registration-guide when user is not registered", () => {
    const { result } = renderHook(() => useElection(), { wrapper })
    act(() => result.current.setAge(22))
    act(() => result.current.setRegistered(false))
    expect(result.current.user.step).toBe("registration-guide")
  })

  it("goTo moves between arbitrary steps without clobbering user data", () => {
    const { result } = renderHook(() => useElection(), { wrapper })
    act(() => result.current.setAge(30))
    act(() => result.current.goTo("welcome"))
    expect(result.current.user.age).toBe(30)
    expect(result.current.user.step).toBe("welcome")
  })

  it("reset restores the initial state", () => {
    const { result } = renderHook(() => useElection(), { wrapper })
    act(() => result.current.setAge(40))
    act(() => result.current.setRegistered(true))
    act(() => result.current.reset())
    expect(result.current.user.age).toBeNull()
    expect(result.current.user.isRegistered).toBeNull()
    expect(result.current.user.step).toBe("welcome")
  })

  it("throws a helpful error when used outside of a provider", () => {
    // Suppress React's expected error log for this assertion.
    const spy = vi.spyOn(console, "error").mockImplementation(() => {})
    function Probe() {
      useElection()
      return null
    }
    expect(() => render(<Probe />)).toThrow(/ElectionProvider/)
    spy.mockRestore()
  })

  it("exposes the setUserState setter", () => {
    const { result } = renderHook(() => useElection(), { wrapper })
    act(() => result.current.setUserState("Karnataka"))
    expect(result.current.user.state).toBe("Karnataka")
  })
})

// Sanity-check that the provider actually renders children.
describe("ElectionProvider", () => {
  it("renders its children", () => {
    render(
      <ElectionProvider>
        <span>child-content</span>
      </ElectionProvider>,
    )
    expect(screen.getByText("child-content")).toBeInTheDocument()
  })
})

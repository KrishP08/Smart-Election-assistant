import { describe, it, expect } from "vitest"
import { render, screen, act } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { RegistrationCheck } from "@/components/assistant/registration-check"
import { ElectionProvider, useElection } from "@/lib/election-context"

function Harness() {
  const { user, setAge } = useElection()
  return (
    <>
      <button onClick={() => setAge(22)}>seed-age</button>
      <RegistrationCheck />
      <div data-testid="step">{user.step}</div>
      <div data-testid="registered">{String(user.isRegistered)}</div>
    </>
  )
}

describe("<RegistrationCheck />", () => {
  it('moves to voter-dashboard when user picks "Yes, I\'m registered"', async () => {
    const user = userEvent.setup()
    render(
      <ElectionProvider>
        <Harness />
      </ElectionProvider>,
    )
    await act(async () => {
      await user.click(screen.getByRole("button", { name: /seed-age/i }))
    })
    await user.click(screen.getByRole("button", { name: /yes, i'm registered/i }))
    expect(screen.getByTestId("step")).toHaveTextContent("voter-dashboard")
    expect(screen.getByTestId("registered")).toHaveTextContent("true")
  })

  it("moves to registration-guide when user picks no", async () => {
    const user = userEvent.setup()
    render(
      <ElectionProvider>
        <Harness />
      </ElectionProvider>,
    )
    await act(async () => {
      await user.click(screen.getByRole("button", { name: /seed-age/i }))
    })
    await user.click(screen.getByRole("button", { name: /no, not yet/i }))
    expect(screen.getByTestId("step")).toHaveTextContent("registration-guide")
    expect(screen.getByTestId("registered")).toHaveTextContent("false")
  })

  it("links out to the official Voter Services Portal", () => {
    render(
      <ElectionProvider>
        <RegistrationCheck />
      </ElectionProvider>,
    )
    const link = screen.getByRole("link", { name: /voters\.eci\.gov\.in/i })
    expect(link).toHaveAttribute("href", "https://voters.eci.gov.in")
    expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"))
  })
})

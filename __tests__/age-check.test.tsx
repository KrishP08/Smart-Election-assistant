import { describe, it, expect } from "vitest"
import { render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { AgeCheck } from "@/components/assistant/age-check"
import { ElectionProvider, useElection } from "@/lib/election-context"

function StepProbe() {
  const { user } = useElection()
  return <div data-testid="step">{user.step}</div>
}

function renderWithProvider() {
  return render(
    <ElectionProvider>
      <AgeCheck />
      <StepProbe />
    </ElectionProvider>,
  )
}

describe("<AgeCheck />", () => {
  it("shows an error when the user submits without any input", async () => {
    const user = userEvent.setup()
    renderWithProvider()
    await user.click(screen.getByRole("button", { name: /continue/i }))
    expect(screen.getByText(/enter your date of birth or your age/i)).toBeInTheDocument()
    expect(screen.getByTestId("step")).toHaveTextContent("welcome")
  })

  it("rejects an age that is out of range", async () => {
    const user = userEvent.setup()
    renderWithProvider()
    await user.type(screen.getByLabelText(/enter your age directly/i), "200")
    await user.click(screen.getByRole("button", { name: /continue/i }))
    expect(screen.getByText(/between 0 and 130/i)).toBeInTheDocument()
  })

  it("advances the flow to registration-check for an adult age", async () => {
    const user = userEvent.setup()
    renderWithProvider()
    await user.type(screen.getByLabelText(/enter your age directly/i), "25")
    await user.click(screen.getByRole("button", { name: /continue/i }))
    expect(screen.getByTestId("step")).toHaveTextContent("registration-check")
  })

  it("routes a minor to the not-eligible step", async () => {
    const user = userEvent.setup()
    renderWithProvider()
    await user.type(screen.getByLabelText(/enter your age directly/i), "15")
    await user.click(screen.getByRole("button", { name: /continue/i }))
    expect(screen.getByTestId("step")).toHaveTextContent("not-eligible")
  })

  it("clears the age input when the user fills the DOB instead", async () => {
    const user = userEvent.setup()
    renderWithProvider()
    const ageInput = screen.getByLabelText(/enter your age directly/i) as HTMLInputElement
    await user.type(ageInput, "30")
    const dobInput = screen.getByLabelText(/date of birth/i) as HTMLInputElement
    await user.type(dobInput, "1990-05-01")
    expect(ageInput.value).toBe("")
  })
})

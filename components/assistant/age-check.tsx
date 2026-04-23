"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldLabel, FieldDescription, FieldError, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useElection } from "@/lib/election-context"
import { computeAgeFromDob, validateAgeInput } from "@/lib/eligibility"
import { Calendar, ArrowLeft } from "lucide-react"

export function AgeCheck() {
  const { setAge, goTo } = useElection()
  const [dob, setDob] = useState("")
  const [directAge, setDirectAge] = useState("")
  const [error, setError] = useState<string | null>(null)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)

    let age: number | null = null
    if (dob) {
      age = computeAgeFromDob(dob)
      if (age === null) {
        setError("Please enter a valid date of birth.")
        return
      }
    } else if (directAge !== "") {
      const result = validateAgeInput(directAge)
      if (!result.ok) {
        setError(
          result.reason === "not-a-number"
            ? "Please enter a numeric age."
            : "Please enter an age between 0 and 130.",
        )
        return
      }
      age = result.age
    } else {
      setError("Please enter your date of birth or your age.")
      return
    }

    setAge(age)
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-16">
      <button
        type="button"
        onClick={() => goTo("welcome")}
        className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" />
        Back
      </button>

      <Card>
        <CardHeader>
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Calendar className="h-5 w-5" aria-hidden="true" />
          </div>
          <CardTitle className="font-serif text-3xl">How old are you?</CardTitle>
          <CardDescription>
            In India, you must be at least 18 years old on the qualifying date to be eligible to
            vote.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} noValidate aria-describedby={error ? "age-error" : undefined}>
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="dob">Date of birth</FieldLabel>
                <Input
                  id="dob"
                  type="date"
                  value={dob}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={(e) => {
                    setDob(e.target.value)
                    setDirectAge("")
                    setError(null)
                  }}
                />
                <FieldDescription>We use this only to check eligibility — nothing is stored.</FieldDescription>
              </Field>

              <div className="flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
                <div className="h-px flex-1 bg-border" />
                or
                <div className="h-px flex-1 bg-border" />
              </div>

              <Field>
                <FieldLabel htmlFor="age">Enter your age directly</FieldLabel>
                <Input
                  id="age"
                  type="number"
                  min={0}
                  max={130}
                  placeholder="e.g. 22"
                  value={directAge}
                  onChange={(e) => {
                    setDirectAge(e.target.value)
                    setDob("")
                    setError(null)
                  }}
                />
              </Field>

              {error ? <FieldError id="age-error">{error}</FieldError> : null}

              <Button type="submit" className="mt-2 h-11">
                Continue
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}

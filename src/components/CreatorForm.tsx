"use client"

import { useState } from "react"
import { z } from "zod"

import { CreatorProfileCreateSchema } from "@/lib/schemas"
import { creatorService } from "@/services/creatorService"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"

/**
 * Raw form state — every field is a string because that's what <input>
 * produces. Not a domain type: parsed through CreatorProfileCreateSchema
 * on submit (single source of truth stays in src/lib/schemas.ts).
 */
type RawForm = {
  handle: string
  displayName: string
  bio: string
  categories: string
  location: string
  rateUsd: string
}

export function CreatorForm() {
  const [form, setForm] = useState<RawForm>({
    handle: "",
    displayName: "",
    bio: "",
    categories: "",
    location: "",
    rateUsd: "",
  })
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const fields: { name: keyof RawForm; label: string; type: string }[] = [
    { name: "handle", label: "Handle", type: "text" },
    { name: "displayName", label: "Display name", type: "text" },
    { name: "bio", label: "Bio", type: "text" },
    { name: "categories", label: "Categories (comma separated)", type: "text" },
    { name: "location", label: "Location", type: "text" },
    { name: "rateUsd", label: "Rate (USD/hr)", type: "number" },
  ]

  const handleChange = (name: keyof RawForm, value: string) => {
    setForm((prev) => ({ ...prev, [name]: value }))
    setMessage(null)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setMessage(null)
    const parsed = CreatorProfileCreateSchema.safeParse({
      handle: form.handle,
      displayName: form.displayName,
      bio: form.bio,
      categories: form.categories.split(",").map((s) => s.trim()).filter(Boolean),
      location: form.location,
      rateUsd: form.rateUsd ? Number(form.rateUsd) : undefined,
    })
    if (!parsed.success) {
      setMessage({ kind: "error", text: "Please fix the form errors" })
      return
    }
    setSubmitting(true)
    try {
      await creatorService.createCreator(parsed.data)
      setMessage({ kind: "ok", text: "Creator profile created!" })
      setForm({ handle: "", displayName: "", bio: "", categories: "", location: "", rateUsd: "" })
    } catch (err) {
      setMessage({ kind: "error", text: err instanceof Error ? err.message : "Failed to create profile" })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card className="p-6 max-w-md mx-auto">
      <h2 className="text-2xl font-display font-bold text-alabaster mb-6">Join as a Creator</h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        {fields.map((field) => (
          <div key={field.name} className="space-y-1.5">
            <Label htmlFor={field.name}>{field.label}</Label>
            <Input
              id={field.name}
              name={field.name}
              value={form[field.name]}
              onChange={(e) => handleChange(field.name, e.target.value)}
            />
          </div>
        ))}
        <Button type="submit" variant="sapphire" disabled={submitting}>
          {submitting ? "Creating…" : "Create profile"}
        </Button>
        {message && (
          <p className={`text-sm ${message.kind === "ok" ? "text-cyan/90" : "text-red-400"}`}>
            {message.text}
          </p>
        )}
      </form>
    </Card>
  )
}
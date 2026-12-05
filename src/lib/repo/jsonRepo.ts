/**
 * src/lib/repo/jsonRepo.ts — JSON-file-backed repository.
 *
 * Loads src/data/demo/<fileName> on construction, keeps items in memory,
 * and applies writes in memory only. Data resets to the on-disk file on
 * server restart (no disk writes), so demo fixtures stay pristine.
 */

import fs from "node:fs"
import path from "node:path"
import { z } from "zod"
import { Repo } from "./types"

export class JsonRepo<T> implements Repo<T> {
  private items: T[] = []

  constructor(
    private fileName: string,
    private schema: z.ZodSchema<T>,
    private idField: string = "id"
  ) {
    this.load()
  }

  private load(): void {
    const filePath = path.join(process.cwd(), "src", "data", "demo", this.fileName)
    const raw = JSON.parse(fs.readFileSync(filePath, "utf8"))
    // Most demo files are JSON arrays; showcase.json is a single document.
    this.items = Array.isArray(raw)
      ? this.schema.array().parse(raw)
      : [this.schema.parse(raw)]
  }

  /** Resolve the actual field name and match mode from a filter key. */
  private parseFilterKey(key: string): { field: string; mode: "exact" | "contains" | "gte" | "lte" } {
    if (key.endsWith("_gte")) return { field: key.slice(0, -4), mode: "gte" }
    if (key.endsWith("_lte")) return { field: key.slice(0, -4), mode: "lte" }
    if (key.endsWith("_contains")) return { field: key.slice(0, -9), mode: "contains" }
    return { field: key, mode: "exact" }
  }

  /** Compare a single item field against a filter value. */
  private fieldMatches(itemValue: unknown, value: unknown, mode: string): boolean {
    if (mode === "gte") return Number(itemValue) >= Number(value)
    if (mode === "lte") return Number(itemValue) <= Number(value)
    if (mode === "contains") {
      return String(itemValue ?? "").toLowerCase().includes(String(value).toLowerCase())
    }
    if (Array.isArray(itemValue)) {
      return itemValue.some((v) => String(v) === String(value))
    }
    return itemValue === value
  }

  /** Apply a filter to the in-memory items. */
  private applyFilter(items: T[], filter?: Record<string, unknown>): T[] {
    if (!filter) return items
    return items.filter((item) => {
      const record = item as Record<string, unknown>
      for (const [key, value] of Object.entries(filter)) {
        if (value === undefined || value === null || value === "") continue
        const { field, mode } = this.parseFilterKey(key)
        if (!this.fieldMatches(record[field], value, mode)) return false
      }
      return true
    })
  }

  async list(params?: {
    page?: number
    limit?: number
    filter?: Record<string, unknown>
  }): Promise<{ items: T[]; total: number }> {
    let items = this.applyFilter([...this.items], params?.filter)
    const total = items.length
    const page = Math.max(params?.page ?? 1, 1)
    const limit = Math.max(params?.limit ?? 50, 1)
    const start = (page - 1) * limit
    return { items: items.slice(start, start + limit), total }
  }

  async get(id: string): Promise<T | undefined> {
    return this.items.find((item) => (item as Record<string, unknown>)[this.idField] === id)
  }

  async create(input: Record<string, unknown>): Promise<T> {
    const parsed = this.schema.parse(input)
    this.items.push(parsed)
    return parsed
  }

  async update(id: string, patch: Record<string, unknown>): Promise<T | undefined> {
    const idx = this.items.findIndex((item) => (item as Record<string, unknown>)[this.idField] === id)
    if (idx === -1) return undefined
    const merged = { ...this.items[idx], ...patch } as T
    const parsed = this.schema.parse(merged)
    this.items[idx] = parsed
    return parsed
  }

  async remove(id: string): Promise<boolean> {
    const idx = this.items.findIndex((item) => (item as Record<string, unknown>)[this.idField] === id)
    if (idx === -1) return false
    this.items.splice(idx, 1)
    return true
  }
}

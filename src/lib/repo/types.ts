/**
 * src/lib/repo/types.ts — Generic repository interface.
 *
 * Contract for all data access. Route handlers depend on this interface,
 * not on a concrete storage technology (JSON today, Supabase tomorrow).
 */

export interface Repo<T> {
  /** List items with optional pagination + filter. Filter keys support
   *  `_gte` / `_lte` (numeric range) and `_contains` (substring) suffixes. */
  list(params?: {
    page?: number
    limit?: number
    filter?: Record<string, unknown>
  }): Promise<{ items: T[]; total: number }>

  /** Get a single item by id. */
  get(id: string): Promise<T | undefined>

  /** Create a new item. */
  create(input: Record<string, unknown>): Promise<T>

  /** Update an item by id (partial patch). */
  update(id: string, patch: Record<string, unknown>): Promise<T | undefined>

  /** Remove an item by id. Returns true if removed. */
  remove(id: string): Promise<boolean>
}

import { describe, expect, it } from "vitest"
import { deriveBorrowingFactorKey, fetchBorrowingFactor } from "./data-store"

describe("DataStore borrowing factor", () => {
  it("derives the namespaced market key using length-prefixed components", async () => {
    const key = await deriveBorrowingFactorKey(
      "CCBUUSYZJTGVA6PYUNQDFPZFHTBZ2QSHOUO7YAGRQVA46T3ZLSIYULS4",
    )

    expect(key.toString("hex")).toBe(
      "d48b4b1e7ad96bc2dff6ba2aefdf29b1d7465efda5b86803213dfa9af8aca0a9",
    )
  })

  it("does not issue a DataStore read for placeholder market addresses", async () => {
    await expect(fetchBorrowingFactor("BTC-BTC-USDC")).resolves.toBeNull()
  })
})

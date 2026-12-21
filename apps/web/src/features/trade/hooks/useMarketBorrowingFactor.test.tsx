import { beforeEach, describe, expect, it, vi } from "vitest"
import { renderHook, waitFor } from "@testing-library/react"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { borrowingFactorToRatePerHour, useMarketBorrowingFactor } from "./useMarketBorrowingFactor"
import type { ReactNode } from "react"

const { fetchBorrowingFactor } = vi.hoisted(() => ({
  fetchBorrowingFactor: vi.fn(),
}))

vi.mock("../lib/data-store", () => ({ fetchBorrowingFactor }))

function createWrapper() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>
  }
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe("useMarketBorrowingFactor", () => {
  it("treats a zero DataStore value as unavailable", () => {
    expect(borrowingFactorToRatePerHour(0n)).toBeNull()
  })

  it("uses the latest indexed on-chain factor to compute its hourly rate", async () => {
    fetchBorrowingFactor.mockResolvedValue(27777777777777777778n)
    const { result } = renderHook(() => useMarketBorrowingFactor("market-1"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.ratePerHour).toBeCloseTo(0.0001)
  })

  it("returns unavailable when the DataStore has no borrowing factor", async () => {
    fetchBorrowingFactor.mockResolvedValue(null)
    const { result } = renderHook(() => useMarketBorrowingFactor("market-1"), {
      wrapper: createWrapper(),
    })

    await waitFor(() => expect(result.current.isLoading).toBe(false))
    expect(result.current.ratePerHour).toBeNull()
  })

})

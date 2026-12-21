import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { act, renderHook } from "@testing-library/react"
import { useTradeState } from "./useTradeState"

vi.mock("./useMarkets", () => ({
  useMarkets: () => ({
    markets: [],
    getMarketsForIndexToken: () => [],
  }),
}))

vi.mock("./useTokenList", () => ({
  useTokenList: () => ({
    indexTokens: [],
    stableTokens: [],
  }),
}))

vi.mock("@/features/wallet/store/wallet-store", () => ({
  useWalletStore: (selector: (state: { address: null }) => unknown) =>
    selector({ address: null }),
}))

beforeEach(() => {
  vi.stubGlobal("localStorage", {
    getItem: vi.fn(() => null),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  })
})

afterEach(() => vi.unstubAllGlobals())

describe("useTradeState active position selection", () => {
  it.each([
    {
      tradeMode: "AddCollateral" as const,
      isLong: true,
      tradeType: "Long" as const,
      collateralToken: "long-collateral",
    },
    {
      tradeMode: "RemoveCollateral" as const,
      isLong: false,
      tradeType: "Short" as const,
      collateralToken: "short-collateral",
    },
  ])("restores $tradeMode with its position collateral", ({ tradeMode, isLong, tradeType, collateralToken }) => {
    const { result } = renderHook(() => useTradeState())

    act(() => {
      result.current.setActivePosition({
        isLong,
        marketAddress: "market",
        indexToken: "index-token",
        collateralToken,
        tradeMode,
      })
    })

    expect(result.current.tradeType).toBe(tradeType)
    expect(result.current.tradeMode).toBe(tradeMode)
    expect(result.current.collateralAddress).toBe(collateralToken)
  })

  it("preserves regular order mode and Long/Short selection behavior", () => {
    const { result } = renderHook(() => useTradeState())

    act(() => {
      result.current.setTradeMode("Limit")
    })
    act(() => {
      result.current.setActivePosition({
        isLong: false,
        marketAddress: "market",
        indexToken: "index-token",
        collateralToken: "short-collateral",
      })
    })

    expect(result.current.tradeType).toBe("Short")
    expect(result.current.tradeMode).toBe("Limit")
    expect(result.current.collateralAddress).toBe("short-collateral")
  })
})

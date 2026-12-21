import { describe, expect, it } from "vitest"
import { estimateBorrowFeePerHour } from "./trade-math"

describe("estimateBorrowFeePerHour", () => {
  it("calculates hourly cost only when the on-chain rate is available", () => {
    expect(estimateBorrowFeePerHour(1_000, 0.0001)).toBeCloseTo(0.1)
    expect(estimateBorrowFeePerHour(1_000, null)).toBeNull()
  })

  it("rejects invalid notionals and rates", () => {
    expect(estimateBorrowFeePerHour(0, 0.0001)).toBeNull()
    expect(estimateBorrowFeePerHour(-1, 0.0001)).toBeNull()
    expect(estimateBorrowFeePerHour(1_000, Number.NaN)).toBeNull()
    expect(estimateBorrowFeePerHour(1_000, -0.0001)).toBeNull()
  })
})

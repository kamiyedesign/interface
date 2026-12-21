import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { depositGLV, depositGM } from "../../lib/earn"
import { GM_POOLS } from "../../data/pools"
import { RecommendedAssets } from "./recommended-assets"

const { ACCOUNT, balance, wallet } = vi.hoisted(() => ({
  ACCOUNT: `G${"A".repeat(55)}`,
  balance: vi.fn(),
  wallet: {
    address: `G${"A".repeat(55)}`,
    status: String("connected"),
  },
}))

vi.mock("../../hooks/use-earn-pool-metrics", () => ({
  useEarnPoolMetrics: () => [],
}))

vi.mock("../../lib/earn", () => ({
  buySO4: vi.fn(),
  depositGM: vi.fn(),
  depositGLV: vi.fn(),
}))

vi.mock("@/features/wallet/store/wallet-store", () => ({
  useWalletStore: (selector: (state: typeof wallet) => unknown) => selector(wallet),
}))

vi.mock("@/features/trade/hooks/useTokenPrices", () => ({
  useTokenPrices: () => ({ getMidPrice: () => 1 }),
}))

vi.mock("@/lib/contracts", () => ({
  getTokenClient: () => ({ balance }),
}))

function renderAssets() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  })
  return render(
    <QueryClientProvider client={queryClient}>
      <RecommendedAssets />
    </QueryClientProvider>,
  )
}

beforeEach(() => {
  wallet.address = ACCOUNT
  wallet.status = "connected"
  balance.mockResolvedValue(1_000_000_000n)
})

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("RecommendedAssets deposits (#1112)", () => {
  it("submits a positive amount using the connected account and available balance", async () => {
    const user = userEvent.setup()
    renderAssets()

    await user.click(screen.getAllByRole("button", { name: "Earn" })[1])
    await screen.findByText("Available: $100")
    await user.type(screen.getByLabelText("Amount (USD)"), "25")
    await user.click(screen.getByRole("button", { name: "Deposit" }))

    await waitFor(() =>
      expect(depositGM).toHaveBeenCalledWith(ACCOUNT, GM_POOLS[0].name, 25),
    )
  })

  it.each(["0", "-1"])("rejects an amount of %s", async (amount) => {
    const user = userEvent.setup()
    renderAssets()

    await user.click(screen.getAllByRole("button", { name: "Earn" })[1])
    await screen.findByText("Available: $100")
    await user.type(screen.getByLabelText("Amount (USD)"), amount)

    expect(screen.getByRole("button", { name: "Deposit" })).toBeDisabled()
    expect(depositGM).not.toHaveBeenCalled()
  })

  it("rejects deposits when the wallet balance is unavailable", async () => {
    const user = userEvent.setup()
    balance.mockRejectedValue(new Error("balance unavailable"))
    renderAssets()

    await user.click(screen.getAllByRole("button", { name: "Earn" })[1])

    expect(await screen.findByText("Wallet balance unavailable.")).toBeInTheDocument()
    await user.type(screen.getByLabelText("Amount (USD)"), "1")
    expect(screen.getByRole("button", { name: "Deposit" })).toBeDisabled()
    expect(depositGM).not.toHaveBeenCalled()
  })

  it("does not submit to a GLV vault that is not deployed", async () => {
    const user = userEvent.setup()
    renderAssets()

    await user.click(screen.getAllByRole("button", { name: "Earn" })[0])

    expect(screen.getByText("This GLV vault is not deployed yet.")).toBeInTheDocument()
    expect(screen.queryByRole("button", { name: "Deposit" })).not.toBeInTheDocument()
    expect(depositGLV).not.toHaveBeenCalled()
  })
})

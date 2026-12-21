import { useQuery } from "@tanstack/react-query"
import { fetchBorrowingFactor } from "../lib/data-store"
import { activeQueryNetwork, queryKeys } from "../lib/query-keys"

const FACTOR_PRECISION = 10n ** 30n
const SECONDS_PER_HOUR = 3600n

export function borrowingFactorToRatePerHour(factorPerSecond: bigint | null): number | null {
  if (factorPerSecond === null || factorPerSecond <= 0n) return null
  const ratePerHour = Number(factorPerSecond * SECONDS_PER_HOUR) / Number(FACTOR_PRECISION)
  return Number.isFinite(ratePerHour) ? ratePerHour : null
}

const CHAIN_ID = activeQueryNetwork()

export function useMarketBorrowingFactor(marketKey: string): {
  ratePerHour: number | null
  isLoading: boolean
} {
  const query = useQuery({
    queryKey: queryKeys.trade.borrowingFactor(CHAIN_ID, marketKey),
    queryFn: async () => borrowingFactorToRatePerHour(await fetchBorrowingFactor(marketKey)),
    enabled: Boolean(marketKey),
    staleTime: 60_000,
    refetchOnWindowFocus: true,
    retry: false,
  })

  return {
    ratePerHour: query.data ?? null,
    isLoading: query.isLoading,
  }
}

'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowDown, ArrowUp, BarChart3, DollarSign, TrendingUp } from "lucide-react"
import TokenizedProjectsStats from "./TokenizedProjectsStats"
import TVERRetirementStats from "./TVERRetirementStats"

interface PriceData {
  price: number
  priceChange24h: number
  volume24h: number
  tvl: number
  poolAddress?: string
  source: string
  timestamp: number
  error?: string
}

interface ChainData {
  totalSupply: string
  circulatingSupply: string
  holders: number
  isLoading: boolean
  error: string | null
}

interface DashboardMetricsProps {
  priceData: PriceData
  priceLoading: boolean
  optimismData: ChainData
  co2eData: ChainData
  formatNumber: (num: string | number) => string
  formatTokenAmount: (amount: string | number, decimals?: number) => string
  getMarketCap: () => number
  getTotalCirculatingSupply: () => number
  onViewProjectDetails?: () => void
}

export default function DashboardMetrics({
  priceData,
  priceLoading,
  optimismData,
  co2eData,
  formatNumber,
  formatTokenAmount,
  getMarketCap,
  getTotalCirculatingSupply,
  onViewProjectDetails
}: DashboardMetricsProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
      {/* Total TVER Tokenized Section */}
      <TokenizedProjectsStats onViewDetails={onViewProjectDetails} />

      {/* TVERTOKEN On Pool Section */}
      <Card className="bg-white/80 backdrop-blur-sm border-2 border-blue-200 shadow-lg">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-blue-700">TVERTOKEN On Pool</CardTitle>
          <CardDescription>
            Unified token from depositing individual TVER project tokens into the pool
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4">
            <div className="text-center p-4 bg-blue-50/80 rounded-lg">
              <div className="flex items-center justify-center mb-2">
                <TrendingUp className="h-5 w-5 text-blue-600 mr-1" />
                <span className="text-sm font-medium text-blue-700">Total Circulation</span>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {optimismData.isLoading || co2eData.isLoading ? (
                  <div className="animate-pulse bg-gray-200 h-8 w-24 rounded mx-auto"></div>
                ) : (
                  `${formatTokenAmount(getTotalCirculatingSupply() * Math.pow(10, 18))} tCO2e`
                )}
              </div>
              <p className="text-xs text-gray-500 mt-1">Across all chains</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="text-center p-4 bg-blue-50/80 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <DollarSign className="h-5 w-5 text-blue-600 mr-1" />
                  <span className="text-sm font-medium text-blue-700">Token Price</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {priceLoading ? (
                    <div className="animate-pulse bg-gray-200 h-8 w-20 rounded mx-auto"></div>
                  ) : (
                    `${priceData.price.toFixed(4)}`
                  )}
                </div>
                <div className="flex items-center justify-center text-sm mt-1">
                  {priceLoading ? (
                    <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                  ) : (
                    <>
                      {priceData.priceChange24h >= 0 ? (
                        <ArrowUp className="h-4 w-4 text-green-500 mr-1" />
                      ) : (
                        <ArrowDown className="h-4 w-4 text-red-500 mr-1" />
                      )}
                      <span className={priceData.priceChange24h >= 0 ? "text-green-500" : "text-red-500"}>
                        {priceData.priceChange24h >= 0 ? "+" : ""}
                        {priceData.priceChange24h.toFixed(2)}%
                      </span>
                      <span className="text-gray-500 ml-1">24h</span>
                    </>
                  )}
                </div>
              </div>

              <div className="text-center p-4 bg-blue-50/80 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <BarChart3 className="h-5 w-5 text-blue-600 mr-1" />
                  <span className="text-sm font-medium text-blue-700">Market Cap</span>
                </div>
                <div className="text-2xl font-bold text-gray-900">
                  {priceLoading ? (
                    <div className="animate-pulse bg-gray-200 h-8 w-24 rounded mx-auto"></div>
                  ) : (
                    `${formatNumber(getMarketCap())}`
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">Max Supply × Price</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* TVER Retirement Section */}
      <TVERRetirementStats />
    </div>
  )
}
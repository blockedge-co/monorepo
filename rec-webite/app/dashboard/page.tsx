"use client"

import { useState, useEffect } from "react"
import { ArrowDown, ArrowUp, BarChart3, DollarSign, TrendingUp, Zap, RefreshCw, ExternalLink } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import ProjectsTab from "@/components/ProjectsTab"
import DashboardMetrics from "@/components/DashboardMetrics"
import TokenizedProjectsStats from "@/components/TokenizedProjectsStats"

interface ChainData {
  totalSupply: string
  circulatingSupply: string
  holders: number
  isLoading: boolean
  error: string | null
}

interface TransactionData {
  count: number
  isLoading: boolean
  error: string | null
}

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

export default function DashboardPage() {
  const [currentChain, setCurrentChain] = useState<"optimism" | "co2e">("optimism")
  const [activeTab, setActiveTab] = useState("overview")
  const [priceLoading, setPriceLoading] = useState(true)
  const [priceData, setPriceData] = useState<PriceData>({
    price: 0,
    priceChange24h: 0,
    volume24h: 0,
    tvl: 0,
    source: "loading",
    timestamp: Date.now(),
  })
  const [optimismData, setOptimismData] = useState<ChainData>({
    totalSupply: "0",
    circulatingSupply: "0",
    holders: 0,
    isLoading: true,
    error: null,
  })
  const [co2eData, setCo2eData] = useState<ChainData>({
    totalSupply: "0",
    circulatingSupply: "0",
    holders: 0,
    isLoading: true,
    error: null,
  })
  const [optimismTxData, setOptimismTxData] = useState<TransactionData>({
    count: 0,
    isLoading: true,
    error: null,
  })
  const [co2eTxData, setCo2eTxData] = useState<TransactionData>({
    count: 0,
    isLoading: true,
    error: null,
  })

  const [optimismTransfers, setOptimismTransfers] = useState({
    data: [],
    isLoading: true,
    error: null as string | null,
  })
  const [co2eTransfers, setCo2eTransfers] = useState({
    data: [],
    isLoading: true,
    error: null as string | null,
  })
  const [bridgeBalance, setBridgeBalance] = useState({
    balance: "0",
    isLoading: true,
    error: null as string | null,
  })

  // All the functions from the original file
  const fetchPriceData = async () => {
    setPriceLoading(true)
    try {
      const response = await fetch("/api/price")
      if (!response.ok) throw new Error("Failed to fetch price data")
      const data = await response.json()
      setPriceData(data)
    } catch (error) {
      console.error("Error fetching price:", error)
      setPriceData((prev) => ({
        ...prev,
        error: "Failed to load price data",
        source: "error",
      }))
    } finally {
      setPriceLoading(false)
    }
  }

  const fetchOptimismData = async () => {
    setOptimismData((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const response = await fetch("/api/proxy/optimism-data")
      if (!response.ok) throw new Error("Failed to fetch Optimism data")
      const data = await response.json()

      setOptimismData({
        totalSupply: data.token?.total_supply || "0",
        circulatingSupply: data.token?.circulating_market_cap || data.token?.total_supply || "0",
        holders: data.token?.holders || 0,
        isLoading: false,
        error: null,
      })
    } catch (error) {
      setOptimismData((prev) => ({
        ...prev,
        isLoading: false,
        error: "Failed to load Optimism data",
      }))
    }
  }

  const fetchCo2eData = async () => {
    setCo2eData((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const recTokenAddress = process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS
        const response = await fetch(`/api/proxy/afin-data?address=${recTokenAddress}`)
      if (!response.ok) throw new Error("Failed to fetch CO2E data")
      const data = await response.json()

      // Calculate total supply from all tokens
      const totalSupply = Array.isArray(data) 
        ? data.reduce((sum, item) => sum + Number(item.value || 0), 0).toString()
        : "0"
      
      // Calculate total holders (unique count would be better but we'll use sum for now)
      const totalHolders = Array.isArray(data)
        ? data.reduce((sum, item) => sum + Number(item.token?.holders_count || 0), 0)
        : 0

      setCo2eData({
        totalSupply,
        circulatingSupply: totalSupply,
        holders: totalHolders,
        isLoading: false,
        error: null,
      })
    } catch (error) {
      setCo2eData((prev) => ({
        ...prev,
        isLoading: false,
        error: "Failed to load CO2E data",
      }))
    }
  }

  

  

  

  const fetchBridgeBalance = async () => {
    setBridgeBalance((prev) => ({ ...prev, isLoading: true, error: null }))
    try {
      const response = await fetch("/api/proxy/afin-bridge-balance")
      if (!response.ok) throw new Error("Failed to fetch bridge balance")
      const data = await response.json()

      setBridgeBalance({
        balance: data.balance || "0",
        isLoading: false,
        error: null,
      })
    } catch (error) {
      setBridgeBalance((prev) => ({
        ...prev,
        isLoading: false,
        error: "Failed to load bridge balance",
      }))
    }
  }

  useEffect(() => {
    fetchPriceData()
    fetchOptimismData()
    fetchCo2eData()
    fetchBridgeBalance()
  }, [])

  const formatTokenAmount = (amount: string | number, decimals = 18) => {
    const numValue = typeof amount === "string" ? Number.parseFloat(amount) : amount
    const adjustedValue = numValue / Math.pow(10, decimals)
    return adjustedValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  const formatNumber = (num: string | number) => {
    const numValue = typeof num === "string" ? Number.parseFloat(num) : num
    if (numValue >= 1e9) return (numValue / 1e9).toFixed(2) + "B"
    if (numValue >= 1e6) return (numValue / 1e6).toFixed(2) + "M"
    if (numValue >= 1e3) return (numValue / 1e3).toFixed(2) + "K"
    return numValue.toLocaleString()
  }

  const getTotalCirculatingSupply = () => {
    const co2eSupply = Number.parseFloat(co2eData.circulatingSupply) || 0
    return co2eSupply / Math.pow(10, 18)
  }

  const getMarketCap = () => {
    const maxSupply = 100000000 // 100M max supply
    return maxSupply * priceData.price
  }

  const refreshData = () => {
    fetchPriceData()
    fetchOptimismData()
    fetchCo2eData()
    fetchBridgeBalance()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Link href="/" className="flex items-center space-x-2">
                <Zap className="h-8 w-8 text-green-600" />
                <span className="text-xl font-bold text-gray-900">TVERTOKEN</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={refreshData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>

              <Button asChild>
                <Link href="/">Back to Home</Link>
              </Button>

              <div>
                {require('@/components/WalletConnectBar').default()}
              </div>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">CO2E Chain Dashboard</h1>
          <p className="text-gray-600">Track TVERTOKEN movements and statistics in real-time across multiple chains</p>
        </div>

        {/* Key Metrics */}
        <DashboardMetrics
          priceData={priceData}
          priceLoading={priceLoading}
          optimismData={optimismData}
          co2eData={co2eData}
          formatNumber={formatNumber}
          formatTokenAmount={formatTokenAmount}
          getMarketCap={getMarketCap}
          getTotalCirculatingSupply={getTotalCirculatingSupply}
          onViewProjectDetails={() => setActiveTab("projects")}
        />

        

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 bg-white/80 backdrop-blur-sm">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="projects">Projects</TabsTrigger>
            <TabsTrigger value="transactions">Transactions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Multi-Chain Overview</CardTitle>
                <CardDescription>TVERTOKEN deployment across different blockchain networks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid lg:grid-cols-2 gap-6">
                  <div className="p-4 bg-red-50/80 rounded-lg backdrop-blur-sm">
                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      Optimism Network
                    </h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Circulating Supply</span>
                        <span className="font-semibold">
                          {optimismData.isLoading ? "Loading..." : `${formatTokenAmount(optimismData.circulatingSupply)} tCO2e`}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Holders</span>
                        <span className="font-semibold">{optimismData.isLoading ? "Loading..." : optimismData.holders}</span>
                      </div>
                      <div className="mt-3 pt-2 border-t border-red-200">
                        <div className="text-xs text-gray-600 mb-1">Token Contract</div>
                        <a
                          href={`https://optimism.blockscout.com/token/${process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-mono bg-red-100 px-2 py-1 rounded hover:bg-red-200 transition-colors inline-flex items-center gap-1"
                        >
                          {process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS ?
                    `${process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS.slice(0, 6)}...${process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS.slice(-4)}` : 
                            'Loading...'
                          }
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-green-50/80 rounded-lg backdrop-blur-sm">
                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                      <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      CO2E Chain
                    </h3>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="font-medium">Circulating Supply</span>
                        <span className="font-bold text-lg">
                          {co2eData.isLoading || bridgeBalance.isLoading ? "Loading..." : 
                            `${formatTokenAmount(
                              (Number.parseFloat(co2eData.totalSupply) - Number.parseFloat(bridgeBalance.balance)).toString()
                            )} tCO2e`
                          }
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Holders</span>
                        <span className="font-semibold">{co2eData.isLoading ? "Loading..." : co2eData.holders}</span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>TVERToken on Pool</span>
                        <span className="font-medium">
                          {co2eData.isLoading ? "Loading..." : `${formatTokenAmount(co2eData.totalSupply)} tCO2e`}
                        </span>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>TVERToken Bridge to OP</span>
                        <span className="font-medium">
                          {bridgeBalance.isLoading ? "Loading..." : `${formatTokenAmount(bridgeBalance.balance)} tCO2e`}
                        </span>
                      </div>
                      <div className="mt-3 pt-2 border-t border-green-200 space-y-2">
                        <div>
                          <div className="text-xs text-gray-600 mb-1">Token Contract</div>
                          <a
                            href={`https://exp.co2e.cc/address/${process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono bg-green-100 px-2 py-1 rounded hover:bg-green-200 transition-colors inline-flex items-center gap-1"
                          >
                            {process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS ?
                    `${process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS.slice(0, 6)}...${process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS.slice(-4)}` : 
                              'Loading...'
                            }
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                        <div>
                          <div className="text-xs text-gray-600 mb-1">Bridge to OP Contract</div>
                          <a
                            href={`https://exp.co2e.cc/address/${process.env.NEXT_PUBLIC_BRIDGE_LOCK_ADDRESS}?tab=tokens`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-mono bg-green-100 px-2 py-1 rounded hover:bg-green-200 transition-colors inline-flex items-center gap-1"
                          >
                            {process.env.NEXT_PUBLIC_BRIDGE_LOCK_ADDRESS ? 
                              `${process.env.NEXT_PUBLIC_BRIDGE_LOCK_ADDRESS.slice(0, 6)}...${process.env.NEXT_PUBLIC_BRIDGE_LOCK_ADDRESS.slice(-4)}` : 
                              'Loading...'
                            }
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="projects" className="space-y-6">
            <ProjectsTab />
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Recent Transactions</CardTitle>
                <CardDescription>Latest TVERTOKEN transactions across all networks</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-center text-gray-500 py-8">Transaction history coming soon...</p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
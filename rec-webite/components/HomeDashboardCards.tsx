'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ArrowDown, ArrowUp, BarChart3, DollarSign, TrendingUp, Leaf, Award } from "lucide-react"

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

interface Co2eData {
  totalSupply: string
  circulatingSupply: string
  holders: number
  isLoading: boolean
  error: string | null
}

interface BridgeData {
  balance: string
  isLoading: boolean
  error: string | null
}

interface ApiResponse {
  tokens: any[]
  totalCount: number
  totalSupplySum: string
}

export default function HomeDashboardCards() {
  const [priceData, setPriceData] = useState<PriceData>({
    price: 0,
    priceChange24h: 0,
    volume24h: 0,
    tvl: 0,
    source: '',
    timestamp: 0
  })
  const [priceLoading, setPriceLoading] = useState(true)
  const [optimismData, setOptimismData] = useState<ChainData>({
    totalSupply: '0',
    circulatingSupply: '0',
    holders: 0,
    isLoading: true,
    error: null
  })
  const [co2eData, setCo2eData] = useState<Co2eData>({
    totalSupply: '0',
    circulatingSupply: '0',
    holders: 0,
    isLoading: true,
    error: null
  })
  const [bridgeData, setBridgeData] = useState<BridgeData>({
    balance: '0',
    isLoading: true,
    error: null
  })
  const [projectsData, setProjectsData] = useState<ApiResponse | null>(null)
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [totalRetired, setTotalRetired] = useState<BigInt | null>(null)
  const [retiredLoading, setRetiredLoading] = useState(true)

  useEffect(() => {
    // Fetch price data
    const fetchPriceData = async () => {
      try {
        const response = await fetch('/api/price')
        const data = await response.json()
        setPriceData(data)
        setPriceLoading(false)
      } catch (error) {
        console.error('Error fetching price data:', error)
        setPriceLoading(false)
      }
    }

    // Fetch Optimism data (using bridge balance as proxy)
    const fetchOptimismData = async () => {
      try {
        const response = await fetch('/api/proxy/afin-bridge-balance')
        const data = await response.json()
        setOptimismData({ 
          totalSupply: data.balance || '0',
          circulatingSupply: data.balance || '0',
          holders: 0,
          isLoading: false,
          error: null
        })
      } catch (error) {
        console.error('Error fetching Optimism data:', error)
        setOptimismData(prev => ({ ...prev, isLoading: false, error: 'Failed to fetch data' }))
      }
    }

    // Fetch CO2e data
    const fetchCo2eData = async () => {
      try {
        const recTokenAddress = process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS
        const response = await fetch(`https://exp.co2e.cc/api/v2/addresses/${recTokenAddress}`)
        const data = await response.json()
        
        setCo2eData({ 
          totalSupply: data.token?.total_supply || '0', 
          circulatingSupply: data.token?.total_supply || '0',
          holders: data.token?.holders_count || 0, 
          isLoading: false,
          error: null
        })
      } catch (error) {
        console.error('Error fetching CO2e data:', error)
        setCo2eData(prev => ({ ...prev, isLoading: false, error: 'Failed to fetch data' }))
      }
    }

    // Fetch bridge data
    const fetchBridgeData = async () => {
      try {
        const response = await fetch('/api/proxy/afin-bridge-balance')
        const data = await response.json()
        setBridgeData({ balance: data.balance || '0', isLoading: false, error: null })
      } catch (error) {
        console.error('Error fetching bridge data:', error)
        setBridgeData({ balance: '0', isLoading: false, error: 'Failed to fetch data' })
      }
    }

    // Fetch projects data
    const fetchProjectsData = async () => {
      try {
        const response = await fetch('/api/tokens')
        const data = await response.json()
        setProjectsData(data)
        setProjectsLoading(false)
      } catch (error) {
        console.error('Error fetching projects data:', error)
        setProjectsLoading(false)
      }
    }

    // Fetch retired tokens data
    const fetchRetiredTokens = async () => {
      try {
        setRetiredLoading(true)
        
        // Debug: ตรวจสอบ environment variable
        const contractAddress = process.env.NEXT_PUBLIC_TVER_RETIRED_TOKEN_ADDRESS
        console.log('TVER Retired Token Address (HomeDashboard):', contractAddress)
        
        if (!contractAddress) {
          console.error('TVER Retired Token address not found in environment variables')
          setTotalRetired(BigInt(0))
          return
        }
        
        // อ่าน totalSupply จาก TVER Retired Token ERC20 contract
        const rpcResponse = await fetch('https://rpc.co2e.cc', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            jsonrpc: '2.0',
            method: 'eth_call',
            params: [
              {
                to: contractAddress,
                data: '0x18160ddd' // totalSupply() function selector
              },
              'latest'
            ],
            id: 1
          })
        })
        
        if (rpcResponse.ok) {
          const rpcData = await rpcResponse.json()
          if (rpcData.result) {
            const totalSupplyWei = BigInt(rpcData.result)
            setTotalRetired(totalSupplyWei)
          }
        }
      } catch (error) {
        console.error('Error fetching retired tokens:', error)
        setTotalRetired(BigInt(0))
      } finally {
        setRetiredLoading(false)
      }
    }

    fetchPriceData()
    fetchOptimismData()
    fetchCo2eData()
    fetchBridgeData()
    fetchProjectsData()
    fetchRetiredTokens()
  }, [])

  const formatNumber = (num: string | number) => {
    const value = typeof num === 'string' ? parseFloat(num) : num
    if (value >= 1e9) {
      return `$${(value / 1e9).toFixed(2)}B`
    } else if (value >= 1e6) {
      return `$${(value / 1e6).toFixed(2)}M`
    } else if (value >= 1e3) {
      return `$${(value / 1e3).toFixed(2)}K`
    }
    return `$${value.toFixed(2)}`
  }

  const formatTokenAmount = (amount: string | number, decimals: number = 18) => {
    const value = typeof amount === 'string' ? parseFloat(amount) : amount
    const adjustedValue = value / Math.pow(10, decimals)
    if (adjustedValue >= 1e9) {
      return `${(adjustedValue / 1e9).toFixed(2)}B`
    } else if (adjustedValue >= 1e6) {
      return `${(adjustedValue / 1e6).toFixed(2)}M`
    } else if (adjustedValue >= 1e3) {
      return `${(adjustedValue / 1e3).toFixed(2)}K`
    }
    return adjustedValue.toFixed(2)
  }

  const getTotalCirculatingSupply = () => {
    const co2eSupply = parseFloat(co2eData.circulatingSupply) || 0
    return co2eSupply / Math.pow(10, 18)
  }

  const getMarketCap = () => {
    return getTotalCirculatingSupply() * priceData.price
  }

  const formatRetiredNumber = (value: BigInt) => {
    const num = Number(value)
    // TVER Retired Token มี 18 decimals เหมือน TVER Token
        // แสดงเป็น TCO2e units
    const tverValue = num / Math.pow(10, 18);
    
    if (tverValue >= 1000000) {
      return {
         value: new Intl.NumberFormat('en-US', {
           minimumFractionDigits: 4,
           maximumFractionDigits: 4,
         }).format(tverValue / 1000000),
         unit: 'M tCO2e'
       };
    } else if (tverValue >= 1000) {
      return {
         value: new Intl.NumberFormat('en-US', {
           minimumFractionDigits: 4,
           maximumFractionDigits: 4,
         }).format(tverValue / 1000),
         unit: 'K tCO2e'
       };
    } else {
      return {
         value: new Intl.NumberFormat('en-US', {
           minimumFractionDigits: 4,
           maximumFractionDigits: 4,
         }).format(tverValue),
         unit: 'tCO2e'
       };
    }
  }

  return (
    <section className="py-10 px-4">
      <div className="container mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-white/80 backdrop-blur-sm border-2 border-green-200 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-green-700">Total TVER Tokenized</CardTitle>
              <CardDescription>
                Individual TVER tokens from {projectsData?.totalCount || '17'} renewable energy projects before pooling
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4">
                <div className="text-center p-4 bg-green-50/80 rounded-lg">
                  <div className="flex items-center justify-center mb-2">
                    <BarChart3 className="h-5 w-5 text-green-600 mr-1" />
                    <span className="text-sm font-medium text-green-700">Total TVER Supply</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">
                    {projectsLoading ? (
                      <div className="animate-pulse bg-gray-200 h-10 w-32 rounded mx-auto"></div>
                    ) : (
                      `${Number(projectsData?.totalSupplySum || 0).toLocaleString()}`
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Individual project tokens</p>
                </div>
                <div className="text-center p-3 bg-green-50/80 rounded-lg">
                  <div className="flex items-center justify-center mb-1">
                    <Leaf className="h-4 w-4 text-green-600 mr-1" />
                    <span className="text-xs font-medium text-green-700">Total Projects</span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    {projectsLoading ? (
                      <div className="animate-pulse bg-gray-200 h-6 w-12 rounded mx-auto"></div>
                    ) : (
                      projectsData?.totalCount.toLocaleString() || '0'
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Renewable energy projects</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-2 border-blue-200 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-blue-700">TVERTOKEN Pool</CardTitle>
              <CardDescription>
                Pooled TVER tokens available for trading and bridging
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 gap-4">
                <div className="text-center p-4 bg-blue-50/80 rounded-lg">
                  <div className="flex items-center justify-center mb-2">
                    <DollarSign className="h-5 w-5 text-blue-600 mr-1" />
                    <span className="text-sm font-medium text-blue-700">Pool Balance</span>
                  </div>
                  <div className="text-3xl font-bold text-gray-900">
                    {co2eData.isLoading || projectsLoading ? (
                      <div className="animate-pulse bg-gray-200 h-10 w-32 rounded mx-auto"></div>
                    ) : (
                      `${formatTokenAmount(getTotalCirculatingSupply() * Math.pow(10, 18))} tCO2e`
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">tCO2e tokens in pool</p>
                </div>
                <div className="text-center p-3 bg-blue-50/80 rounded-lg">
                  <div className="flex items-center justify-center mb-1">
                    <TrendingUp className="h-4 w-4 text-blue-600 mr-1" />
                    <span className="text-xs font-medium text-blue-700">Bridge to Optimism</span>
                  </div>
                  <div className="text-lg font-bold text-gray-900">
                    {bridgeData.isLoading ? (
                      <div className="animate-pulse bg-gray-200 h-6 w-20 rounded mx-auto"></div>
                    ) : (
                      formatTokenAmount(bridgeData.balance)
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Bridged to Optimism</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-white/80 backdrop-blur-sm border-2 border-purple-200 shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl font-bold text-purple-700">TVER Retirement</CardTitle>
              <CardDescription>
                Track retired TVER tokens representing actual renewable energy consumption
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="text-center p-4 bg-purple-50/80 rounded-lg">
                <div className="flex items-center justify-center mb-2">
                  <Award className="h-5 w-5 text-purple-600 mr-1" />
                  <span className="text-sm font-medium text-purple-700">Total Retired</span>
                </div>
                <div className="text-3xl font-bold text-gray-900">
                  {retiredLoading ? (
                    <div className="animate-pulse bg-gray-200 h-10 w-32 rounded mx-auto"></div>
                  ) : totalRetired !== null ? (
                    formatRetiredNumber(totalRetired).value
                  ) : (
                    '0'
                  )}
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  {totalRetired !== null ? formatRetiredNumber(totalRetired).unit : 'tCO2e'} tokens permanently retired
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

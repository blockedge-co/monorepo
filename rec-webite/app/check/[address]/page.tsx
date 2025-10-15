"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { RefreshCw, Search } from "lucide-react"
import Link from "next/link"
import { useParams, useRouter } from "next/navigation"
import ProjectHoldings from "@/components/ProjectHoldings"

interface WalletBalances {
  optimism: string
  co2e: string
  co2eNative: string
  isLoading: boolean
  error: string | null
}

export default function CheckAddressPage() {
  const params = useParams()
  const router = useRouter()
  const addressFromUrl = params.address as string
  
  const [inputAddress, setInputAddress] = useState(addressFromUrl || "")
  const [checkedAddress, setCheckedAddress] = useState(addressFromUrl || "")
  const [walletBalances, setWalletBalances] = useState<WalletBalances>({
    optimism: "0",
    co2e: "0",
    co2eNative: "0",
    isLoading: false,
    error: null,
  })

  useEffect(() => {
    if (addressFromUrl) {
      setInputAddress(addressFromUrl)
      setCheckedAddress(addressFromUrl)
      fetchWalletBalances(addressFromUrl)
    }
  }, [addressFromUrl])

  const fetchWalletBalances = async (address: string) => {
    setWalletBalances((prev) => ({ ...prev, isLoading: true, error: null }))

    try {
      // Fetch Optimism TVER token balance
      const optimismResponse = await fetch(`/api/proxy/optimism-wallet-balances?address=${address}`)
      let optimismBalance = "0"
      if (optimismResponse.ok) {
        const optimismData = await optimismResponse.json()
        const recToken = optimismData.find(
          (token: any) =>
            token.token.address_hash.toLowerCase() === process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS?.toLowerCase(),
        )
        optimismBalance = recToken?.value || "0"
      }

      // Fetch CO2E TVER token balance
      const co2eResponse = await fetch(`/api/proxy/afin-wallet-balances?address=${address}`)
      let co2eBalance = "0"
      if (co2eResponse.ok) {
        const co2eData = await co2eResponse.json()
        const recToken = co2eData.find(
          (token: any) =>
            token.token?.address_hash?.toLowerCase() === process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS?.toLowerCase(),
        )
        co2eBalance = recToken?.value || "0"
      }

      // Fetch CO2E native balance from CO2e RPC
      let co2eNativeBalance = "0"
      try {
        const requestBody = {
          jsonrpc: '2.0',
          method: 'eth_getBalance',
          params: [address, 'latest'],
          id: 1
        }
        
        const response = await fetch('https://rpc.co2e.cc', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody)
        })
        
        if (response.ok) {
          const data = await response.json()
          co2eNativeBalance = data.result || "0"
        }
      } catch (error) {
        console.error('Error fetching CO2E native balance:', error)
      }

      setWalletBalances({
        optimism: optimismBalance,
        co2e: co2eBalance,
        co2eNative: co2eNativeBalance,
        isLoading: false,
        error: null,
      })
    } catch (error) {
      setWalletBalances((prev) => ({
        ...prev,
        isLoading: false,
        error: "Failed to fetch wallet balances",
      }))
    }
  }

  const handleCheck = () => {
    if (inputAddress.trim()) {
      const newAddress = inputAddress.trim()
      setCheckedAddress(newAddress)
      router.push(`/check/${newAddress}`)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleCheck()
    }
  }

  const refreshData = () => {
    if (checkedAddress) {
      fetchWalletBalances(checkedAddress)
    }
  }

  const formatTokenAmount = (amount: string | number, decimals = 18) => {
    let numValue: number
    
    if (typeof amount === "string") {
      // Check if it's a hex value
      if (amount.startsWith("0x")) {
        numValue = parseInt(amount, 16)
      } else {
        numValue = Number.parseFloat(amount)
      }
    } else {
      numValue = amount
    }
    
    const adjustedValue = numValue / Math.pow(10, decimals)
    return adjustedValue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 6 })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-50">
      {/* Navigation */}
      <nav className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Link href="/" className="flex items-center space-x-2">
                <span className="text-xl font-bold text-gray-900">TVERTOKEN</span>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={refreshData} disabled={!checkedAddress}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>

              <Button asChild variant="outline" size="sm">
                <Link href="/check">New Check</Link>
              </Button>

              <Button asChild>
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Check Wallet Balance</h1>
          <p className="text-gray-600">Check TVER token balances for any wallet address</p>
        </div>

        {/* Address Input Section */}
        <Card className="mb-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle>Enter Wallet Address</CardTitle>
            <CardDescription>Enter any Ethereum wallet address to check TVER token balances</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4">
              <Input
                placeholder="0x..."
                value={inputAddress}
                onChange={(e) => setInputAddress(e.target.value)}
                onKeyPress={handleKeyPress}
                className="flex-1"
              />
              <Button onClick={handleCheck} disabled={!inputAddress.trim()}>
                <Search className="h-4 w-4 mr-2" />
                Check
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Wallet Balance Section */}
        {checkedAddress && (
          <Card className="mb-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>Wallet Balance</CardTitle>
                  <CardDescription>
                    TVER token balance and native CO2E for: {checkedAddress.slice(0, 6)}...{checkedAddress.slice(-4)}
                  </CardDescription>
                </div>
                {/* CO2E Native - Header Section */}
                <div className="w-64">
                  <div className="p-3 bg-blue-50/80 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm font-medium">CO2E Native</span>
                      </div>
                      <Button asChild variant="outline" size="sm" className="text-xs px-2 py-1 h-6">
                        <a href={`https://exp.co2e.cc/address/${checkedAddress}`} target="_blank" rel="noreferrer">Explorer</a>
                      </Button>
                    </div>
                    <div className="text-sm font-medium mb-2">
                      {walletBalances.isLoading ? (
                        <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                      ) : (
                        `${formatTokenAmount(walletBalances.co2eNative)} CO2E`
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* TVER Tokens */}
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Optimism TVER Balance */}
                  <div className="p-4 bg-red-50/80 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="font-semibold">Optimism TVER</span>
                      </div>
                      <Button asChild variant="outline" size="sm">
                        <a href={`https://optimism.blockscout.com/address/${checkedAddress}`} target="_blank" rel="noreferrer">Explorer</a>
                      </Button>
                    </div>
                    <div className="text-2xl font-bold">
                      {walletBalances.isLoading ? (
                        <div className="animate-pulse bg-gray-200 h-8 w-24 rounded"></div>
                      ) : (
                        `${formatTokenAmount(walletBalances.optimism)} tCO2e`
                      )}
                    </div>
                  </div>

                  {/* CO2E TVER Balance */}
                  <div className="p-4 bg-green-50/80 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="font-semibold">CO2E TVER</span>
                      </div>
                      <Button asChild variant="outline" size="sm">
                        <a href={`https://exp.co2e.cc/address/${checkedAddress}`} target="_blank" rel="noreferrer">Explorer</a>
                      </Button>
                    </div>
                    <div className="text-2xl font-bold">
                      {walletBalances.isLoading ? (
                        <div className="animate-pulse bg-gray-200 h-8 w-24 rounded"></div>
                      ) : (
                        `${formatTokenAmount(walletBalances.co2e)} tCO2e`
                      )}
                    </div>
                  </div>
                </div>

                <ProjectHoldings walletAddress={checkedAddress} />

                {walletBalances.error && <div className="mt-4 text-red-500 text-sm">{walletBalances.error}</div>}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
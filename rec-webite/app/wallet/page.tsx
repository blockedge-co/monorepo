"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { RefreshCw } from "lucide-react"
import Link from "next/link"
import { useWallet } from "@/contexts/WalletContext"
import InlineTransfer from "@/components/wallet/InlineTransfer"
import ProjectHoldings from "@/components/ProjectHoldings"

interface WalletBalances {
  optimism: string
  co2e: string
  co2eNative: string
  isLoading: boolean
  error: string | null
}

export default function WalletPage() {
  const { walletAddress, isConnected, connectWallet, disconnectWallet } = useWallet()
  const [walletBalances, setWalletBalances] = useState<WalletBalances>({
    optimism: "0",
    co2e: "0",
    co2eNative: "0",
    isLoading: false,
    error: null,
  })

  useEffect(() => {
    if (isConnected && walletAddress) {
      fetchWalletBalances(walletAddress)
    }
  }, [isConnected, walletAddress])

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

      // Fetch CO2E native balance from CO2E RPC
      let co2eNativeBalance = "0"
      try {
        const requestBody = {
          jsonrpc: '2.0',
          method: 'eth_getBalance',
          params: [address, 'latest'],
          id: 1
        }
        
        console.log('CO2E RPC Request:', requestBody)
        console.log('Wallet address:', address)
        
        const response = await fetch('https://rpc.co2e.cc', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestBody)
        })
        
        console.log('CO2E RPC Response status:', response.status)
        
        if (response.ok) {
          const data = await response.json()
          console.log('CO2E RPC Response data:', data)
          co2eNativeBalance = data.result || "0"
          console.log('CO2E Native Balance (hex):', co2eNativeBalance)
        } else {
          console.error('CO2E RPC Response not ok:', response.statusText)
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

  const handleDisconnect = () => {
    disconnectWallet()
    setWalletBalances({
      optimism: "0",
      co2e: "0",
      co2eNative: "0",
      isLoading: false,
      error: null,
    })
  }

  const addCO2eChain = async () => {
    if (typeof window.ethereum !== "undefined") {
      try {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0xAB', // 171 in hex
            chainName: 'CO2E Chain',
            nativeCurrency: {
              name: 'CO2E',
              symbol: 'CO2E',
              decimals: 18
            },
            rpcUrls: ['https://rpc.co2e.cc'],
            blockExplorerUrls: ['https://exp.co2e.cc']
          }]
        })
      } catch (error) {
        console.error('Error adding CO2E chain:', error)
        alert('Failed to add CO2E chain. Please try again.')
      }
    } else {
      alert('Please install MetaMask!')
    }
  }

  const refreshData = () => {
    if (isConnected && walletAddress) {
      fetchWalletBalances(walletAddress)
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
              <Button variant="outline" size="sm" onClick={refreshData}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>

              {!isConnected ? (
                <Button variant="outline" size="sm" onClick={connectWallet}>
                  Connect MetaMask
                </Button>
              ) : (
                <Button variant="outline" size="sm" onClick={handleDisconnect}>
                  {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                </Button>
              )}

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Wallet Balance</h1>
          <p className="text-gray-600">Your TVER token balances across different chains and projects</p>
        </div>

        {/* Wallet Balance Section */}
        <Card className="mb-8 bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <CardTitle>Your Wallet Balance</CardTitle>
                <CardDescription>TVER token balance and native CO2E in your connected wallet</CardDescription>
              </div>
              {/* CO2E Native - Header Section */}
              {isConnected && (
                <div className="w-64">
                  <div className="p-3 bg-blue-50/80 rounded-lg backdrop-blur-sm">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        <span className="text-sm font-medium">CO2E Native</span>
                      </div>
                      <Button asChild variant="outline" size="sm" className="text-xs px-2 py-1 h-6">
                        <a href={`https://exp.co2e.cc/address/${walletAddress}`} target="_blank" rel="noreferrer">Explorer</a>
                      </Button>
                    </div>
                    <div className="text-sm font-medium mb-2">
                      {walletBalances.isLoading ? (
                        <div className="animate-pulse bg-gray-200 h-4 w-16 rounded"></div>
                      ) : (
                        `${formatTokenAmount(walletBalances.co2eNative)} CO2E`
                      )}
                    </div>
                    <Button 
                      onClick={addCO2eChain} 
                      variant="outline" 
                      size="sm"
                      className="w-full bg-green-50 border-green-200 hover:bg-green-100 text-xs px-2 py-1 h-7"
                    >
                      Add CO2E Chain to MetaMask
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </CardHeader>
            <CardContent>
              {!isConnected ? (
                <div className="text-center py-8">
                  <p className="text-gray-600 mb-4">Please connect your wallet to view your TVER token balances</p>
                  <Button onClick={connectWallet}>Connect MetaMask</Button>
                </div>
              ) : (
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
                        <div className="flex items-center gap-2">
                          <Button asChild variant="outline" size="sm">
                            <a href={`https://optimism.blockscout.com/address/${walletAddress}`} target="_blank" rel="noreferrer">Explorer</a>
                          </Button>
                          <InlineTransfer network="optimism" tokenAddress={process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS!} tokenDecimals={18} />
                        </div>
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
                        <div className="flex items-center gap-2">
                          <Button asChild variant="outline" size="sm">
                            <a href={`https://exp.co2e.cc/address/${walletAddress}`} target="_blank" rel="noreferrer">Explorer</a>
                          </Button>
                          <InlineTransfer network="co2e" tokenAddress={process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS!} tokenDecimals={18} />
                        </div>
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



                  <ProjectHoldings walletAddress={walletAddress} />

                  {walletBalances.error && <div className="mt-4 text-red-500 text-sm">{walletBalances.error}</div>}
                </div>
              )}
            </CardContent>
          </Card>
      </div>
    </div>
  )
}
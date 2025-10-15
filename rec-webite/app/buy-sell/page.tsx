"use client"

import { useState, useEffect, useCallback } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  ArrowUpDown,
  Settings,
  Wallet,
  ExternalLink,
  AlertTriangle,
  RefreshCw,
  ArrowLeft,
  Home,
  Smartphone,
} from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Slider } from "@/components/ui/slider"
import { useToast } from "@/hooks/use-toast"
import { Alert, AlertDescription } from "@/components/ui/alert"
import Link from "next/link"

// Contract addresses on Optimism
const UNISWAP_V3_ROUTER = "0xE592427A0AEce92De3Edee1F18E0157C05861564"
const UNISWAP_V3_QUOTER = "0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6"
const USDT_ADDRESS = "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58"
const TVER_ADDRESS = process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS!
const OPTIMISM_CHAIN_ID = 10

// Token configurations
const TOKENS = {
  USDT: {
    address: USDT_ADDRESS,
    symbol: "USDT",
    name: "Tether USD",
    decimals: 6,
    logo: "/placeholder.svg?height=32&width=32&text=USDT",
  },
  TVER: {
    address: TVER_ADDRESS,
    symbol: "TVER",
    name: "TVER Token",
    decimals: 18,
    logo: "/placeholder.svg?height=32&width=32&text=TVER",
  },
}

interface SwapQuote {
  amountOut: string
  priceImpact: number
  minimumReceived: string
  route: string
}

declare global {
  interface Window {
    ethereum?: {
      request: (args: { method: string; params?: any[] }) => Promise<any>
      on: (event: string, callback: (params: any) => void) => void
      removeListener: (event: string, callback: (params: any) => void) => void
    }
  }
}

export default function BuySellPage() {
  const { toast } = useToast()

  // State management
  const [isConnected, setIsConnected] = useState(false)
  const [account, setAccount] = useState<string>("")
  const [chainId, setChainId] = useState<number>(0)
  const [fromToken, setFromToken] = useState(TOKENS.USDT)
  const [toToken, setToToken] = useState(TOKENS.TVER)
  const [fromAmount, setFromAmount] = useState("")
  const [toAmount, setToAmount] = useState("")
  const [slippage, setSlippage] = useState(0.5)
  const [isLoading, setIsLoading] = useState(false)
  const [isSwapping, setIsSwapping] = useState(false)
  const [quote, setQuote] = useState<SwapQuote | null>(null)
  const [balances, setBalances] = useState({ USDT: "0", tCO2e: "0" })
  const [allowances, setAllowances] = useState({ USDT: "0", tCO2e: "0" })
  const [txHash, setTxHash] = useState<string>("")
  const [isMobile, setIsMobile] = useState(false)

  // Detect mobile device
  useEffect(() => {
    const checkMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera
      const isMobileDevice = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
        userAgent.toLowerCase(),
      )
      setIsMobile(isMobileDevice)
    }

    checkMobile()
    window.addEventListener("resize", checkMobile)
    return () => window.removeEventListener("resize", checkMobile)
  }, [])

  // Utility functions for Web3 calls without ethers.js
  const formatUnits = (value: string, decimals: number): string => {
    const bigIntValue = BigInt(value)
    const divisor = BigInt(10 ** decimals)
    const quotient = bigIntValue / divisor
    const remainder = bigIntValue % divisor

    if (remainder === BigInt(0)) {
      return quotient.toString()
    }

    const remainderStr = remainder.toString().padStart(decimals, "0")
    const trimmedRemainder = remainderStr.replace(/0+$/, "")
    return `${quotient}.${trimmedRemainder}`
  }

  const parseUnits = (value: string, decimals: number): string => {
    const [whole, fraction = ""] = value.split(".")
    const paddedFraction = fraction.padEnd(decimals, "0").slice(0, decimals)
    const result = BigInt(whole + paddedFraction)
    return "0x" + result.toString(16)
  }

  const encodeFunctionCall = (signature: string, params: string[]): string => {
    // Function selectors
    const selectors: { [key: string]: string } = {
      "balanceOf(address)": "0x70a08231",
      "allowance(address,address)": "0xdd62ed3e",
      "approve(address,uint256)": "0x095ea7b3",
      "quoteExactInputSingle(address,address,uint24,uint256,uint160)": "0xf7729d43",
      "exactInputSingle((address,address,uint24,address,uint256,uint256,uint256,uint160))": "0x414bf389",
    }

    const selector = selectors[signature]
    if (!selector) throw new Error(`Unknown function: ${signature}`)

    return selector + params.join("")
  }

  const padAddress = (address: string): string => {
    return address.slice(2).toLowerCase().padStart(64, "0")
  }

  const padNumber = (num: string | number): string => {
    const hex = typeof num === "string" ? num : num.toString(16)
    return hex.replace("0x", "").padStart(64, "0")
  }

  // Check if wallet is connected
  useEffect(() => {
    checkConnection()
  }, [])

  const checkConnection = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_accounts" })
        const chainId = await window.ethereum.request({ method: "eth_chainId" })

        if (accounts.length > 0) {
          setIsConnected(true)
          setAccount(accounts[0])
          setChainId(Number.parseInt(chainId, 16))

          if (Number.parseInt(chainId, 16) === OPTIMISM_CHAIN_ID) {
            await fetchBalances(accounts[0])
            await fetchAllowances(accounts[0])
          }
        }
      } catch (error) {
        console.error("Error checking connection:", error)
      }
    }
  }

  const connectWallet = async () => {
    if (typeof window !== "undefined" && window.ethereum) {
      try {
        const accounts = await window.ethereum.request({ method: "eth_requestAccounts" })
        const chainId = await window.ethereum.request({ method: "eth_chainId" })

        setIsConnected(true)
        setAccount(accounts[0])
        setChainId(Number.parseInt(chainId, 16))

        if (Number.parseInt(chainId, 16) !== OPTIMISM_CHAIN_ID) {
          await switchToOptimism()
        } else {
          await fetchBalances(accounts[0])
          await fetchAllowances(accounts[0])
        }

        toast({
          title: "Wallet Connected",
          description: `Connected to ${accounts[0].slice(0, 6)}...${accounts[0].slice(-4)}`,
        })
      } catch (error) {
        console.error("Error connecting wallet:", error)
        toast({
          title: "Connection Failed",
          description: "Failed to connect wallet",
          variant: "destructive",
        })
      }
    } else {
      // Mobile-specific wallet connection
      if (isMobile) {
        const metamaskUrl = `https://metamask.app.link/dapp/${window.location.host}${window.location.pathname}`
        window.open(metamaskUrl, "_blank")
        toast({
          title: "Opening MetaMask",
          description: "Please complete the connection in MetaMask app",
        })
      } else {
        toast({
          title: "MetaMask Required",
          description: "Please install MetaMask to use this feature",
          variant: "destructive",
        })
      }
    }
  }

  const switchToOptimism = async () => {
    if (!window.ethereum) {
      toast({
        title: "Wallet not found",
        description: "Please install MetaMask or another Web3 wallet.",
        variant: "destructive",
      })
      return
    }
    
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0xa" }], // Optimism chain ID in hex
      })
      setChainId(OPTIMISM_CHAIN_ID)
      await fetchBalances(account)
      await fetchAllowances(account)
    } catch (error: any) {
      if (error.code === 4902) {
        // Chain not added, add it
        try {
          await window.ethereum!.request({
            method: "wallet_addEthereumChain",
            params: [
              {
                chainId: "0xa",
                chainName: "Optimism",
                nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
                rpcUrls: ["https://mainnet.optimism.io"],
                blockExplorerUrls: ["https://optimistic.etherscan.io"],
              },
            ],
          })
          setChainId(OPTIMISM_CHAIN_ID)
          await fetchBalances(account)
          await fetchAllowances(account)
        } catch (addError) {
          console.error("Error adding Optimism network:", addError)
        }
      }
    }
  }

  const fetchBalances = async (userAccount: string) => {
    if (!window.ethereum) return

    try {
      // Fetch USDT balance
      const usdtCalldata = encodeFunctionCall("balanceOf(address)", [padAddress(userAccount)])
      const usdtResponse = await window.ethereum.request({
        method: "eth_call",
        params: [
          {
            to: USDT_ADDRESS,
            data: usdtCalldata,
          },
          "latest",
        ],
      })

      // Fetch TVER balance
      const tverCalldata = encodeFunctionCall("balanceOf(address)", [padAddress(userAccount)])
      const tverResponse = await window.ethereum.request({
        method: "eth_call",
        params: [
          {
            to: TVER_ADDRESS,
            data: tverCalldata,
          },
          "latest",
        ],
      })

      const usdtFormatted = formatUnits(usdtResponse || "0x0", 6)
      const tverFormatted = formatUnits(tverResponse || "0x0", 18)

      setBalances({
        USDT: Number.parseFloat(usdtFormatted).toFixed(2),
        tCO2e: Number.parseFloat(tverFormatted).toFixed(4),
      })
    } catch (error) {
      console.error("Error fetching balances:", error)
    }
  }

  const fetchAllowances = async (userAccount: string) => {
    if (!window.ethereum) return

    try {
      // Fetch USDT allowance
      const usdtCalldata = encodeFunctionCall("allowance(address,address)", [
        padAddress(userAccount),
        padAddress(UNISWAP_V3_ROUTER),
      ])
      const usdtAllowance = await window.ethereum.request({
        method: "eth_call",
        params: [
          {
            to: USDT_ADDRESS,
            data: usdtCalldata,
          },
          "latest",
        ],
      })

      // Fetch TVER allowance
      const tverCalldata = encodeFunctionCall("allowance(address,address)", [
        padAddress(userAccount),
        padAddress(UNISWAP_V3_ROUTER),
      ])
      const tverAllowance = await window.ethereum.request({
        method: "eth_call",
        params: [
          {
            to: TVER_ADDRESS,
            data: tverCalldata,
          },
          "latest",
        ],
      })

      setAllowances({
        USDT: usdtAllowance || "0x0",
        tCO2e: tverAllowance || "0x0",
      })
    } catch (error) {
      console.error("Error fetching allowances:", error)
    }
  }

  const getQuote = useCallback(
    async (inputAmount: string, tokenIn: any, tokenOut: any) => {
      if (!inputAmount || Number.parseFloat(inputAmount) === 0 || !window.ethereum) return

      setIsLoading(true)
      try {
        const amountIn = parseUnits(inputAmount, tokenIn.decimals)
        const fee = padNumber(3000) // 0.3% fee tier

        // Try to get quote from Uniswap V3 Quoter
        const quoteCalldata = encodeFunctionCall("quoteExactInputSingle(address,address,uint24,uint256,uint160)", [
          padAddress(tokenIn.address),
          padAddress(tokenOut.address),
          fee,
          padNumber(amountIn),
          padNumber(0), // sqrtPriceLimitX96 = 0
        ])

        try {
          const amountOut = await window.ethereum.request({
            method: "eth_call",
            params: [
              {
                to: UNISWAP_V3_QUOTER,
                data: quoteCalldata,
              },
              "latest",
            ],
          })

          if (amountOut && amountOut !== "0x" && amountOut !== "0x0") {
            const formattedAmountOut = formatUnits(amountOut, tokenOut.decimals)
            const priceImpact = 0.1 // Simplified price impact calculation
            const minimumReceived = (Number.parseFloat(formattedAmountOut) * (1 - slippage / 100)).toFixed(6)

            setQuote({
              amountOut: Number.parseFloat(formattedAmountOut).toFixed(6),
              priceImpact,
              minimumReceived,
              route: `${tokenIn.symbol} → ${tokenOut.symbol}`,
            })

            setToAmount(Number.parseFloat(formattedAmountOut).toFixed(6))
          } else {
            throw new Error("No quote from Uniswap")
          }
        } catch (uniswapError) {
          // Fallback to API-based quote
          console.log("Using fallback quote method")
          const response = await fetch("/api/price")
          const data = await response.json()
          const rate = tokenIn.symbol === "USDT" ? 1 / data.price : data.price
          const estimatedOut = (Number.parseFloat(inputAmount) * rate).toFixed(6)

          setQuote({
            amountOut: estimatedOut,
            priceImpact: 0.1,
            minimumReceived: (Number.parseFloat(estimatedOut) * (1 - slippage / 100)).toFixed(6),
            route: `${tokenIn.symbol} → ${tokenOut.symbol}`,
          })

          setToAmount(estimatedOut)
        }
      } catch (error) {
        console.error("Error getting quote:", error)
        setQuote(null)
        setToAmount("")
      } finally {
        setIsLoading(false)
      }
    },
    [slippage],
  )

  // Debounced quote fetching
  useEffect(() => {
    const timer = setTimeout(() => {
      if (fromAmount && Number.parseFloat(fromAmount) > 0) {
        getQuote(fromAmount, fromToken, toToken)
      } else {
        setQuote(null)
        setToAmount("")
      }
    }, 500)

    return () => clearTimeout(timer)
  }, [fromAmount, fromToken, toToken, getQuote])

  const approveToken = async (token: any) => {
    if (!window.ethereum || !account) return

    try {
      const maxApproval = "f".repeat(64) // Max uint256
      const approveCalldata = encodeFunctionCall("approve(address,uint256)", [
        padAddress(UNISWAP_V3_ROUTER),
        maxApproval,
      ])

      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: account,
            to: token.address,
            data: approveCalldata,
            gas: "0x15F90", // 90000 gas limit
          },
        ],
      })

      toast({
        title: "Approval Submitted",
        description: `Approving ${token.symbol}...`,
      })

      // Wait for transaction confirmation
      await waitForTransaction(txHash)
      await fetchAllowances(account)

      toast({
        title: "Approval Successful",
        description: `${token.symbol} approved for trading`,
      })
    } catch (error) {
      console.error("Error approving token:", error)
      toast({
        title: "Approval Failed",
        description: "Failed to approve token",
        variant: "destructive",
      })
    }
  }

  const waitForTransaction = async (txHash: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      const checkTransaction = async () => {
        try {
          if (!window.ethereum) {
            reject(new Error("Wallet not found"))
            return
          }
          
          const receipt = await window.ethereum.request({
            method: "eth_getTransactionReceipt",
            params: [txHash],
          })

          if (receipt) {
            if (receipt.status === "0x1") {
              resolve()
            } else {
              reject(new Error("Transaction failed"))
            }
          } else {
            setTimeout(checkTransaction, 2000)
          }
        } catch (error) {
          reject(error)
        }
      }
      checkTransaction()
    })
  }

  const executeSwap = async () => {
    if (!window.ethereum || !account || !fromAmount || !quote) return

    setIsSwapping(true)
    try {
      const amountIn = parseUnits(fromAmount, fromToken.decimals)
      const amountOutMinimum = parseUnits(quote.minimumReceived, toToken.decimals)
      const deadline = Math.floor(Date.now() / 1000) + 1200 // 20 minutes

      // Encode exactInputSingle parameters
      const swapParams = [
        padAddress(fromToken.address), // tokenIn
        padAddress(toToken.address), // tokenOut
        padNumber(3000), // fee (0.3%)
        padAddress(account), // recipient
        padNumber(deadline), // deadline
        padNumber(amountIn), // amountIn
        padNumber(amountOutMinimum), // amountOutMinimum
        padNumber(0), // sqrtPriceLimitX96 (no limit)
      ]

      const swapCalldata = encodeFunctionCall(
        "exactInputSingle((address,address,uint24,address,uint256,uint256,uint256,uint160))",
        swapParams,
      )

      const txHash = await window.ethereum.request({
        method: "eth_sendTransaction",
        params: [
          {
            from: account,
            to: UNISWAP_V3_ROUTER,
            data: swapCalldata,
            gas: "0x493E0", // 300000 gas limit
          },
        ],
      })

      setTxHash(txHash)

      toast({
        title: "Swap Submitted",
        description: "Transaction submitted to blockchain",
      })

      await waitForTransaction(txHash)

      toast({
        title: "Swap Successful",
        description: `Swapped ${fromAmount} ${fromToken.symbol} for ${toAmount} ${toToken.symbol}`,
      })

      // Refresh balances
      await fetchBalances(account)
      setFromAmount("")
      setToAmount("")
      setQuote(null)
    } catch (error) {
      console.error("Error executing swap:", error)
      toast({
        title: "Swap Failed",
        description: "Transaction failed or was rejected",
        variant: "destructive",
      })
    } finally {
      setIsSwapping(false)
    }
  }

  const switchTokens = () => {
    const tempToken = fromToken
    setFromToken(toToken)
    setToToken(tempToken)
    setFromAmount(toAmount)
    setToAmount(fromAmount)
    setQuote(null)
  }

  const needsApproval = (token: any) => {
    if (!fromAmount) return false
    try {
      const allowance = BigInt(allowances[token.symbol as keyof typeof allowances])
      const requiredAmount = BigInt(parseUnits(fromAmount, token.decimals))
      return allowance < requiredAmount
    } catch {
      return true
    }
  }

  const isInsufficientBalance = () => {
    if (!fromAmount) return false
    const balance = Number.parseFloat(balances[fromToken.symbol as keyof typeof balances])
    return Number.parseFloat(fromAmount) > balance
  }

  const setMaxBalance = () => {
    const balance = balances[fromToken.symbol as keyof typeof balances]
    if (Number.parseFloat(balance) > 0) {
      setFromAmount(balance)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-100 p-4">
      {/* Header with Back Button */}
      <div className="max-w-md mx-auto pt-4 mb-4">
        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" asChild className="bg-white/80 backdrop-blur-sm hover:bg-white/90">
            <Link href="/" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to Home
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild className="bg-white/80 backdrop-blur-sm hover:bg-white/90">
            <Link href="/" className="flex items-center gap-2">
              <Home className="h-4 w-4" />
              Home
            </Link>
          </Button>
        </div>
      </div>

      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Swap Tokens</h1>
          <p className="text-gray-600">Trade USDT and TVER tokens on Optimism</p>
          {isMobile && (
            <div className="flex items-center justify-center gap-2 mt-2 text-sm text-blue-600">
              <Smartphone className="h-4 w-4" />
              <span>Mobile-optimized for MetaMask app</span>
            </div>
          )}
        </div>

        {/* Network Warning */}
        {isConnected && chainId !== OPTIMISM_CHAIN_ID && (
          <Alert className="mb-6 bg-red-50/80 backdrop-blur-sm border-red-200" variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Please switch to Optimism network to continue trading.
              <Button variant="outline" size="sm" className="ml-2 bg-transparent" onClick={switchToOptimism}>
                Switch Network
              </Button>
            </AlertDescription>
          </Alert>
        )}

        {/* Mobile MetaMask Info */}
        {isMobile && !isConnected && (
          <Alert className="mb-6 bg-blue-50/80 backdrop-blur-sm border-blue-200">
            <Smartphone className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-2">
                <p className="font-medium">For mobile users:</p>
                <p className="text-sm">1. Install MetaMask mobile app if you haven't already</p>
                <p className="text-sm">2. Tap "Connect Wallet" to open MetaMask</p>
                <p className="text-sm">3. Complete the connection in the MetaMask app</p>
              </div>
            </AlertDescription>
          </Alert>
        )}

        {/* Success Alert */}
        {txHash && (
          <Alert className="mb-6 bg-green-50/80 backdrop-blur-sm border-green-200">
            <AlertDescription className="flex items-center justify-between">
              <span>Transaction completed successfully!</span>
              <Button variant="outline" size="sm" asChild>
                <a href={`https://optimistic.etherscan.io/tx/${txHash}`} target="_blank" rel="noopener noreferrer">
                  View <ExternalLink className="ml-1 h-3 w-3" />
                </a>
              </Button>
            </AlertDescription>
          </Alert>
        )}

        <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-lg">Swap</CardTitle>
              <Dialog>
                <DialogTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4" />
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-white/95 backdrop-blur-sm max-w-sm mx-auto">
                  <DialogHeader>
                    <DialogTitle>Swap Settings</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium">Slippage Tolerance</label>
                      <div className="mt-2">
                        <Slider
                          value={[slippage]}
                          onValueChange={(value) => setSlippage(value[0])}
                          max={5}
                          min={0.1}
                          step={0.1}
                          className="w-full"
                        />
                        <div className="flex justify-between text-xs text-gray-500 mt-1">
                          <span>0.1%</span>
                          <span className="font-medium">{slippage}%</span>
                          <span>5%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {/* From Token */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">From</span>
                <div className="flex items-center space-x-2">
                  <span className="text-gray-600 text-xs sm:text-sm">
                    Balance: {balances[fromToken.symbol as keyof typeof balances]} {fromToken.symbol}
                  </span>
                  <Button variant="ghost" size="sm" onClick={setMaxBalance} className="text-xs h-6 px-2">
                    MAX
                  </Button>
                </div>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="0.0"
                  value={fromAmount}
                  onChange={(e) => setFromAmount(e.target.value)}
                  className="text-xl sm:text-2xl h-14 sm:h-16 pr-20 sm:pr-24 bg-white/80 backdrop-blur-sm"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-1 sm:space-x-2">
                  <img
                    src={fromToken.logo || "/placeholder.svg"}
                    alt={fromToken.symbol}
                    className="w-5 h-5 sm:w-6 sm:h-6"
                  />
                  <span className="font-medium text-sm sm:text-base">{fromToken.symbol}</span>
                </div>
              </div>
              {isInsufficientBalance() && (
                <div className="flex items-center space-x-1 text-red-500 text-sm">
                  <AlertTriangle className="h-4 w-4" />
                  <span>Insufficient {fromToken.symbol} balance</span>
                </div>
              )}
            </div>

            {/* Swap Button */}
            <div className="flex justify-center">
              <Button
                variant="ghost"
                size="icon"
                onClick={switchTokens}
                className="rounded-full border-4 border-white shadow-md hover:shadow-lg bg-white/80 backdrop-blur-sm h-12 w-12"
              >
                <ArrowUpDown className="h-5 w-5" />
              </Button>
            </div>

            {/* To Token */}
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">To</span>
                <span className="text-gray-600 text-xs sm:text-sm">
                  Balance: {balances[toToken.symbol as keyof typeof balances]} {toToken.symbol}
                </span>
              </div>
              <div className="relative">
                <Input
                  type="number"
                  placeholder="0.0"
                  value={toAmount}
                  readOnly
                  className="text-xl sm:text-2xl h-14 sm:h-16 pr-20 sm:pr-24 bg-gray-50/80 backdrop-blur-sm"
                />
                <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center space-x-1 sm:space-x-2">
                  <img
                    src={toToken.logo || "/placeholder.svg"}
                    alt={toToken.symbol}
                    className="w-5 h-5 sm:w-6 sm:h-6"
                  />
                  <span className="font-medium text-sm sm:text-base">{toToken.symbol}</span>
                </div>
                {isLoading && (
                  <div className="absolute left-3 top-1/2 -translate-y-1/2">
                    <RefreshCw className="h-4 w-4 animate-spin text-gray-400" />
                  </div>
                )}
              </div>
            </div>

            {/* Quote Information */}
            {quote && (
              <div className="bg-gray-50/80 backdrop-blur-sm rounded-lg p-3 sm:p-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Route</span>
                  <span className="font-medium text-xs sm:text-sm">{quote.route}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Price Impact</span>
                  <span className={`font-medium ${quote.priceImpact > 3 ? "text-red-500" : "text-green-500"}`}>
                    {quote.priceImpact.toFixed(2)}%
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Minimum Received</span>
                  <span className="font-medium text-xs sm:text-sm">
                    {quote.minimumReceived} {toToken.symbol}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Slippage Tolerance</span>
                  <span className="font-medium">{slippage}%</span>
                </div>
              </div>
            )}

            <Separator />

            {/* Action Button */}
            {!isConnected ? (
              <Button onClick={connectWallet} className="w-full h-12 text-lg">
                <Wallet className="mr-2 h-5 w-5" />
                {isMobile ? "Connect MetaMask" : "Connect Wallet"}
              </Button>
            ) : chainId !== OPTIMISM_CHAIN_ID ? (
              <Button onClick={switchToOptimism} className="w-full h-12 text-lg">
                Switch to Optimism
              </Button>
            ) : needsApproval(fromToken) ? (
              <Button onClick={() => approveToken(fromToken)} className="w-full h-12 text-lg" disabled={isLoading}>
                Approve {fromToken.symbol}
              </Button>
            ) : (
              <Button
                onClick={executeSwap}
                disabled={!fromAmount || !toAmount || isInsufficientBalance() || isSwapping || isLoading}
                className="w-full h-12 text-lg"
              >
                {isSwapping ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Swapping...
                  </>
                ) : isLoading ? (
                  "Getting Quote..."
                ) : (
                  "Swap"
                )}
              </Button>
            )}

            {/* Network Info */}
            <div className="text-center">
              <Badge variant="secondary" className="text-xs bg-white/80 backdrop-blur-sm">
                Powered by Uniswap V3 on Optimism
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Account Info */}
        {isConnected && (
          <div className="mt-4 text-center space-y-2">
            <div className="text-sm text-gray-600">
              Connected: {account.slice(0, 6)}...{account.slice(-4)}
            </div>
            <Button variant="link" size="sm" asChild>
              <a
                href={`https://optimistic.etherscan.io/address/${account}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800"
              >
                View on Explorer <ExternalLink className="ml-1 h-3 w-3" />
              </a>
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}

"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Separator } from "@/components/ui/separator"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ArrowRight, Leaf, Shield, TrendingUp, CheckCircle, Globe, BarChart3, Zap, Menu, X, Wallet, LogOut } from "lucide-react"
import Link from "next/link"
// Removed LineChart imports as price history feature is disabled
import { useWallet } from "@/contexts/WalletContext"
import HomeDashboardCards from "@/components/HomeDashboardCards"

// Removed PriceData interface as price history feature is disabled

interface Stats {
  maxSupply: string
  tokenPrice: string
  marketCap: string
}

export default function HomePage() {
  // Removed priceHistory state as price history feature is disabled
  const [stats, setStats] = useState<Stats>({
    maxSupply: "Loading...",
    tokenPrice: "Loading...",
    marketCap: "Loading...",
  })
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const { walletAddress, isConnected, connectWallet, disconnectWallet, isLoading } = useWallet()

  // Fixed max supply
  const MAX_SUPPLY = 100000000 // 100 million tCO2e

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Price history feature disabled due to subgraph endpoint issues

        // Fetch current stats
        const statsResponse = await fetch("/api/price", {
          method: 'GET',
          cache: 'no-cache',
          headers: {
            'Content-Type': 'application/json',
          },
        })
        if (statsResponse.ok) {
          const statsData = await statsResponse.json()
          const tokenPrice = `$${statsData.price.toFixed(4)}`
          const marketCapValue = statsData.price * MAX_SUPPLY
          const marketCap = `$${marketCapValue.toLocaleString()}`

          setStats({
            maxSupply: `${MAX_SUPPLY.toLocaleString()} tCO2e`,
            tokenPrice,
            marketCap,
          })
        }
      } catch (error) {
        console.error("Error fetching data:", error)
        // Set fallback data
        setStats({
          maxSupply: `${MAX_SUPPLY.toLocaleString()} tCO2e`,
          tokenPrice: "$0.0234",
          marketCap: `$${(0.0234 * MAX_SUPPLY).toLocaleString()}`,
        })
      }
    }

    fetchData()
    const interval = setInterval(fetchData, 30000) // Update every 30 seconds

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-indigo-100">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <Zap className="h-8 w-8 text-green-600" />
              <span className="text-xl font-bold text-gray-900">TVERTOKEN</span>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              <Link href="/whitepaper">
                <Button variant="ghost" size="sm">
                  Whitepaper
                </Button>
              </Link>
              <Link href="/architecture">
                <Button variant="ghost" size="sm">
                  Architecture
                </Button>
              </Link>
              <Link href="/wallet">
                <Button variant="outline" size="sm">
                  Wallet
                </Button>
              </Link>
              <Link href="/dashboard">
                <Button variant="outline" size="sm">
                  Dashboard
                </Button>
              </Link>
              <Link href="/check">
                <Button variant="outline" size="sm">
                  Check Balance
                </Button>
              </Link>
              <Link href="/redeem">
                <Button variant="outline" size="sm">
                  Redeem TVER
                </Button>
              </Link>
              <Link href="/buy-sell">
                <Button
                  size="sm"
                  className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
                >
                  Buy TVER
                </Button>
              </Link>
              
              {!isConnected ? (
                <Button variant="outline" size="sm" onClick={connectWallet} disabled={isLoading}>
                  {isLoading ? "Connecting..." : "Connect MetaMask"}
                </Button>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm">
                      {walletAddress.slice(0, 6)}...{walletAddress.slice(-4)}
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuItem asChild>
                      <Link href="/wallet" className="flex items-center">
                        <Wallet className="mr-2 h-4 w-4" />
                        Wallet
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={disconnectWallet} className="flex items-center text-red-600">
                      <LogOut className="mr-2 h-4 w-4" />
                      Disconnect
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Button variant="ghost" size="sm" onClick={() => setIsMenuOpen(!isMenuOpen)}>
                {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
            </div>
          </div>

{/* Mobile Navigation */}
           {isMenuOpen && (
             <div className="md:hidden py-4 border-t border-gray-200 bg-white/95 backdrop-blur-md">
               <div className="flex flex-col space-y-2">
                 <Link href="/whitepaper">
                   <Button variant="ghost" size="sm" className="w-full justify-start">
                     Whitepaper
                   </Button>
                 </Link>
                 <Link href="/architecture">
                   <Button variant="ghost" size="sm" className="w-full justify-start">
                     Architecture
                   </Button>
                 </Link>
                 <Link href="/dashboard">
                   <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                     Dashboard
                   </Button>
                 </Link>
                 <Link href="/check">
                   <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                     Check Balance
                   </Button>
                 </Link>
                 <Link href="/redeem">
                   <Button variant="outline" size="sm" className="w-full justify-start bg-transparent">
                     Redeem TVER
                   </Button>
                 </Link>
                 <Link href="/buy-sell">
                   <Button
                     size="sm"
                     className="w-full justify-start bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700"
                   >
                     Buy TVER
                   </Button>
                 </Link>
                 
{!isConnected ? (
                    <Button variant="outline" size="sm" className="w-full justify-start bg-transparent" onClick={connectWallet} disabled={isLoading}>
                      {isLoading ? "Connecting..." : "Connect MetaMask"}
                    </Button>
                  ) : (
                    <div className="space-y-2">
                      <Button variant="outline" size="sm" className="w-full justify-start bg-transparent" asChild>
                        <Link href="/wallet">
                          <Wallet className="mr-2 h-4 w-4" />
                          Wallet
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm" className="w-full justify-start bg-transparent text-red-600" onClick={disconnectWallet}>
                        <LogOut className="mr-2 h-4 w-4" />
                        Disconnect
                      </Button>
                    </div>
                  )}               </div>
             </div>
           )}        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight">
              Tokenizing Carbon Credits for a{" "}
              <span className="bg-gradient-to-r from-green-500 to-blue-600 bg-clip-text text-transparent">
                Sustainable Future
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 leading-relaxed">
              TVER Token bridges traditional carbon markets with blockchain technology, making Thailand Voluntary
              Emission Reduction certificates accessible, transparent, and tradeable for everyone.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/buy-sell">
                <Button
                  size="lg"
                  className="bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-lg px-8 py-3"
                >
                  Buy TVER Tokens
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/whitepaper">
                <Button variant="outline" size="lg" className="text-lg px-8 py-3 bg-transparent">
                  Read Whitepaper
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Globe className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{stats.maxSupply}</h3>
                <p className="text-gray-600">Max Supply</p>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{stats.tokenPrice}</h3>
                <p className="text-gray-600">Token Price</p>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{stats.marketCap}</h3>
                <p className="text-gray-600">Market Cap</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Key Metrics from Dashboard */}
      <HomeDashboardCards />
 
      {/* Price Chart Section - Temporarily disabled due to subgraph endpoint issues */}

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">Why Choose TVER Token?</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our platform combines the reliability of traditional carbon markets with the innovation of blockchain
              technology
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Verified T-VERs</h3>
                <p className="text-gray-600 leading-relaxed">
                  Every token is backed by verified Thailand Voluntary Emission Reduction certificates from certified renewable energy
                  projects
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Zap className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Multi-Chain Support</h3>
                <p className="text-gray-600 leading-relaxed">
                  Trade seamlessly across multiple blockchain networks with our cross-chain compatibility
                </p>
              </CardContent>
            </Card>
            <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg hover:shadow-xl transition-shadow">
              <CardContent className="p-8 text-center">
                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Shield className="w-8 h-8 text-purple-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Transparent Trading</h3>
                <p className="text-gray-600 leading-relaxed">
                  All transactions are recorded on-chain, ensuring complete transparency and traceability
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 bg-white/50">
        <div className="container mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Simple steps to participate in the tokenized carbon credit ecosystem
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">1</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Connect Wallet</h3>
              <p className="text-gray-600">Connect your Web3 wallet to access the TVER Token ecosystem</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">2</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Buy TVER Tokens</h3>
              <p className="text-gray-600">Purchase TVER tokens directly through our integrated trading interface</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">3</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Trade or Hold</h3>
              <p className="text-gray-600">Trade your tokens on DEXs or hold them to support renewable energy</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <span className="text-2xl font-bold text-white">4</span>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Redeem Credits</h3>
              <p className="text-gray-600">Redeem your tokens for actual carbon credits when ready</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 bg-gradient-to-r from-green-500 to-blue-600">
        <div className="container mx-auto text-center">
          <div className="max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">Ready to Make an Impact?</h2>
            <p className="text-xl text-green-100 mb-8">
              Join thousands of users who are already contributing to a sustainable future through tokenized T-VER
              credits
            </p>
<div className="flex flex-col sm:flex-row gap-4 justify-center">
               <Link href="/buy-sell">
                 <Button size="lg" variant="secondary" className="text-lg px-8 py-3">
                   Buy TVER Tokens
                   <ArrowRight className="ml-2 w-5 h-5" />
                 </Button>
               </Link>
               <Link href="/wallet">
                 <Button
                   size="lg"
                   variant="outline"
                   className="text-lg px-8 py-3 border-white text-white hover:bg-white hover:text-green-600 bg-transparent"
                 >
                   Connect Wallet
                 </Button>
               </Link>
             </div>          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-6">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-600 rounded-lg flex items-center justify-center">
                  <Leaf className="w-5 h-5 text-white" />
                </div>
                <span className="text-xl font-bold">TVER Token</span>
              </div>
              <p className="text-gray-400 leading-relaxed">
                Bridging traditional carbon markets with blockchain technology for a sustainable future.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Platform</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/buy-sell" className="hover:text-white transition-colors">
                    Buy/Sell
                  </Link>
                </li>
                <li>
                  <Link href="/wallet" className="hover:text-white transition-colors">
                    Wallet
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="hover:text-white transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/check" className="hover:text-white transition-colors">
                    Check Balance
                  </Link>
                </li>
                <li>
                  <Link href="/redeem" className="hover:text-white transition-colors">
                    Redeem
                  </Link>
                </li>
                <li>
                  <Link href="/whitepaper" className="hover:text-white transition-colors">
                    Whitepaper
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Resources</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link href="/architecture" className="hover:text-white transition-colors">
                    Architecture
                  </Link>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    API Docs
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Support
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Community</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Discord
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Twitter
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Telegram
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    GitHub
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <Separator className="my-8 bg-gray-800" />
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">© 2024 TVER Token. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                Privacy Policy
              </a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                Terms of Service
              </a>
              <a href="#" className="text-gray-400 hover:text-white text-sm transition-colors">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

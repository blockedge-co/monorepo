import { ArrowRight, Layers, LinkIcon, Zap } from "lucide-react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function ArchitecturePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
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
              <Button variant="outline" asChild>
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <Button asChild>
                <Link href="/">Back to Home</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Technical Architecture</h1>
          <p className="text-xl text-gray-600 mb-8">Understanding TVERTOKEN's multi-chain tokenization architecture</p>
        </div>

        {/* Architecture Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="h-6 w-6" />
              Multi-Chain Architecture
            </CardTitle>
            <CardDescription>
              TVERTOKEN operates across multiple blockchain networks to maximize accessibility and efficiency
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="p-6 border rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <h3 className="font-semibold text-lg">Optimism Network</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Layer 2 scaling solution for Ethereum with low fees and fast transactions
                </p>
                <div className="bg-gray-50 p-3 rounded mb-3">
                  <a
                    href={`https://optimism.blockscout.com/token/${process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono break-all hover:text-blue-600 transition-colors"
                  >
                    {process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS} ↗
                  </a>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary">ERC20 Compatible</Badge>
                  <Badge variant="outline">Backed by Lock</Badge>
                </div>
              </div>

              <div className="p-6 border rounded-lg">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <h3 className="font-semibold text-lg">CO2E Chain</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Specialized blockchain for carbon credit and environmental token management
                </p>
                <div className="bg-gray-50 p-3 rounded mb-3">
                  <a
                    href={`https://exp.co2e.cc/token/${process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-mono break-all hover:text-blue-600 transition-colors"
                  >
                    {process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS} ↗
                  </a>
                </div>
                <div className="flex gap-2 mb-3">
                  <Badge variant="secondary">Primary Chain</Badge>
                  <Badge variant="default">Native Token</Badge>
                </div>
                <div className="text-xs">
                  <a
                    href={`https://exp.co2e.cc/address/${process.env.NEXT_PUBLIC_BRIDGE_LOCK_ADDRESS}?tab=index`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800"
                  >
                    View Bridge Lock Contract →
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tokenization Process */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle>Tokenization Process</CardTitle>
            <CardDescription>How TVER projects are converted into blockchain tokens</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-green-600 font-semibold text-sm">1</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">T-VER Project Registration</h4>
                  <p className="text-gray-600 text-sm">
                    Renewable energy projects register their T-VER certificates in the TGO ecosystem with verified carbon reduction
                    data
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-blue-600 font-semibold text-sm">2</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Individual Project Tokenization</h4>
                  <p className="text-gray-600 text-sm">
                    Each project creates its own ERC20 token on the CO2E blockchain, representing specific T-VER
                    certificates
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-purple-600 font-semibold text-sm">3</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Pool Participation</h4>
                  <p className="text-gray-600 text-sm">
                    Project tokens are deposited into liquidity pools on the CO2E chain to enable trading and
                    aggregation
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-8 h-8 bg-yellow-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <span className="text-yellow-600 font-semibold text-sm">4</span>
                </div>
                <div>
                  <h4 className="font-semibold mb-2">Cross-Chain Minting</h4>
                  <p className="text-gray-600 text-sm mb-2">
                    Before minting TVERTOKEN on Optimism, equivalent amounts are locked on CO2E Chain to maintain 1:1
                    backing ratio and ensure cross-chain integrity.
                  </p>
                  <a
                    href="https://exp.co2e.cc/address/0x0291822d708D8925fb1FA2E7c52791285d7c5cF7?tab=index"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                  >
                    Monitor Locked Tokens →
                  </a>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* TGO Integration */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <LinkIcon className="h-6 w-6" />
              TGO (Thailand Greenhouse Gas Management Organization) Integration
            </CardTitle>
            <CardDescription>TVERTOKEN is backed by verified T-VER certificates from TGO </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-semibold mb-3">About TGO</h4>
                <p className="text-sm text-gray-600 mb-4">
                  Thailand Greenhouse Gas Management Organization (TGO) is a public organization established to support Thailand's greenhouse gas management and climate change mitigation efforts. TGO operates the T-VER program for voluntary emission reduction projects in Thailand.
                </p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-sm">Official T-VER program operator</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm">Full T-VER lifecycle management</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span className="text-sm">Government-backed certification</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Integration Benefits</h4>
                <div className="space-y-3">
                  <div className="p-3 bg-green-50 rounded-lg">
                    <h5 className="font-medium text-sm">Verified Backing</h5>
                    <p className="text-xs text-gray-600">
                      Every TVERTOKEN is backed by verified T-VER certificates from TGO
                    </p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <h5 className="font-medium text-sm">Regulatory Compliance</h5>
                    <p className="text-xs text-gray-600">
                      Meets Thailand's national standards for voluntary emission reduction
                    </p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <h5 className="font-medium text-sm">Market Access</h5>
                    <p className="text-xs text-gray-600">Access to Thailand's official T-VER ecosystem</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="mt-6 text-center">
              <Button asChild>
                <a href="https://tver.tgo.or.th" target="_blank" rel="noopener noreferrer">
                  Visit TGO T-VER Platform <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Technical Specifications */}
        <Card>
          <CardHeader>
            <CardTitle>Technical Specifications</CardTitle>
            <CardDescription>Detailed technical information about TVERTOKEN</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Token Standards</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Standard:</span>
                    <span className="font-mono">ERC20</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Decimals:</span>
                    <span className="font-mono">18</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Max Supply:</span>
                    <span className="font-mono">100,000,000</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Network Details</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Primary Chain:</span>
                    <span>CO2E</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Secondary Chain:</span>
                    <span>Optimism</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bridge Support:</span>
                    <span>Yes</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-semibold mb-3">Minting Mechanism</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Backing:</span>
                    <span>TGO (Thailand GHG Management Organization)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Ratio:</span>
                    <span>1:1 T-VER</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Verification:</span>
                    <span>On-chain</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

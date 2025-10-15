'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import TokenCard from './TokenCard'
import TokenModal from './TokenModal'

interface TokenData {
  address: string
  details: any
  totalSupply: string
  decimals: number
  symbol: string
  name: string
}

interface ApiResponse {
  tokens: TokenData[]
  totalCount: number
  totalSupplySum: string
}

export default function ProjectsTab() {
  console.log('ProjectsTab component is rendering...')
  const [tokens, setTokens] = useState<TokenData[]>([])
  const [totalSupplySum, setTotalSupplySum] = useState<string>('0')
  const [totalCount, setTotalCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [selectedToken, setSelectedToken] = useState<string | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  useEffect(() => {
    console.log('Starting to fetch tokens...')
    fetch('/api/tokens')
      .then(res => {
        console.log('Response status:', res.status)
        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`)
        }
        return res.json()
      })
      .then((data: ApiResponse) => {
        console.log('Received data:', data)
        setTokens(data.tokens)
        setTotalSupplySum(data.totalSupplySum)
        setTotalCount(data.totalCount)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching tokens:', err)
        console.error('Error details:', err.message)
        setLoading(false)
      })
  }, [])

  const handleTokenClick = (address: string) => {
    setSelectedToken(address)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedToken(null)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        <span className="ml-3 text-lg text-gray-600">Loading projects...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">Total Projects</CardTitle>
            <CardDescription>TVER projects tokenized on CO2E Chain blockchain</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">{totalCount.toLocaleString()}</div>
            <p className="text-sm text-gray-500">Projects</p>
          </CardContent>
        </Card>
        
        <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">Total Supply</CardTitle>
            <CardDescription>Combined supply across all tokenized projects</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">{Number(totalSupplySum).toLocaleString()}</div>
            <p className="text-sm text-gray-500">tCO2e Tokens</p>
          </CardContent>
        </Card>
      </div>

      {/* Projects Grid */}
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Tokenized TVER Projects</CardTitle>
          <CardDescription>
            Browse renewable energy projects that have been tokenized on the blockchain
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tokens.map((token) => (
              <TokenCard
                key={token.address}
                address={token.address}
                details={token.details}
                totalSupply={token.totalSupply}
                decimals={token.decimals}
                symbol={token.symbol}
                name={token.name}
                onClick={() => handleTokenClick(token.address)}
              />
            ))}
          </div>

          {tokens.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No projects found</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      <TokenModal
        address={selectedToken}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
      />
    </div>
  )
}
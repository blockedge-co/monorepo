'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import TokenCard from '@/components/TokenCard'

interface TokenData {
  address: string
  details: any
  totalSupply: string
  decimals: number
  symbol: string
  name: string
}

export default function ProjectBalances({ walletAddress }: { walletAddress: string }) {
  const [tokens, setTokens] = useState<TokenData[]>([])
  const [balances, setBalances] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!walletAddress) return
    const fetchData = async () => {
      try {
        const res = await fetch('/api/tokens')
        const data = await res.json()
        setTokens(data.tokens || [])

        const balanceRes = await fetch(`/api/proxy/afin-wallet-balances?address=${walletAddress}`)
        const balanceData = await balanceRes.json()
        const map: Record<string, string> = {}
        for (const item of balanceData) {
          const addr = item.token?.address?.toLowerCase()
          const value = item.value || '0'
          if (addr) map[addr] = value
        }
        setBalances(map)
      } catch (e) {
      } finally {
        setLoading(false)
      }
    }
    setLoading(true)
    fetchData()
  }, [walletAddress])

  const formatAmount = (raw: string, decimals: number) => {
    const num = Number(raw) / Math.pow(10, decimals || 18)
    return num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  if (loading) {
    return (
      <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
        <CardHeader>
          <CardTitle>Project Balances</CardTitle>
          <CardDescription>Your balances per project token on CO2E Chain</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-gray-600">Loading project balances...</div>
        </CardContent>
      </Card>
    )
  }

  const heldTokens = tokens.filter(t => (balances[t.address?.toLowerCase()] ?? '0') !== '0')

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <CardTitle>Project Balances</CardTitle>
        <CardDescription>Your balances per project token on CO2E Chain</CardDescription>
      </CardHeader>
      <CardContent>
        {heldTokens.length === 0 ? (
          <div className="text-gray-600">No project tokens found in this wallet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {heldTokens.map((t) => (
              <div key={t.address} className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="text-lg font-semibold text-gray-800 truncate">{t.details?.name || t.name}</h3>
                  <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
                    {t.details?.attributes?.find((a: any) => a.trait_type === 'Project ID')?.value || 'N/A'}
                  </span>
                </div>
                <div className="space-y-2 mb-4">
                  {t.details?.attributes?.find((a: any) => a.trait_type === 'Project location')?.value && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Location:</span> {t.details.attributes.find((a: any) => a.trait_type === 'Project location').value}
                    </p>
                  )}
                  {t.details?.attributes?.find((a: any) => a.trait_type === 'Credit category')?.value && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Type:</span> {t.details.attributes.find((a: any) => a.trait_type === 'Credit category').value}
                    </p>
                  )}
                  {t.details?.attributes?.find((a: any) => a.trait_type === 'Carbon standard')?.value && (
                    <p className="text-sm text-gray-600">
                      <span className="font-medium">Standard:</span> {t.details.attributes.find((a: any) => a.trait_type === 'Carbon standard').value}
                    </p>
                  )}
                </div>
                <div className="border-t pt-4 flex justify-between items-center">
                  <div>
                    <p className="text-sm text-gray-500">Your Balance</p>
                    <p className="text-lg font-bold text-blue-600">
                      {formatAmount(balances[t.address.toLowerCase()] || '0', t.decimals)} tCO2e
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-gray-400 truncate w-24">{t.address.slice(0,6)}...{t.address.slice(-4)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
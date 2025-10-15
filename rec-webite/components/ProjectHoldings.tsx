'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogTrigger } from '@/components/ui/dialog'
import { ExternalLink, Send } from 'lucide-react'

interface ProjectToken {
  address: string
  name: string
  symbol: string
  decimals: number
  details?: any
}

interface HoldingItem {
  token: { address_hash: string; symbol?: string; name?: string; decimals?: number }
  value: string
}

function TransferDialog({ tokenAddress, tokenDecimals }: { tokenAddress: string; tokenDecimals: number }) {
  const [open, setOpen] = useState(false)
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const submit = async () => {
    if (!window.ethereum) return alert('MetaMask not found')
    if (!to || !amount) return
    const addrOk = /^0x[0-9a-fA-F]{40}$/.test(to)
    if (!addrOk) { alert('Invalid recipient address'); return }
    setSubmitting(true)
    try {
      const decimals = tokenDecimals ?? 18
      const valueBig = BigInt(Math.floor(Number(amount) * Math.pow(10, decimals)))
      const toHex = to.replace(/^0x/, '').padStart(64, '0')
      const valHex = valueBig.toString(16).padStart(64, '0')
      const [from] = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const data = '0xa9059cbb' + toHex + valHex
      await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [
          {
            from,
            to: tokenAddress,
            data,
          },
        ],
      })
      setOpen(false)
      setTo('')
      setAmount('')
    } catch (e) {
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Transfer
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer Token</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <input className="w-full border rounded px-3 py-2" placeholder="Recipient address (0x...)" value={to} onChange={(e) => setTo(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <DialogFooter>
          <Button onClick={submit} disabled={submitting || !to || !amount}>
            {submitting ? 'Submitting...' : 'Send'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export default function ProjectHoldings({ walletAddress }: { walletAddress: string }) {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [projectTokens, setProjectTokens] = useState<ProjectToken[]>([])
  const [holdings, setHoldings] = useState<Array<{ token: ProjectToken; value: string }>>([])

  useEffect(() => {
    const run = async () => {
      if (!walletAddress) return
      setLoading(true)
      setError(null)
      try {
        const tokensRes = await fetch('/api/tokens')
        const tokensJson = await tokensRes.json()
        const pt: ProjectToken[] = (tokensJson.tokens || []).map((t: any) => ({
          address: (t.address || '').toLowerCase(),
          name: t.name || t.details?.name || 'TVER Project',
      symbol: t.symbol || 'TVER',
          decimals: t.decimals ?? 18,
          details: t.details,
        }))
        setProjectTokens(pt)

        const balRes = await fetch(`/api/proxy/afin-data?address=${walletAddress}`)
        const balJson = await balRes.json()
        const items: HoldingItem[] = Array.isArray(balJson) ? balJson : []

        // Create a map of wallet holdings for quick lookup
        const holdingsMap = new Map<string, string>()
        items.forEach((it) => {
          const addr = (it.token?.address_hash || '').toLowerCase()
          holdingsMap.set(addr, it.value)
        })

        // Match projects in the order they appear in the API, only include those with balance > 0
        const matched = pt
          .map((token) => {
            const balance = holdingsMap.get(token.address)
            if (!balance) return null
            try {
              if (BigInt(balance) <= BigInt(0)) return null
            } catch {
              return null
            }
            return { token, value: balance }
          })
          .filter((v): v is { token: ProjectToken; value: string } => Boolean(v))

        setHoldings(matched)
      } catch (e) {
        console.error('Error fetching CO2E data:', e)
        setError('Failed to load project holdings')
      } finally {
        setLoading(false)
      }
    }
    run()
  }, [walletAddress])

  const formatAmount = (value: string, decimals = 18) => {
    try {
      const v = Number(value) / Math.pow(10, decimals)
      return v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 6 })
    } catch {
      return '0'
    }
  }

  if (!walletAddress) return null

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-0 shadow-lg">
      <CardHeader>
        <CardTitle>Project Holdings</CardTitle>
        <CardDescription>Showing only projects with a non-zero balance</CardDescription>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-gray-500">Loading...</div>
        ) : error ? (
          <div className="text-red-500 text-sm">{error}</div>
        ) : holdings.length === 0 ? (
          <div className="text-gray-600">No project tokens found for this wallet.</div>
        ) : (
          <div className="space-y-3">
            {holdings.map(({ token, value }) => (
              <div key={token.address} className="flex items-center justify-between p-3 rounded-md bg-gray-50">
                <div className="flex flex-col">
                  <span className="font-medium">{token.name}</span>
                  <span className="text-xs text-gray-500 font-mono">{token.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="font-semibold mr-2">
                    {formatAmount(value, token.decimals)} tCO2e
                  </div>
                  <Button asChild variant="outline" size="sm">
                    <a href={`https://exp.co2e.cc/address/${token.address}`} target="_blank" rel="noreferrer">
                      <ExternalLink className="w-4 h-4" />
                      Explorer
                    </a>
                  </Button>
                  <TransferDialog tokenAddress={token.address} tokenDecimals={token.decimals} />
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}

'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'

export default function InlineTransfer({ network, tokenAddress, tokenDecimals }: { network: 'co2e' | 'optimism'; tokenAddress: string; tokenDecimals: number }) {
  const [open, setOpen] = useState(false)
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const switchChain = async () => {
    if (!window.ethereum) return
    const co2e = { chainId: '0xAB' }
    const optimism = { chainId: '0xa' }
    try {
      await window.ethereum.request({ method: 'wallet_switchEthereumChain', params: [network === 'optimism' ? optimism : co2e] })
    } catch {}
  }

  const submit = async () => {
    if (!window.ethereum) return
    if (!/^0x[0-9a-fA-F]{40}$/.test(to)) return
    setSubmitting(true)
    try {
      await switchChain()
      const [from] = await window.ethereum.request({ method: 'eth_requestAccounts' })
      const valueBig = BigInt(Math.floor(Number(amount) * Math.pow(10, tokenDecimals)))
      const toHex = to.replace(/^0x/, '').padStart(64, '0')
      const valHex = valueBig.toString(16).padStart(64, '0')
      const data = '0xa9059cbb' + toHex + valHex
      await window.ethereum.request({
        method: 'eth_sendTransaction',
        params: [{ from, to: tokenAddress, data }],
      })
      setOpen(false); setTo(''); setAmount('')
    } catch {} finally { setSubmitting(false) }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">Transfer</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Transfer Token ({network})</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <input className="w-full border rounded px-3 py-2" placeholder="Recipient address (0x...)" value={to} onChange={(e) => setTo(e.target.value)} />
          <input className="w-full border rounded px-3 py-2" placeholder="Amount" value={amount} onChange={(e) => setAmount(e.target.value)} />
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={switchChain}>Switch Network</Button>
          <Button onClick={submit} disabled={submitting || !to || !amount}>{submitting ? 'Submitting...' : 'Send'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

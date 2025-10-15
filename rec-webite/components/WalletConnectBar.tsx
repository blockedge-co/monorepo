'use client'

import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { useWallet } from '@/contexts/WalletContext'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { LogOut, Wallet } from 'lucide-react'
import { useState, useEffect } from 'react'

function formatTokenAmount(amount: string, decimals: number): string {
  const num = parseFloat(amount) / Math.pow(10, decimals)
  return num.toFixed(4)
}

export default function WalletConnectBar() {
  const { isConnected, walletAddress, connectWallet, disconnectWallet, isLoading } = useWallet()
  const [co2eNative, setCo2eNative] = useState<string>('0')

  useEffect(() => {
    if (isConnected && walletAddress) {
      fetchBalances(walletAddress)
    }
  }, [isConnected, walletAddress])

  const fetchBalances = async (address: string) => {
    try {
      const co2eBalance = await fetch(`/api/proxy/afin-wallet-balances?address=${address}`)
    if (co2eBalance.ok) {
      const co2eData = await co2eBalance.json()
      setCo2eNative(co2eData.native || '0')
      }
    } catch (error) {
      console.error('Error fetching balances:', error)
    }
  }

  return (
    <div className="w-full border-b bg-white/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-10 flex items-center justify-end">
        {!isConnected ? (
          <Button variant="outline" size="sm" onClick={connectWallet} disabled={isLoading}>
            {isLoading ? 'Connecting...' : 'Connect MetaMask'}
          </Button>
        ) : (
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <span className="text-xs text-gray-500">CO2E: {formatTokenAmount(co2eNative, 18)}</span>
            </div>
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
          </div>
        )}
      </div>
    </div>
  )
}
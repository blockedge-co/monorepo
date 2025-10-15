'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'

interface WalletContextType {
  walletAddress: string
  isConnected: boolean
  connectWallet: () => Promise<void>
  disconnectWallet: () => void
  isLoading: boolean
}

const WalletContext = createContext<WalletContextType | undefined>(undefined)

export function WalletProvider({ children }: { children: ReactNode }) {
  const [walletAddress, setWalletAddress] = useState<string>('')
  const [isConnected, setIsConnected] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // Check for existing connection on mount and subscribe to metamask events
  useEffect(() => {
    const savedWalletAddress = localStorage.getItem('walletAddress')
    const savedIsConnected = localStorage.getItem('isConnected')
    
    if (savedWalletAddress && savedIsConnected === 'true') {
      setWalletAddress(savedWalletAddress)
      setIsConnected(true)
    }

    const handleAccountsChanged = (accounts: string[]) => {
      if (accounts && accounts.length > 0) {
        setWalletAddress(accounts[0])
        setIsConnected(true)
      } else {
        setWalletAddress('')
        setIsConnected(false)
      }
    }

    const handleChainChanged = () => {
      // optional: could trigger a refresh of balances
    }

    if (typeof window !== 'undefined' && window.ethereum) {
      try {
        window.ethereum.on('accountsChanged', handleAccountsChanged)
        window.ethereum.on('chainChanged', handleChainChanged)
      } catch {}
    }

    return () => {
      if (typeof window !== 'undefined' && window.ethereum) {
        try {
          window.ethereum.removeListener('accountsChanged', handleAccountsChanged)
          window.ethereum.removeListener('chainChanged', handleChainChanged)
        } catch {}
      }
    }
  }, [])

  // Save to localStorage when state changes
  useEffect(() => {
    if (isConnected && walletAddress) {
      localStorage.setItem('walletAddress', walletAddress)
      localStorage.setItem('isConnected', 'true')
    } else {
      localStorage.removeItem('walletAddress')
      localStorage.removeItem('isConnected')
    }
  }, [isConnected, walletAddress])

  const connectWallet = async () => {
    if (typeof window.ethereum !== 'undefined') {
      setIsLoading(true)
      try {
        const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' })
        if (accounts.length > 0) {
          setWalletAddress(accounts[0])
          setIsConnected(true)
        }
      } catch (error) {
        console.error('Error connecting wallet:', error)
        alert('Failed to connect wallet. Please try again.')
      } finally {
        setIsLoading(false)
      }
    } else {
      alert('Please install MetaMask!')
    }
  }

  const disconnectWallet = () => {
    setWalletAddress('')
    setIsConnected(false)
  }

  return (
    <WalletContext.Provider
      value={{
        walletAddress,
        isConnected,
        connectWallet,
        disconnectWallet,
        isLoading,
      }}
    >
      {children}
    </WalletContext.Provider>
  )
}

export function useWallet() {
  const context = useContext(WalletContext)
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider')
  }
  return context
}
import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // Bridge contract address and TVER token address from environment variables
const bridgeAddress = process.env.NEXT_PUBLIC_BRIDGE_LOCK_ADDRESS!
const tokenAddress = process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS!
    
    // Get token balance of bridge contract
    const response = await fetch(
      `https://exp.co2e.cc/api/v2/addresses/${bridgeAddress}/token-balances`
    )
    
    if (!response.ok) {
      throw new Error('Failed to fetch bridge balance')
    }
    
    const data = await response.json()
    
    // Find TVER token balance
    const recTokenBalance = data.find((token: any) => 
      token.token?.address_hash?.toLowerCase() === tokenAddress.toLowerCase()
    )
    
    return NextResponse.json({
      balance: recTokenBalance?.value || '0',
      token: recTokenBalance?.token || null
    })
  } catch (error) {
    console.error('Error fetching bridge balance:', error)
    return NextResponse.json(
      { error: 'Failed to fetch bridge balance' },
      { status: 500 }
    )
  }
}
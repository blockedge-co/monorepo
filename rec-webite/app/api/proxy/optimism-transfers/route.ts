import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const recOptimismAddress = process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS
    const response = await fetch(`https://optimism.blockscout.com/api/v2/addresses/${recOptimismAddress}/token-transfers`)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching Optimism transfers:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}
import { NextResponse } from 'next/server'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const address = searchParams.get('address')
    
    if (!address) {
      return NextResponse.json({ error: 'Address parameter is required' }, { status: 400 })
    }

    const response = await fetch(`https://optimism.blockscout.com/api/v2/addresses/${address}/token-balances`)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching Optimism wallet balances:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}
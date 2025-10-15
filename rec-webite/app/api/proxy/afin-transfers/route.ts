import { NextResponse } from 'next/server'

export async function GET() {
  try {
    const recTokenAddress = process.env.NEXT_PUBLIC_TVER_TOKEN_ADDRESS
    const response = await fetch(`https://exp.co2e.cc/api/v2/addresses/${recTokenAddress}/token-transfers`)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching CO2E transfers:', error)
    return NextResponse.json({ error: 'Failed to fetch data' }, { status: 500 })
  }
}
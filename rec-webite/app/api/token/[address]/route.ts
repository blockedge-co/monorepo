import { NextResponse } from 'next/server'

export async function GET(
  request: Request,
  context: { params: Promise<{ address: string }> }
) {
  try {
    const { address } = await context.params

    const detailsResponse = await fetch(`https://asset.blockedge.co/${address}.json`)
    const details = await detailsResponse.json()

    const blockscoutResponse = await fetch(`https://exp.co2e.cc/api/v2/addresses/${address}`)
    const blockscoutData = await blockscoutResponse.json()

    const tokenData = {
      address,
      details,
      totalSupply: blockscoutData.token?.total_supply || '0',
      decimals: blockscoutData.token?.decimals || 18,
      symbol: blockscoutData.token?.symbol || 'TVER',
    name: blockscoutData.token?.name || 'TVER Token',
      blockscoutData,
    }

    return NextResponse.json(tokenData)
  } catch (error) {
    console.error('Error fetching token data:', error)
    return NextResponse.json({ error: 'Failed to fetch token data' }, { status: 500 })
  }
}
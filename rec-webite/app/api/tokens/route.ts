import { NextResponse } from 'next/server'

export async function GET() {
    try {
        const response = await fetch(process.env.NEXT_PUBLIC_TVER_PROJECTS_JSON_URL!)
        const data = await response.json()

        // Extract token addresses from the tvertoken array
        let tokens = []

        if (data && data.tokens && Array.isArray(data.tokens)) {
            tokens = data.tokens
        } else {
            console.error('Invalid data structure:', data)
            return NextResponse.json({
                error: 'Invalid token data format',
                debug: data
            }, { status: 500 })
        }

        // Get token details and supply for each token
        const tokenDetails = await Promise.all(
            tokens.map(async (tokenAddress: string) => {
                try {
                    // Get token details
                    const detailsResponse = await fetch(`https://asset.blockedge.co/${tokenAddress}.json`)
                    const details = await detailsResponse.json()

                    // Get token supply from blockchain
                    const blockscoutResponse = await fetch(`https://exp.co2e.cc/api/v2/addresses/${tokenAddress}`)
                    const blockscoutData = await blockscoutResponse.json()

                    return {
                        address: tokenAddress,
                        details,
                        totalSupply: blockscoutData.token?.total_supply || '0',
                        decimals: blockscoutData.token?.decimals || 18,
                        symbol: blockscoutData.token?.symbol || 'TVER',
                        name: blockscoutData.token?.name || 'TVER Token'
                    }
                } catch (error) {
                    console.error(`Error fetching data for token ${tokenAddress}:`, error)
                    return {
                        address: tokenAddress,
                        details: null,
                        totalSupply: '0',
                        decimals: 18,
                        symbol: 'TVER',
                        name: 'TVER Token'
                    }
                }
            })
        )

        // Calculate total supply across all tokens
        let totalSupplySum = 0

        tokenDetails.forEach(token => {
            try {
                const supply = BigInt(token.totalSupply)
                const decimals = token.decimals
                // Convert to standard units (divide by 10^decimals)
                const normalizedSupply = Number(supply) / Math.pow(10, decimals)
                totalSupplySum += normalizedSupply

                // Debug log for each token
                console.log(`Token ${token.address}: ${token.totalSupply} (${decimals} decimals) = ${normalizedSupply}`)
            } catch (error) {
                console.error(`Error calculating supply for token ${token.address}:`, error)
            }
        })

        console.log(`Total Supply Sum: ${totalSupplySum}`)

        return NextResponse.json({
            tokens: tokenDetails,
            totalCount: tokenDetails.length,
            totalSupplySum: totalSupplySum.toFixed(2)
        })
    } catch (error) {
        console.error('Error fetching tokens:', error)
        return NextResponse.json({ error: 'Failed to fetch tokens' }, { status: 500 })
    }
}
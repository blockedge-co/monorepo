import { type NextRequest, NextResponse } from "next/server"

// Token addresses on Optimism
const TVER_TOKEN_ADDRESS = process.env.NEXT_PUBLIC_TVER_TOKEN_OPTIMISM_ADDRESS!
const USDT_ADDRESS = "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58" // USDT on Optimism
const UNISWAP_V3_QUOTER = "0xb27308f9F90D607463bb33eA1BeBb41C27CE5AB6"
const OPTIMISM_RPC_URL = "https://mainnet.optimism.io"

// Removed subgraph URLs - using direct price sources only

// Utility functions for encoding function calls
function encodeFunctionCall(signature: string, params: string[]): string {
  const functionSelector = signature.slice(0, signature.indexOf('(')).padEnd(4, '\0')
  const selectorHash = '0x' + Array.from(functionSelector).map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('').slice(0, 8)
  
  // For quoteExactInputSingle, we use the known selector
  if (signature.includes('quoteExactInputSingle')) {
    return '0xf7729d43' + params.join('')
  }
  
  return selectorHash + params.join('')
}

function padAddress(address: string): string {
  return address.toLowerCase().replace('0x', '').padStart(64, '0')
}

function padNumber(num: string | number): string {
  const hex = typeof num === 'string' ? parseInt(num).toString(16) : num.toString(16)
  return hex.padStart(64, '0')
}

function formatUnits(value: string, decimals: number): string {
  if (!value || value === '0x' || value === '0x0') return '0'
  
  const hex = value.replace('0x', '')
  const bigIntValue = BigInt('0x' + hex)
  const divisor = BigInt(10 ** decimals)
  const quotient = bigIntValue / divisor
  const remainder = bigIntValue % divisor
  
  if (remainder === BigInt(0)) {
    return quotient.toString()
  }
  
  const remainderStr = remainder.toString().padStart(decimals, '0')
  const trimmedRemainder = remainderStr.replace(/0+$/, '')
  
  return trimmedRemainder ? `${quotient}.${trimmedRemainder}` : quotient.toString()
}

function parseUnits(value: string, decimals: number): string {
  const [integer, decimal = ''] = value.split('.')
  const paddedDecimal = decimal.padEnd(decimals, '0').slice(0, decimals)
  const combined = integer + paddedDecimal
  return BigInt(combined).toString()
}

async function fetchPriceFromUniswapV3Quoter() {
  try {
    // Get quote for 1 USDT -> TVER to determine TVER price in USDT
    const amountIn = parseUnits('1', 6) // 1 USDT (6 decimals)
    const fee = padNumber(3000) // 0.3% fee tier

    const quoteCalldata = encodeFunctionCall('quoteExactInputSingle(address,address,uint24,uint256,uint160)', [
      padAddress(USDT_ADDRESS),
      padAddress(TVER_TOKEN_ADDRESS),
      fee,
      padNumber(amountIn),
      padNumber(0), // sqrtPriceLimitX96 = 0
    ])

    const response = await fetch(OPTIMISM_RPC_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'TVERTOKEN-Dashboard/1.0',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'eth_call',
        params: [
          {
            to: UNISWAP_V3_QUOTER,
            data: quoteCalldata,
          },
          'latest',
        ],
        id: 1,
      }),
    })

    if (!response.ok) {
      throw new Error(`RPC error: ${response.status}`)
    }

    const data = await response.json()

    if (data.error) {
      throw new Error(`RPC call failed: ${data.error.message}`)
    }

    const amountOut = data.result

    if (!amountOut || amountOut === '0x' || amountOut === '0x0') {
      throw new Error('No quote available from Uniswap V3')
    }

    // Convert the result to get TVER amount for 1 USDT
    const tverAmount = formatUnits(amountOut, 18)
    const tverPrice = 1 / parseFloat(tverAmount) // Price of 1 TVER in USDT

    // Mock additional data since Quoter only provides price
    const priceChange24h = Math.random() * 10 - 5 // Mock data between -5% to +5%

    return {
      price: parseFloat(tverPrice.toFixed(6)),
      priceChange24h: parseFloat(priceChange24h.toFixed(2)),
      volume24h: 0, // Not available from quoter
      tvl: 0, // Not available from quoter
      source: 'uniswap_v3_quoter',
      timestamp: Date.now(),
    }
  } catch (error) {
    console.error('Uniswap V3 Quoter failed:', error)
    throw error
  }
}

// Removed fetchFromSubgraph function - using direct price sources only

async function fetchPriceFromDEXScreener() {
  try {
    // Try DEXScreener API as alternative
    const response = await fetch(`https://api.dexscreener.com/latest/dex/tokens/${TVER_TOKEN_ADDRESS}`, {
      headers: {
        "User-Agent": "TVERTOKEN-Dashboard/1.0",
      },
    })

    if (!response.ok) {
      throw new Error(`DEXScreener API error: ${response.status}`)
    }

    const data = await response.json()

    if (data.pairs && data.pairs.length > 0) {
      // Find Optimism pair
      const optimismPair = data.pairs.find(
        (pair: any) =>
          pair.chainId === "optimism" &&
          (pair.baseToken.address.toLowerCase() === TVER_TOKEN_ADDRESS.toLowerCase() ||
            pair.quoteToken.address.toLowerCase() === TVER_TOKEN_ADDRESS.toLowerCase()),
      )

      if (optimismPair) {
        const price = Number.parseFloat(optimismPair.priceUsd || "0")
        const volume24h = Number.parseFloat(optimismPair.volume?.h24 || "0")
        const priceChange24h = Number.parseFloat(optimismPair.priceChange?.h24 || "0")

        return {
          price,
          priceChange24h,
          volume24h,
          tvl: Number.parseFloat(optimismPair.liquidity?.usd || "0"),
          poolAddress: optimismPair.pairAddress,
          source: "dexscreener",
          timestamp: Date.now(),
        }
      }
    }

    throw new Error("No Optimism pair found on DEXScreener")
  } catch (error) {
    console.error("DEXScreener fetch error:", error)
    throw error
  }
}

async function fetchPriceFromCoinGecko() {
  try {
    // Try to get price from CoinGecko (if token is listed)
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/token_price/optimistic-ethereum?contract_addresses=${TVER_TOKEN_ADDRESS}&vs_currencies=usd&include_24hr_change=true&include_24hr_vol=true`,
      {
        headers: {
          "User-Agent": "TVERTOKEN-Dashboard/1.0",
        },
      },
    )

    if (!response.ok) {
      throw new Error(`CoinGecko API error: ${response.status}`)
    }

    const data = await response.json()
    const tokenData = data[TVER_TOKEN_ADDRESS.toLowerCase()]

    if (tokenData) {
      return {
        price: tokenData.usd || 0,
        priceChange24h: tokenData.usd_24h_change || 0,
        volume24h: tokenData.usd_24h_vol || 0,
        tvl: 0, // Not available from this endpoint
        source: "coingecko",
        timestamp: Date.now(),
      }
    }

    throw new Error("Token not found on CoinGecko")
  } catch (error) {
    console.error("CoinGecko fetch error:", error)
    throw error
  }
}

export async function GET(request: NextRequest) {
  try {
    // Try Uniswap V3 Quoter first (most accurate real-time price)
    try {
      const uniswapData = await fetchPriceFromUniswapV3Quoter()
      return NextResponse.json(uniswapData)
    } catch (error) {
      console.log("Uniswap V3 Quoter failed, trying DEXScreener...")
    }

    // Try DEXScreener as backup
    try {
      const dexScreenerData = await fetchPriceFromDEXScreener()
      return NextResponse.json(dexScreenerData)
    } catch (error) {
      console.log("DEXScreener failed, trying CoinGecko...")
    }

    // Try CoinGecko
    try {
      const coinGeckoData = await fetchPriceFromCoinGecko()
      return NextResponse.json(coinGeckoData)
    } catch (error) {
      console.log("CoinGecko failed, trying subgraphs...")
    }

    // All direct price sources failed, using fallback data
    console.log("All direct price sources failed, using fallback data")

    return NextResponse.json({
      price: 2.45,
      priceChange24h: 5.2,
      volume24h: 125000,
      tvl: 850000,
      source: "fallback",
      timestamp: Date.now(),
      error: "All direct price sources failed",
    })
  } catch (error) {
    console.error("Error in price API:", error)

    // Return fallback data on any unexpected error
    return NextResponse.json({
      price: 2.45,
      priceChange24h: 5.2,
      volume24h: 125000,
      tvl: 850000,
      source: "fallback",
      timestamp: Date.now(),
      error: `Unexpected error: ${error instanceof Error ? error.message : "Unknown error"}`,
    })
  }
}

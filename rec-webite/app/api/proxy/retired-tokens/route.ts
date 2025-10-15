import { NextResponse } from 'next/server'

export async function GET() {
  try {
    // เรียก RPC โดยตรงเพื่ออ่าน totalSupply จาก contract
    const rpcResponse = await fetch('https://rpc.co2e.cc', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'eth_call',
        params: [
          {
            to: process.env.NEXT_PUBLIC_RETIREMENT_CERT_NFT_ADDRESS!,
            data: '0x18160ddd' // totalSupply() function selector
          },
          'latest'
        ],
        id: 1
      })
    })

    if (!rpcResponse.ok) {
      throw new Error('RPC call failed')
    }

    const rpcData = await rpcResponse.json()
    
    if (rpcData.error) {
      throw new Error(rpcData.error.message)
    }

    if (rpcData.result) {
      // แปลง hex เป็น decimal (เก็บค่า Wei ดิบไว้)
      const totalSupplyWei = BigInt(rpcData.result)
      
      return NextResponse.json({
        totalSupply: totalSupplyWei.toString(),
        contractAddress: process.env.NEXT_PUBLIC_RETIREMENT_CERT_NFT_ADDRESS!,
        timestamp: new Date().toISOString()
      })
    }

    return NextResponse.json({ totalSupply: '0' })
    
  } catch (error) {
    console.error('Error fetching retired tokens:', error)
    return NextResponse.json(
      { error: 'Failed to fetch retired tokens data' },
      { status: 500 }
    )
  }
}
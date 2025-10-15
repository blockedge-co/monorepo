'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Award, ExternalLink } from "lucide-react"

export default function TVERRetirementStats() {
  const [totalRetired, setTotalRetired] = useState<BigInt | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const fetchRetiredTokens = async () => {
      try {
        setIsLoading(true)
        
        // Debug: ตรวจสอบ environment variable
        const contractAddress = process.env.NEXT_PUBLIC_TVER_RETIRED_TOKEN_ADDRESS
        console.log('TVER Retired Token Address:', contractAddress)
        
        if (!contractAddress) {
          console.error('TVER Retired Token address not found in environment variables')
          setTotalRetired(BigInt(0))
          return
        }
        
        // อ่าน totalSupply จาก TVER Retired Token ERC20 contract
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
                to: contractAddress,
                data: '0x18160ddd' // totalSupply() function selector
              },
              'latest'
            ],
            id: 1
          })
        })
        
        if (rpcResponse.ok) {
          const rpcData = await rpcResponse.json()
          if (rpcData.result) {
            // แปลง hex เป็น decimal
            const totalSupplyWei = BigInt(rpcData.result)
            setTotalRetired(totalSupplyWei)
          }
        }
      } catch (error) {
        console.error('Error fetching retired tokens:', error)
        setTotalRetired(BigInt(0))
      } finally {
        setIsLoading(false)
      }
    }

    fetchRetiredTokens()
  }, [])

  const formatNumber = (value: BigInt) => {
    const num = Number(value)
    // TVER Retired Token มี 18 decimals เหมือน TVER Token
    // แสดงเป็น TCO2e units
    const tverValue = num / Math.pow(10, 18);
    
    if (tverValue >= 1000000) {
      return {
         value: new Intl.NumberFormat('en-US', {
           minimumFractionDigits: 4,
           maximumFractionDigits: 4,
         }).format(tverValue / 1000000),
         unit: 'M tCO2e'
       };
    } else if (tverValue >= 1000) {
      return {
         value: new Intl.NumberFormat('en-US', {
           minimumFractionDigits: 4,
           maximumFractionDigits: 4,
         }).format(tverValue / 1000),
         unit: 'K tCO2e'
       };
    } else {
      return {
         value: new Intl.NumberFormat('en-US', {
           minimumFractionDigits: 4,
           maximumFractionDigits: 4,
         }).format(tverValue),
         unit: 'tCO2e'
       };
    }
  }

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-2 border-purple-200 shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-purple-700">TVER Retirement</CardTitle>
        <CardDescription>
          Thailand Voluntary Emission Reduction certificates that have been retired
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4">
          <div className="text-center p-4 bg-purple-50/80 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <Award className="h-5 w-5 text-purple-600 mr-1" />
              <span className="text-sm font-medium text-purple-700">Total Retired</span>
            </div>
            <div className="text-2xl font-bold text-gray-900">
              {isLoading ? (
                <div className="animate-pulse bg-gray-200 h-8 w-24 rounded mx-auto"></div>
              ) : (
                (() => {
                  if (totalRetired) {
                    const formatted = formatNumber(totalRetired);
                    return `${formatted.value} ${formatted.unit}`;
                  }
                  return '0.0000 tCO2e';
                })()
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {(() => {
                if (totalRetired) {
                  const formatted = formatNumber(totalRetired);
                  return 'Total TVER tokens retired';
                }
                return 'Total TVER tokens retired';
              })()
              }
            </p>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-purple-50/80 rounded-lg">
          <p className="text-xs text-purple-700 text-center mb-3">
            Track total TVER tokens that have been permanently retired
          </p>
          <div className="flex justify-center">
            <Button 
              variant="outline" 
              size="sm" 
              className="text-purple-700 border-purple-300 hover:bg-purple-100"
              onClick={() => window.open('https://cert.tvertoken.xyz/', '_blank')}
            >
              <Award className="h-4 w-4 mr-2" />
              View NFT Certificates
              <ExternalLink className="h-3 w-3 ml-2" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
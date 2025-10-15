'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Leaf, BarChart3 } from "lucide-react"

interface ApiResponse {
  tokens: any[]
  totalCount: number
  totalSupplySum: string
}

interface TokenizedProjectsStatsProps {
  onViewDetails?: () => void
}

export default function TokenizedProjectsStats({ onViewDetails }: TokenizedProjectsStatsProps) {
  const [projectsData, setProjectsData] = useState<ApiResponse | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/tokens')
      .then(res => res.json())
      .then((data: ApiResponse) => {
        setProjectsData(data)
        setLoading(false)
      })
      .catch(err => {
        console.error('Error fetching projects data:', err)
        setLoading(false)
      })
  }, [])

  return (
    <Card className="bg-white/80 backdrop-blur-sm border-2 border-green-200 shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl font-bold text-green-700">Total TVER Tokenized</CardTitle>
          <CardDescription>
            Individual TVER tokens from {projectsData?.totalCount || '17'} carbon reduction projects before pooling
          </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 gap-4">
          <div className="text-center p-4 bg-green-50/80 rounded-lg">
            <div className="flex items-center justify-center mb-2">
              <BarChart3 className="h-5 w-5 text-green-600 mr-1" />
              <span className="text-sm font-medium text-green-700">Total tCO2e Supply</span>
            </div>
            <div className="text-3xl font-bold text-gray-900">
              {loading ? (
                <div className="animate-pulse bg-gray-200 h-10 w-32 rounded mx-auto"></div>
              ) : (
                `${Number(projectsData?.totalSupplySum || 0).toLocaleString()}`
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">Individual project tokens</p>
          </div>

          <div className="text-center p-3 bg-green-50/80 rounded-lg">
            <div className="flex items-center justify-center mb-1">
              <Leaf className="h-4 w-4 text-green-600 mr-1" />
              <span className="text-xs font-medium text-green-700">Total Projects</span>
            </div>
            <div className="text-lg font-bold text-gray-900">
              {loading ? (
                <div className="animate-pulse bg-gray-200 h-6 w-12 rounded mx-auto"></div>
              ) : (
                projectsData?.totalCount.toLocaleString() || '0'
              )}
            </div>
            <p className="text-xs text-gray-500 mt-1">Renewable energy projects</p>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-green-50/80 rounded-lg">
          <p className="text-xs text-green-700 text-center mb-3">
            These individual project tokens can be deposited into the pool to receive unified TVERTOKEN
          </p>
          {onViewDetails && (
            <div className="text-center">
              <button
                onClick={onViewDetails}
                className="text-sm text-green-600 hover:text-green-800 font-medium underline hover:no-underline transition-colors"
              >
                View Details →
              </button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
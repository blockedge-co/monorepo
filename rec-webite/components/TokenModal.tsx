'use client'

import { useEffect, useState } from 'react'

interface TokenDetails {
  projectName?: string
  vintageYear?: string
  methodology?: string
  country?: string
  projectType?: string
  verifier?: string
  totalCredits?: number
  [key: string]: any
}

interface TokenData {
  address: string
  details: TokenDetails | null
  totalSupply: string
  decimals: number
  symbol: string
  name: string
  blockscoutData?: any
}

interface TokenModalProps {
  address: string | null
  isOpen: boolean
  onClose: () => void
}

export default function TokenModal({ address, isOpen, onClose }: TokenModalProps) {
  const [tokenData, setTokenData] = useState<TokenData | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (address && isOpen) {
      setLoading(true)
      fetch(`/api/token/${address}`)
        .then(res => res.json())
        .then(data => {
          setTokenData(data)
          setLoading(false)
        })
        .catch(err => {
          console.error('Error fetching token details:', err)
          setLoading(false)
        })
    }
  }, [address, isOpen])

  if (!isOpen) return null

  const formatSupply = (supply: string, decimals: number) => {
    const num = BigInt(supply)
    const divisor = BigInt(10 ** decimals)
    const result = Number(num) / Number(divisor)
    return result.toLocaleString()
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Token Details</h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 text-2xl"
            >
              ×
            </button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : tokenData ? (
            <div className="space-y-6">
              {/* Project Image */}
              {tokenData.details?.image && (
                <div className="mb-6 bg-gray-100 rounded-lg">
                  <img 
                    src={tokenData.details.image} 
                    alt={tokenData.details.name}
                    className="w-full h-64 object-contain rounded-lg"
                  />
                </div>
              )}

              {/* Basic Info */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-3">Project Information</h3>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm text-gray-600">Project Name</p>
                    <p className="font-medium">{tokenData.details?.name || tokenData.name}</p>
                  </div>
                  {tokenData.details?.description && (
                    <div>
                      <p className="text-sm text-gray-600">Description</p>
                      <p className="font-medium text-sm leading-relaxed">{tokenData.details.description}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tokenData.details?.attributes?.map((attr: any, index: number) => (
                      <div key={index}>
                        <p className="text-sm text-gray-600">{attr.trait_type}</p>
                        {attr.trait_type === 'Project URL' ? (
                          <a 
                            href={attr.value} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="font-medium text-blue-600 hover:text-blue-800 underline break-all"
                          >
                            {attr.value}
                          </a>
                        ) : (
                          <p className="font-medium">{attr.value}</p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Token Info */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-lg mb-3">Token Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Contract Address</p>
                    <p className="font-mono text-sm break-all">{tokenData.address}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Symbol</p>
                    <p className="font-medium">{tokenData.symbol}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Total Supply</p>
                    <p className="font-medium text-lg text-blue-600">
                      {formatSupply(tokenData.totalSupply, tokenData.decimals)} {tokenData.symbol}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Decimals</p>
                    <p className="font-medium">{tokenData.decimals}</p>
                  </div>
                </div>
              </div>

              {/* External Links */}
              {tokenData.details?.url && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold text-lg mb-3">External Links</h3>
                  <div className="space-y-2">
                    <a
                      href={tokenData.details.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors text-sm"
                    >
View Project Details
                    </a>
                    {tokenData.details.attributes?.find((attr: any) => attr.trait_type === 'Project URL')?.value && (
                      <a
                        href={tokenData.details.attributes.find((attr: any) => attr.trait_type === 'Project URL').value}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm ml-2"
                      >
Verify TVER
                      </a>
                    )}
                  </div>
                </div>
              )}

              {/* Blockchain Link */}
              <div className="flex justify-center">
                <a
                  href={`https://exp.co2e.cc/address/${tokenData.address}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                >
View on Blockchain Explorer
                </a>
              </div>

              {/* Close Button at Bottom */}
              <div className="flex justify-center pt-4 border-t border-gray-200">
                <button
                  onClick={onClose}
                  className="bg-gray-500 text-white px-8 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                >
Close
                </button>
              </div>
            </div>
          ) : (
            <p className="text-center text-gray-500 py-8">Unable to load data</p>
          )}
        </div>
      </div>
    </div>
  )
}
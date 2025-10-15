'use client'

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

interface TokenCardProps {
  address: string
  details: TokenDetails | null
  totalSupply: string
  decimals: number
  symbol: string
  name: string
  onClick: () => void
}

export default function TokenCard({ 
  address, 
  details, 
  totalSupply, 
  decimals, 
  symbol, 
  name,
  onClick 
}: TokenCardProps) {
  const formatSupply = (supply: string, decimals: number) => {
    const num = BigInt(supply)
    const divisor = BigInt(10 ** decimals)
    const result = Number(num) / Number(divisor)
    return result.toLocaleString()
  }

  return (
    <div 
      className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow cursor-pointer border border-gray-200"
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-lg font-semibold text-gray-800 truncate">
          {details?.name || name}
        </h3>
        <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded-full">
          {details?.attributes?.find((attr: any) => attr.trait_type === 'Project ID')?.value || 'N/A'}
        </span>
      </div>
      
      <div className="space-y-2 mb-4">
        {details?.attributes?.find((attr: any) => attr.trait_type === 'Project location')?.value && (
          <p className="text-sm text-gray-600">
            <span className="font-medium">Location:</span> {details.attributes.find((attr: any) => attr.trait_type === 'Project location').value}
          </p>
        )}
        {details?.attributes?.find((attr: any) => attr.trait_type === 'Credit category')?.value && (
          <p className="text-sm text-gray-600">
            <span className="font-medium">Type:</span> {details.attributes.find((attr: any) => attr.trait_type === 'Credit category').value}
          </p>
        )}
        {details?.attributes?.find((attr: any) => attr.trait_type === 'Carbon standard')?.value && (
          <p className="text-sm text-gray-600">
            <span className="font-medium">Standard:</span> {details.attributes.find((attr: any) => attr.trait_type === 'Carbon standard').value}
          </p>
        )}
      </div>
      
      <div className="border-t pt-4">
        <div className="flex justify-between items-center">
          <div>
            <p className="text-sm text-gray-500">Total Supply</p>
            <p className="text-lg font-bold text-blue-600">
              {formatSupply(totalSupply, decimals)} tCO2e
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400 truncate w-24">
              {address.slice(0, 6)}...{address.slice(-4)}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
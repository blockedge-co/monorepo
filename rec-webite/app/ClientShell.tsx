'use client'

import type { PropsWithChildren } from 'react'
import WalletConnectBar from '@/components/WalletConnectBar'

export default function ClientShell({ children }: PropsWithChildren) {
  return (
    <>
      <div className="sticky top-0 z-[60]">
        <div className="bg-transparent">
          <WalletConnectBar />
        </div>
      </div>
      {children}
    </>
  )
}

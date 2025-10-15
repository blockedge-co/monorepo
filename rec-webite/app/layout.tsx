import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { WalletProvider } from "@/contexts/WalletContext"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "TVERTOKEN by BlockEdge - Thailand Voluntary Emission Reduction Certificate",
  description:
    "Thailand Voluntary Emission Reduction Certificate Token on Blockchain to achieve Net Zero Carbon goals and enable cross-border carbon credit trading",
  generator: 'v0.dev',
  icons: [
    { rel: 'icon', url: '/favicon.svg', type: 'image/svg+xml' },
    { rel: 'apple-touch-icon', url: '/favicon.svg' }
  ]
}

import ClientShell from './ClientShell'

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <WalletProvider>
          {children}
        </WalletProvider>
      </body>
    </html>
  )
}

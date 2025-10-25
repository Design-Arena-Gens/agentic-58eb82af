import './globals.css'
import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'AI-Powered POS & Business Intelligence',
  description: 'Smart POS system for restaurants and retail',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

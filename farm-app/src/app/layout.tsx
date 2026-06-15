import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: '온실 작업 관리',
  description: '농장 동아리 인력관리 앱',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" className="h-full">
      <body className="h-full">{children}</body>
    </html>
  )
}

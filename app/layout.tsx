import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'QuizMaster',
  description: 'Interactive topic-based quiz application for learning and knowledge testing',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  )
}

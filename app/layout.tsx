import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import { ErrorBoundary } from '@/components/ErrorBoundary'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'Simple Trello Todo Viewer',
  description: 'A mobile-first viewer for your Trello tasks',
  viewport: 'width=device-width, initial-scale=1',
  openGraph: {
    title: 'Simple Trello Todo Viewer',
    description: 'A mobile-first viewer for your Trello tasks',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}): JSX.Element {
  return (
    <html lang="en">
      <body className={inter.className}>
        <ErrorBoundary>
          <div className="min-h-screen bg-background">
            <main className="container mx-auto px-4 py-8 max-w-4xl">
              {children}
            </main>
          </div>
        </ErrorBoundary>
      </body>
    </html>
  )
}
import type { Metadata } from 'next'
import { Fraunces, Mulish } from 'next/font/google'
import './globals.css'

const fraunces = Fraunces({ subsets: ["latin"], variable: '--font-fraunces' });
const mulish = Mulish({ subsets: ["latin"], variable: '--font-mulish' });

export const metadata: Metadata = {
  title: 'AI Learning Assistant',
  description: 'Master any topic with AI-powered learning - process YouTube videos and PDFs, generate flashcards, quizzes, and engage with RAG-based chat.',
  generator: 'v0.app',
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: '/apple-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${mulish.variable}`}>
      <body className="font-mulish antialiased">
        {children}
      </body>
    </html>
  )
}

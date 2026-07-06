// src/app/layout.js

import './globals.css'
import { Inter, Instrument_Serif } from 'next/font/google'
import ConditionalNavbar from '@/components/ConditionalNavbar'

/* ─── Fonts ─────────────────────────────────────────────────────────────────── */
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
})

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['normal', 'italic'],
  variable: '--font-serif',
  display: 'swap',
})

/* ─── Metadata ──────────────────────────────────────────────────────────────── */
export const metadata = {
  title: 'Universal AI Chat',
  description: 'Bring your own API and chat with any AI model',
  keywords: 'AI, chatbot, OpenAI, Claude, Groq, universal chat',
  authors: [{ name: 'Universal AI Chat' }],
  viewport: 'width=device-width, initial-scale=1',
}

/* ─── Root Layout ───────────────────────────────────────────────────────────── */
export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`dark ${inter.variable} ${instrumentSerif.variable}`}>
      <body style={{ fontFamily: 'var(--font-inter), system-ui, -apple-system, sans-serif' }}>
        <ConditionalNavbar />
        <main>{children}</main>
      </body>
    </html>
  )
}
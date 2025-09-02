import { Inter } from 'next/font/google'
import './globals.css'
import { AuthProvider } from '../lib/AuthContext.js'
import { Toaster } from 'sonner'

const inter = Inter({ subsets: ['latin'] })

export const metadata = {
  title: '@ibardamom - Alimentación Complementaria y BLW',
  description: 'Experta en alimentación complementaria y BLW. Recetas, asesorías y recursos para acompañar a las familias en la alimentación de sus bebés.',
  keywords: 'alimentación complementaria, BLW, baby led weaning, recetas bebés, nutrición infantil, Panamá',
  authors: [{ name: '@ibardamom' }],
  creator: '@ibardamom',
  publisher: '@ibardamom',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL(process.env.NEXT_PUBLIC_BASE_URL || 'https://localhost:3000'),
  openGraph: {
    title: '@ibardamom - Alimentación Complementaria y BLW',
    description: 'Experta en alimentación complementaria y BLW. Recetas, asesorías y recursos para acompañar a las familias.',
    url: '/',
    siteName: '@ibardamom',
    images: [
      {
        url: '/og-image.jpg',
        width: 1200,
        height: 630,
        alt: '@ibardamom - Alimentación Complementaria',
      },
    ],
    locale: 'es_PA',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '@ibardamom - Alimentación Complementaria y BLW',
    description: 'Experta en alimentación complementaria y BLW. Recetas, asesorías y recursos.',
    creator: '@ibardamom',
    images: ['/og-image.jpg'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: process.env.GOOGLE_VERIFICATION_ID,
  },
}

export const viewport = {
  themeColor: '#647863',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <head>
        <link rel="stylesheet" href="/css/blog-post.css" />
      </head>
      <body className={inter.className}>
        <AuthProvider>
          {children}
          <Toaster 
            position="bottom-right"
            toastOptions={{
              duration: 3500,
              style: {
                background: '#647863',
                color: 'white',
                fontFamily: 'Nunito, sans-serif'
              }
            }}
          />
        </AuthProvider>
      </body>
    </html>
  )
}
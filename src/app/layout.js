import { Archivo, Red_Hat_Mono } from 'next/font/google'
import './globals.css'

const archivo = Archivo({ subsets: ['latin'], axes: ['wdth'], variable: '--font-ui' })
const redHatMono = Red_Hat_Mono({ subsets: ['latin'], variable: '--font-code' })

export const metadata = {
  metadataBase: new URL('https://jsontotable.joboufra.es'),
  title: 'JSON to Table | Jose Boullosa',
  description: 'Convierte un JSON en una tabla que puedes ordenar, filtrar y exportar a CSV o Excel.',
  alternates: { canonical: '/' },
  openGraph: { title: 'JSON to Table', url: '/', locale: 'es_ES', type: 'website' },
}

export const viewport = { themeColor: '#12305c' }

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${archivo.variable} ${redHatMono.variable}`}>
      <body>{children}</body>
    </html>
  )
}

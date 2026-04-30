import './globals.css'

export const metadata = {
  title: 'StreamVault - Cuentas Premium al Mejor Precio',
  description: 'Netflix, Crunchyroll, HBO Max, Disney+ al mejor precio del mercado. Entrega inmediata.',
}

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}

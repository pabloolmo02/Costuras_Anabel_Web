
import type {Metadata} from 'next';
import './globals.css';
import {AuthProvider} from '@/context/AuthContext';
import {CartProvider} from '@/context/CartContext';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {Toaster} from '@/components/ui/toaster';
import CookieBanner from '@/components/CookieBanner';

export const metadata: Metadata = {
  title: "Costuras Anabel | Costura y Patrones",
  description: 'Patrones de costura hechos a mano y academia profesional por Anabel.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Pacifico&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased min-h-screen bg-background text-foreground">
        <AuthProvider>
          <CartProvider>
            <Navbar />
            <main className="flex flex-col flex-1">{children}</main>
            <Footer />
            <Toaster />
            <CookieBanner />
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}

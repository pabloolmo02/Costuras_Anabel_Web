import Link from 'next/link';
import Image from 'next/image';
import { Instagram, Youtube, HelpCircle, Crown } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-white border-t border-primary/10 pt-16 pb-8 mt-auto">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12 md:gap-8 mb-12">
          
          {/* Logo and About */}
          <div className="col-span-1 md:col-span-1 flex flex-col items-center md:items-start text-center md:text-left">
            <Link href="/" className="mb-8 inline-block w-full max-w-[200px] sm:max-w-[280px]">
              <div className="relative w-full h-[120px] sm:h-[160px]">
                <Image 
                  src="/images/logo.png" 
                  alt="Logo Costuras Anabel" 
                  fill
                  className="object-contain object-center md:object-left"
                />
              </div>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
              Tu rincón de costura creativa. Patrones diseñados con cariño para que disfrutes de cada puntada, a tu ritmo y sin complicaciones.
            </p>
          </div>

          {/* Enlaces */}
          <div className="col-span-1 flex flex-col items-center md:items-start w-full">
            <h3 className="font-headline text-xl text-primary mb-6 text-center md:text-left">Enlaces Rápidos</h3>
            <ul className="space-y-3 text-sm text-muted-foreground text-center md:text-left w-full">
              <li><Link href="/patrones" className="hover:text-accent transition-colors">Catálogo de Patrones</Link></li>
              <li><Link href="/club" className="hover:text-accent transition-colors flex items-center justify-center md:justify-start"><Crown className="w-3.5 h-3.5 mr-1.5" /> El Club de Costura</Link></li>
              <li><Link href="/legal/terminos" className="hover:text-accent transition-colors">Términos y Condiciones</Link></li>
              <li><Link href="/legal/privacidad" className="hover:text-accent transition-colors">Política de Privacidad</Link></li>
              <li><Link href="/legal/cookies" className="hover:text-accent transition-colors">Política de Cookies</Link></li>
              <li><Link href="/legal/aviso-legal" className="hover:text-accent transition-colors">Aviso Legal</Link></li>
            </ul>
          </div>

          {/* Social */}
          <div className="col-span-1 flex flex-col items-center md:items-start">
            <h3 className="font-headline text-xl text-primary mb-6">Sígueme</h3>
            <div className="flex gap-4">
              <a href="https://www.instagram.com/costuras_anabel_diy/" target="_blank" rel="noopener noreferrer" className="bg-primary/5 hover:bg-primary/10 p-3 rounded-full text-primary transition-all hover:scale-110 active:scale-95">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://www.youtube.com/channel/UCKuIl9AeoGXB3dhaYiQWLlQ" target="_blank" rel="noopener noreferrer" className="bg-primary/5 hover:bg-primary/10 p-3 rounded-full text-primary transition-all hover:scale-110 active:scale-95">
                <Youtube className="w-5 h-5" />
              </a>
            </div>
            <p className="text-xs text-muted-foreground mt-6 text-center md:text-left">
              ¿Tienes dudas? Escríbenos por Instagram o al correo de soporte.
            </p>
          </div>

        </div>

        {/* Copyright */}
        <div className="border-t border-primary/5 pt-8 text-center flex flex-col items-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Costuras Anabel. Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}

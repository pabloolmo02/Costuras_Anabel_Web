'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function CookieBanner() {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem('costuras_cookie_consent');
    if (!consent) {
      setShowBanner(true);
    }
  }, []);

  const acceptCookies = () => {
    localStorage.setItem('costuras_cookie_consent', 'accepted');
    setShowBanner(false);
  };

  const rejectCookies = () => {
    localStorage.setItem('costuras_cookie_consent', 'rejected');
    setShowBanner(false);
  };

  if (!showBanner) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 md:p-6 bg-white border-t shadow-[0_-10px_40px_rgba(0,0,0,0.08)] animate-in slide-in-from-bottom-10">
      <div className="container mx-auto max-w-6xl flex flex-col md:flex-row items-center justify-between gap-4 md:gap-8">
        <div className="flex-1 text-sm text-muted-foreground text-center md:text-left">
          <p>
            Usamos cookies técnicas estrictamente necesarias para el correcto funcionamiento de la web y el proceso de pago seguro (Stripe). También podríamos usar otras cookies para analizar el tráfico. Puedes aceptar o rechazar estas últimas. Consulta nuestra{' '}
            <Link href="/legal/cookies" className="text-primary font-bold underline hover:text-accent">
              Política de Cookies
            </Link>{' '}
            para más información.
          </p>
        </div>
        <div className="flex flex-row gap-3 w-full md:w-auto justify-center">
          <Button 
            variant="outline" 
            onClick={rejectCookies}
            className="rounded-2xl border-primary/20 hover:bg-primary/5 flex-1 md:flex-none"
          >
            Rechazar
          </Button>
          <Button 
            onClick={acceptCookies}
            className="rounded-2xl flex-1 md:flex-none"
          >
            Aceptar Cookies
          </Button>
        </div>
      </div>
    </div>
  );
}

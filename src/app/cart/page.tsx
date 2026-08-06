
'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Trash2, CreditCard, ChevronLeft, ShoppingBag } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

export default function Cart() {
  const { cart, removeFromCart, clearCart, subtotalPrice, taxPrice, totalPrice } = useCart();
  const { user } = useAuth();
  const [showCheckout, setShowCheckout] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const handleCheckout = async () => {
    if (!user) {
      // Idealmente redirigir al login o mostrar un mensaje
      alert('Debes iniciar sesión para comprar.');
      return;
    }
    
    setIsProcessing(true);
    
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.uid,
          userEmail: user.email,
          items: cart, // Pasamos el carrito completo
          mode: 'payment',
          successUrl: `${window.location.origin}/cart/success?session_id={CHECKOUT_SESSION_ID}`,
          cancelUrl: `${window.location.origin}/cart`,
        }),
      });
      
      const data = await res.json();
      
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error || 'Error al iniciar checkout');
      }
    } catch (error) {
      console.error('Error en checkout:', error);
      alert('Hubo un problema procesando el pago. Intenta de nuevo.');
      setIsProcessing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="bg-secondary/30 p-12 rounded-2xl max-w-md mx-auto">
          <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-3xl font-headline text-primary mb-4">Tu cesta de la compra está vacía</h2>
          <p className="text-muted-foreground mb-8">¿Lista para comenzar tu próxima aventura de costura? Echa un vistazo a nuestros últimos patrones.</p>
          <Button asChild className="rounded-2xl px-10">
            <Link href="/patrones">Ir a la Tienda</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-headline text-primary mb-12">Tu Cesta de la Compra</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-6">
          {cart.map((item) => (
            <div key={item.id} className="flex items-center gap-6 bg-white p-6 rounded-2xl shadow-sm">
              <div className="relative h-24 w-24 rounded-xl overflow-hidden flex-shrink-0">
                <Image src={item.imageUrl} alt={item.title} fill className="object-cover" />
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">{item.title}</h3>
                <p className="text-sm text-muted-foreground capitalize">
                  {item.category === 'pattern' ? 'Patrón' : item.category === 'kit' ? 'Kit' : item.category === 'article' ? 'Artículo' : 'Tutorial'}
                  {item.initial ? ` • Inicial: ${item.initial}` : ''}
                </p>
                <div className="mt-2 text-primary font-bold">{((item.price + (item.initial?.trim() ? 6 : 0)) * 1.21).toFixed(2)}€ (IVA incl.)</div>
              </div>
              <button 
                onClick={() => removeFromCart(item.id)}
                className="p-2 text-muted-foreground hover:text-destructive transition-colors"
              >
                <Trash2 className="h-5 w-5" />
              </button>
            </div>
          ))}
          
          <Button asChild variant="ghost" className="text-muted-foreground">
            <Link href="/patrones" className="flex items-center">
              <ChevronLeft className="mr-2 h-4 w-4" /> Continuar comprando
            </Link>
          </Button>
        </div>

        {/* Summary */}
        <div className="bg-white p-8 rounded-2xl shadow-subtle h-fit space-y-6">
          <h2 className="text-xl font-bold border-b pb-4">Resumen del Pedido</h2>
          <div className="space-y-4">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>Subtotal (sin IVA)</span>
              <span>{subtotalPrice.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between text-sm text-muted-foreground">
              <span>IVA (21%)</span>
              <span>{taxPrice.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between text-xl font-bold pt-2 border-t text-primary">
              <span>Total</span>
              <span>{totalPrice.toFixed(2)}€</span>
            </div>
          </div>
          
          <div className="pt-4 border-t border-border">
            <label className="flex items-start gap-3 cursor-pointer group">
              <div className="relative flex items-center mt-0.5">
                <input 
                  type="checkbox" 
                  className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-primary/30 checked:border-primary checked:bg-primary transition-all"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                />
                <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-white opacity-0 peer-checked:opacity-100">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" strokeWidth="1">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
              <span className="text-xs text-muted-foreground leading-relaxed">
                He leído y acepto los <Link href="/legal/terminos" className="text-primary underline" target="_blank">Términos y Condiciones</Link> y la <Link href="/legal/privacidad" className="text-primary underline" target="_blank">Política de Privacidad</Link>. Consiento expresamente la pérdida del derecho de desistimiento de 14 días al tratarse de contenido digital de acceso inmediato.
              </span>
            </label>
          </div>
          
          <Button 
            className="w-full rounded-2xl h-12" 
            onClick={handleCheckout}
            disabled={isProcessing || !termsAccepted}
          >
            {isProcessing ? 'Procesando...' : (
              <span className="flex items-center">
                <CreditCard className="mr-2 h-4 w-4" /> Pago Seguro
              </span>
            )}
          </Button>
          
          <p className="text-[10px] text-center text-muted-foreground">
            Pagos procesados de forma segura por Stripe.
          </p>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline text-primary">¡Gracias por tu pedido!</DialogTitle>
            <DialogDescription className="py-4">
              Tu transacción ha sido exitosa. Recibirás un correo electrónico en breve con los enlaces de descarga para tus patrones.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button className="w-full rounded-2xl" onClick={() => setShowCheckout(false)}>
              Volver al Inicio
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

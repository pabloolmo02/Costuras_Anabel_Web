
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
  const { cart, removeFromCart, clearCart, totalPrice } = useCart();
  const { user } = useAuth();
  const [showCheckout, setShowCheckout] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleCheckout = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      clearCart();
      setShowCheckout(true);
    }, 2000);
  };

  if (cart.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <div className="bg-secondary/30 p-12 rounded-2xl max-w-md mx-auto">
          <ShoppingBag className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
          <h2 className="text-3xl font-headline text-primary mb-4">Tu bolsa está vacía</h2>
          <p className="text-muted-foreground mb-8">¿Lista para comenzar tu próxima aventura de costura? Echa un vistazo a nuestros últimos patrones.</p>
          <Button asChild className="rounded-2xl px-10">
            <Link href="/shop">Ir a la Tienda</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-headline text-primary mb-12">Tu Bolsa de Costura</h1>
      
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
                <p className="text-sm text-muted-foreground capitalize">{item.category === 'pattern' ? 'Patrón' : 'Curso'}</p>
                <div className="mt-2 text-primary font-bold">{item.price.toFixed(2)}€</div>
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
            <Link href="/shop" className="flex items-center">
              <ChevronLeft className="mr-2 h-4 w-4" /> Continuar comprando
            </Link>
          </Button>
        </div>

        {/* Summary */}
        <div className="bg-white p-8 rounded-2xl shadow-subtle h-fit space-y-6">
          <h2 className="text-xl font-bold border-b pb-4">Resumen del Pedido</h2>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{totalPrice.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Impuestos</span>
              <span>0.00€</span>
            </div>
            <div className="flex justify-between text-xl font-bold pt-4 border-t text-primary">
              <span>Total</span>
              <span>{totalPrice.toFixed(2)}€</span>
            </div>
          </div>
          
          <Button 
            className="w-full rounded-2xl h-12" 
            onClick={handleCheckout}
            disabled={isProcessing}
          >
            {isProcessing ? 'Procesando...' : (
              <span className="flex items-center">
                <CreditCard className="mr-2 h-4 w-4" /> Pago Seguro
              </span>
            )}
          </Button>
          
          <p className="text-[10px] text-center text-muted-foreground">
            Pagos procesados de forma segura por MockPay. Al hacer clic en pagar, aceptas nuestros términos de servicio.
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

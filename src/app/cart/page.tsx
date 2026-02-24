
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
          <h2 className="text-3xl font-headline text-primary mb-4">Your bag is empty</h2>
          <p className="text-muted-foreground mb-8">Ready to start your next sewing adventure? Check out our latest patterns.</p>
          <Button asChild className="rounded-2xl px-10">
            <Link href="/shop">Go to Shop</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-headline text-primary mb-12">Your Sewing Bag</h1>
      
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
                <p className="text-sm text-muted-foreground capitalize">{item.category}</p>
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
              <ChevronLeft className="mr-2 h-4 w-4" /> Continue Shopping
            </Link>
          </Button>
        </div>

        {/* Summary */}
        <div className="bg-white p-8 rounded-2xl shadow-subtle h-fit space-y-6">
          <h2 className="text-xl font-bold border-b pb-4">Order Summary</h2>
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Subtotal</span>
              <span>{totalPrice.toFixed(2)}€</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Taxes</span>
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
            {isProcessing ? 'Processing...' : (
              <span className="flex items-center">
                <CreditCard className="mr-2 h-4 w-4" /> Secure Checkout
              </span>
            )}
          </Button>
          
          <p className="text-[10px] text-center text-muted-foreground">
            Payments processed securely by MockPay. By clicking checkout you agree to our terms of service.
          </p>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Dialog open={showCheckout} onOpenChange={setShowCheckout}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-2xl font-headline text-primary">Thank you for your order!</DialogTitle>
            <DialogDescription className="py-4">
              Your transaction was successful. You will receive an email shortly with the download links for your patterns.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button className="w-full rounded-2xl" onClick={() => setShowCheckout(false)}>
              Back to Home
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

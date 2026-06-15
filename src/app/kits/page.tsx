'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product, firebaseClient, isPublished } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, ShoppingBag, Crown, Check } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Kits() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart, isInCart } = useCart();
  const { toast } = useToast();
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    // Hide banner after 20/05/2026 15:00 (Spain Time)
    const releaseDate = new Date('2026-05-20T13:00:00Z'); // 13:00 UTC is 15:00 CEST
    setShowBanner(new Date() < releaseDate);
    
    const fetchProducts = async () => {
      try {
        const q = collection(firebaseClient.db, 'products');
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(data);
      } catch (err) {
        console.error('Error fetching products:', err);
      }
    };
    fetchProducts();
  }, []);

  const filteredProducts = products.filter(p => {
    return (p.category === 'kit' || p.category === 'article') && isPublished(p) && p.title.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const handleAddToCart = (product: Product) => {
    if (isInCart(product.id)) return;
    addToCart(product);
    toast({
      title: "Añadido al carrito",
      description: `${product.title} se ha añadido a tu bolsa.`,
    });
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-12 text-center">
        <h1 className="text-5xl font-headline text-primary mb-4">Kits y Artículos</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto mb-6">
          Aquí encontrarás kits de costura para crear tus propios proyectos con todo lo necesario incluido para sólo tener que cortar y coser 🪡
          Y también artículos ya confeccionados por mí, los cuáles podrás comprar y disfrutar de ellos 😊
        </p>
        {showBanner && (
          <div className="inline-block bg-accent/10 text-accent font-bold px-6 py-2 rounded-full border border-accent/20">
            ✨ Disponible el 20/05/2026 ✨
          </div>
        )}
      </header>

      <div className="flex flex-col md:flex-row justify-end items-center gap-6 mb-12">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Buscar kits y artículos..."
            className="pl-10 rounded-2xl border-none bg-white shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredProducts.map((product) => (
          <Link key={product.id} href={`/patrones/${product.id}`} className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-subtle hover:shadow-lg transition-all border border-transparent hover:border-primary/10">
            <div className="relative aspect-[3/4] bg-muted">
              <Image
                src={product.imageUrl || '/images/placeholder.jpg'}
                alt={product.title}
                fill
                className="object-cover"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <div className="absolute top-4 left-4 flex flex-col items-start gap-2">
                <Badge variant="secondary" className="rounded-full bg-white/90 text-primary capitalize">
                  {product.category === 'kit' ? 'Kit' : 'Artículo'}
                </Badge>
                {product.isClubIncluded && (
                  <Badge className="rounded-full bg-accent hover:bg-accent text-white shadow-sm flex items-center gap-1.5 px-3">
                    <Crown className="w-3.5 h-3.5" /> Incluido en el Club
                  </Badge>
                )}
              </div>
            </div>
            <div className="p-6 flex flex-col flex-1">
              <h3 className="text-xl font-bold mb-2">{product.title}</h3>
              <p className="text-sm text-muted-foreground mb-6 line-clamp-3">
                {product.description}
              </p>
              <div className="mt-auto flex items-center justify-between">
                <div>
                  <span className="text-2xl font-bold text-primary">{(product.price * 1.21).toFixed(2)}€</span>
                  <span className="text-xs text-muted-foreground ml-1">IVA inc.</span>
                </div>
                <Button
                  onClick={(e) => { e.preventDefault(); handleAddToCart(product); }}
                  className={`rounded-2xl transition-all ${
                    product.stock === 0 ? 'bg-destructive/10 text-destructive border border-destructive/30 hover:bg-destructive/10 cursor-not-allowed' :
                    isInCart(product.id)
                      ? 'bg-green-100 text-green-700 border border-green-300 cursor-default hover:bg-green-100'
                      : ''
                    }`}
                  size="sm"
                  disabled={isInCart(product.id) || product.stock === 0}
                >
                  {product.stock === 0 ? (
                    'Agotado'
                  ) : isInCart(product.id) ? (
                    <><Check className="mr-1.5 h-4 w-4" /> En el carrito</>
                  ) : (
                    <><ShoppingBag className="mr-2 h-4 w-4" /> Añadir</>
                  )}
                </Button>
              </div>
            </div>
          </Link>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No se encontraron productos que coincidan con tu búsqueda.</p>
        </div>
      )}
    </div>
  );
}

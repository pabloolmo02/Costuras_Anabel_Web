
'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { firestore, Product } from '@/lib/firebase';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Search, ShoppingBag } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Shop() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filter, setFilter] = useState<'all' | 'pattern' | 'course'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const { addToCart } = useCart();
  const { toast } = useToast();

  useEffect(() => {
    firestore.getProducts().then(setProducts);
  }, []);

  const filteredProducts = products.filter(p => {
    const matchesCategory = filter === 'all' || p.category === filter;
    const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddToCart = (product: Product) => {
    addToCart(product);
    toast({
      title: "Añadido al carrito",
      description: `${product.title} se ha añadido a tu bolsa.`,
    });
  };

  const translateCategory = (cat: string) => {
    return cat === 'pattern' ? 'Patrón' : 'Curso';
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-12 text-center">
        <h1 className="text-5xl font-headline text-primary mb-4">La Tienda de Patrones</h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Patrones diseñados por expertos para vestidos, tops y accesorios. Cada patrón incluye instrucciones detalladas para un acabado perfecto.
        </p>
      </header>

      <div className="flex flex-col md:flex-row justify-between items-center gap-6 mb-12">
        <div className="flex space-x-2 bg-secondary/30 p-1 rounded-2xl">
          <Button 
            variant={filter === 'all' ? 'default' : 'ghost'} 
            onClick={() => setFilter('all')}
            className="rounded-xl px-6"
          >
            Todos
          </Button>
          <Button 
            variant={filter === 'pattern' ? 'default' : 'ghost'} 
            onClick={() => setFilter('pattern')}
            className="rounded-xl px-6"
          >
            Patrones
          </Button>
          <Button 
            variant={filter === 'course' ? 'default' : 'ghost'} 
            onClick={() => setFilter('course')}
            className="rounded-xl px-6"
          >
            Cursos
          </Button>
        </div>

        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar patrones..." 
            className="pl-10 rounded-2xl border-none bg-white shadow-sm"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {filteredProducts.map((product) => (
          <div key={product.id} className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-subtle hover:shadow-lg transition-all border border-transparent hover:border-primary/10">
            <div className="relative aspect-[3/4]">
              <Image 
                src={product.imageUrl} 
                alt={product.title} 
                fill 
                className="object-cover"
              />
              <div className="absolute top-4 left-4">
                <Badge variant="secondary" className="rounded-full bg-white/90 text-primary capitalize">
                  {translateCategory(product.category)}
                </Badge>
              </div>
            </div>
            <div className="p-6 flex flex-col flex-1">
              <h3 className="text-xl font-bold mb-2">{product.title}</h3>
              <p className="text-sm text-muted-foreground mb-6 line-clamp-3">
                {product.description}
              </p>
              <div className="mt-auto flex items-center justify-between">
                <span className="text-2xl font-bold text-primary">{product.price.toFixed(2)}€</span>
                <Button 
                  onClick={() => handleAddToCart(product)}
                  className="rounded-2xl"
                  size="sm"
                >
                  <ShoppingBag className="mr-2 h-4 w-4" /> Añadir
                </Button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No se encontraron artículos que coincidan con tu búsqueda.</p>
        </div>
      )}
    </div>
  );
}


'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { firestore, Product } from '@/lib/firebase';
import { useCart } from '@/context/CartContext';
import { Heart, Sparkles, Scissors, Users } from 'lucide-react';

export default function Home() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const { addToCart } = useCart();

  useEffect(() => {
    firestore.getProducts().then(products => setFeatured(products.slice(0, 3)));
  }, []);

  const heroImage = PlaceHolderImages.find(i => i.id === 'hero-sewing');

  return (
    <div className="flex flex-col space-y-20 pb-20">
      {/* Hero Section */}
      <section className="relative h-[600px] flex items-center bg-secondary/50 overflow-hidden">
        <div className="container mx-auto px-4 z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-5xl md:text-7xl leading-tight text-primary">
              Aprende a coser y crea tu propia moda
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">
              Descubre patrones de costura únicos y cursos profesionales diseñados con amor para espíritus artesanales.
            </p>
            <div className="flex space-x-4">
              <Button asChild size="lg" className="rounded-2xl px-8">
                <Link href="/shop">Explorar Tienda</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-2xl px-8 border-primary text-primary">
                <Link href="/academy">Empezar a Aprender</Link>
              </Button>
            </div>
          </div>
          <div className="hidden md:block relative h-[500px] rounded-2xl overflow-hidden shadow-2xl rotate-2">
            <Image
              src={heroImage?.imageUrl || ''}
              alt={heroImage?.description || ''}
              fill
              className="object-cover"
              data-ai-hint="sewing machine"
            />
          </div>
        </div>
        <div className="absolute top-0 right-0 -z-0 w-1/3 h-full bg-secondary/20 skew-x-12 translate-x-1/2"></div>
      </section>

      {/* Featured Patterns */}
      <section className="container mx-auto px-4">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-headline text-primary mb-2">Patrones Destacados</h2>
            <p className="text-muted-foreground">Nuestras creaciones más queridas para tu próximo proyecto.</p>
          </div>
          <Button asChild variant="link" className="text-accent font-semibold">
            <Link href="/shop">Ver toda la tienda →</Link>
          </Button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {featured.map((product) => (
            <Card key={product.id} className="group overflow-hidden rounded-2xl border-none shadow-subtle hover:shadow-lg transition-all duration-300">
              <div className="relative h-[400px]">
                <Image
                  src={product.imageUrl}
                  alt={product.title}
                  fill
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <button className="absolute top-4 right-4 p-2 bg-white/80 backdrop-blur-sm rounded-full text-primary hover:text-accent transition-colors">
                  <Heart className="h-5 w-5" />
                </button>
              </div>
              <CardContent className="p-6">
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-xl font-bold">{product.title}</h3>
                  <span className="text-primary font-bold">{product.price.toFixed(2)}€</span>
                </div>
                <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
                  {product.description}
                </p>
                <Button 
                  onClick={() => addToCart(product)}
                  className="w-full rounded-2xl bg-primary hover:bg-primary/90"
                >
                  Añadir al Carrito
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Club Promo */}
      <section className="container mx-auto px-4">
        <div className="bg-secondary p-8 md:p-16 rounded-2xl flex flex-col md:flex-row gap-12 items-center">
          <div className="flex-1 space-y-6">
            <div className="inline-flex items-center space-x-2 bg-white px-4 py-1 rounded-full text-accent text-sm font-bold shadow-sm">
              <Sparkles className="h-4 w-4" />
              <span>MEMBRESÍA DEL CLUB</span>
            </div>
            <h2 className="text-4xl font-headline text-primary">Únete a nuestra Comunidad</h2>
            <p className="text-lg text-muted-foreground">
              Desbloquea beneficios exclusivos, descarga patrones mensuales gratis y accede a clases magistrales en nuestra academia privada.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <li className="flex items-center space-x-2">
                <div className="bg-white p-1 rounded-full"><Scissors className="h-4 w-4 text-primary" /></div>
                <span className="text-sm font-medium">Patrón Mensual Gratis</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="bg-white p-1 rounded-full"><Users className="h-4 w-4 text-primary" /></div>
                <span className="text-sm font-medium">Comunidad Privada</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="bg-white p-1 rounded-full"><Sparkles className="h-4 w-4 text-primary" /></div>
                <span className="text-sm font-medium">Soporte Prioritario</span>
              </li>
              <li className="flex items-center space-x-2">
                <div className="bg-white p-1 rounded-full"><Crown className="h-4 w-4 text-primary" /></div>
                <span className="text-sm font-medium">Tutoriales Avanzados</span>
              </li>
            </ul>
            <Button asChild size="lg" className="rounded-2xl px-12 bg-accent hover:bg-accent/90">
              <Link href="/club">Unirme al Club</Link>
            </Button>
          </div>
          <div className="flex-1 relative h-[350px] w-full rounded-2xl overflow-hidden shadow-xl">
             <Image
                src={PlaceHolderImages.find(i => i.id === 'club-benefit')?.imageUrl || ''}
                alt="Beneficios del club"
                fill
                className="object-cover"
                data-ai-hint="sewing community"
             />
          </div>
        </div>
      </section>
    </div>
  );
}

const Crown = ({ className }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14" />
  </svg>
);

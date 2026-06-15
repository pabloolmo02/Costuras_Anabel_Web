
'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { firestore, Product, isPublished } from '@/lib/firebase';
import { useCart } from '@/context/CartContext';
import { Heart, Sparkles, Scissors, CheckCircle, Quote } from 'lucide-react';

export default function Home() {
  const [featuredPatterns, setFeaturedPatterns] = useState<Product[]>([]);
  const [featuredKits, setFeaturedKits] = useState<Product[]>([]);
  const { addToCart } = useCart();

  useEffect(() => {
    firestore.getProducts().then(products => {
      const published = products.filter(isPublished);
      
      const selectedIds = ['pat-7', 'pat-10', 'pat-34'];
      const selectedProducts = published.filter(p => selectedIds.includes(p.id));
      selectedProducts.sort((a, b) => selectedIds.indexOf(a.id) - selectedIds.indexOf(b.id));
      
      const finalPatterns = selectedProducts.length > 0 ? selectedProducts : published.filter(p => p.category === 'pattern').slice(0, 3);
      setFeaturedPatterns(finalPatterns);

      const kits = published.filter(p => p.category === 'kit' || p.category === 'article');
      setFeaturedKits(kits.slice(0, 4));
    });
  }, []);

  return (
    <div className="w-full">

      {/* ── HERO ─────────────────────────────────────────── */}
      <section className="w-full bg-white px-4 sm:px-6 lg:px-8 pt-10 pb-12">
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center gap-10 lg:gap-16">

          {/* ─ Text (always visible) ─ */}
          <div className="flex-1 space-y-5 text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
              <Scissors className="h-3 w-3 shrink-0" />
              <span>Club de Costura Online</span>
            </div>

            <h1 className="font-headline text-primary leading-tight
              text-[2.2rem] sm:text-5xl lg:text-6xl">
              Hola, soy Anabel 🧵
            </h1>

            {/* Mobile Photo Block */}
            <div className="md:hidden w-full flex justify-center -my-2 relative z-10">
              <div className="relative w-full max-w-[260px]">
                <Image
                  src="/images/HomePageMovil.png"
                  alt="Anabel en versión móvil"
                  width={300}
                  height={400}
                  className="w-full h-auto object-contain drop-shadow-[0_15px_15px_rgba(172,46,71,0.25)] hover:scale-105 transition-transform duration-700"
                  priority
                />
              </div>
            </div>

            <p className="text-sm sm:text-base text-foreground/75 leading-relaxed">
              Soy la que está detrás de este club de costura. En él encontrarás más de{' '}
              <strong>100 tutoriales de costura creativa</strong> de accesorios, ropa de adulto
              e infantil, tips de costura y mucho más.
            </p>

            <p className="text-sm sm:text-base text-foreground/75 leading-relaxed">
              Si quieres iniciarte en este mundo costuril, aquí estoy para ayudarte con todos
              los tutoriales paso a paso y sus patrones en PDF. Nunca fue tan fácil coger unas
              tijeras y un trozo de tela para crear miles de proyectos bonitos con tus propias
              manos 🌸
            </p>

            <blockquote className="border-l-4 border-primary pl-4 italic text-primary text-sm sm:text-base font-medium text-left">
              "Todo vale la pena si lleva hilo, tela y muchas puntadas de amor."
            </blockquote>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1 justify-center md:justify-start">
              <Button asChild size="lg"
                className="w-full sm:w-auto rounded-2xl bg-primary hover:bg-primary/90 text-white text-sm sm:text-base px-8 h-12">
                <Link href="/club">Unirme al Club</Link>
              </Button>
              <Button asChild variant="outline" size="lg"
                className="w-full sm:w-auto rounded-2xl border-primary text-primary text-sm sm:text-base px-8 h-12">
                <Link href="/patrones">Ver Patrones de pago</Link>
              </Button>
            </div>
          </div>

          {/* ─ Photo (desktop only) ─ */}
          <div className="hidden md:flex flex-shrink-0 w-[300px] lg:w-[350px] xl:w-[380px] items-center justify-center">
            <div className="
              -rotate-2 hover:rotate-0 transition-transform duration-500
              rounded-[20px] overflow-hidden
              shadow-[0_25px_70px_-5px_rgba(172,46,71,0.45)]
            ">
              <Image
                src="/homePage.jpeg"
                alt="Anabel en su taller de costura"
                width={360}
                height={460}
                className="object-cover object-top w-full h-[380px] lg:h-[440px] block"
                priority
              />
            </div>
          </div>

        </div>
      </section>

      {/* ── BANNER PUENTE ────────────────────────────────── */}
      <section className="w-full bg-primary/5 border-y border-primary/10 py-7 px-4 sm:px-6 text-center">
        <p className="text-sm text-muted-foreground">
          Y es que si has disfrutado de todos mis tutoriales y patrones gratuitos…
        </p>
        <p className="text-base sm:text-lg font-headline text-primary mt-1">
          ✨ Imagina lo que vas a encontrar dentro del club ✨
        </p>
      </section>

      {/* ── PATRONES DESTACADOS ──────────────────────────── */}
      {featuredPatterns.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-8 py-12">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-end justify-between mb-6 gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-headline text-primary leading-tight">
                  Patrones de pago
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Patrones diseñados por mí, de todo tipo de ropa y accesorios. Cada patrón incluye su tutorial paso a paso.
                </p>
              </div>
              <Button asChild variant="link" className="text-accent font-semibold text-sm p-0 shrink-0">
                <Link href="/patrones">Ver todos →</Link>
              </Button>
            </div>

            {/* Scroll horizontal en móvil, grid en md+ */}
            <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory
                            md:grid md:grid-cols-3 md:overflow-visible md:pb-0 md:gap-6">
              {featuredPatterns.map((product) => (
                <Link href={`/patrones/${product.id}`} key={product.id}
                  className="group flex-shrink-0 w-[75vw] xs:w-[65vw] sm:w-[50vw]
                             md:w-auto snap-start block">
                  <Card
                    className="h-full overflow-hidden rounded-2xl border border-border
                               shadow-sm hover:shadow-md transition-all duration-300 flex flex-col">
                    <div className="relative h-[220px] sm:h-[260px] shrink-0">
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        sizes="(max-width: 640px) 75vw, (max-width: 768px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <CardContent className="p-4 flex flex-col flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="text-sm font-bold line-clamp-1">{product.title}</h3>
                        <span className="text-primary font-bold text-sm ml-2 shrink-0">
                          {(product.price * 1.21).toFixed(2)}€ <span className="text-[10px] font-normal text-muted-foreground ml-0.5">IVA inc.</span>
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                        {product.description}
                      </p>
                      <Button
                        onClick={(e) => { e.preventDefault(); addToCart(product); }}
                        className="w-full rounded-2xl bg-primary hover:bg-primary/90 text-white h-9 text-xs mt-auto">
                        Añadir al Carrito
                      </Button>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── KITS DESTACADOS ──────────────────────────── */}
      {featuredKits.length > 0 && (
        <section className="w-full px-4 sm:px-6 lg:px-8 py-12 bg-secondary/10">
          <div className="max-w-5xl mx-auto">
            <div className="flex items-end justify-between mb-6 gap-2">
              <div>
                <h2 className="text-xl sm:text-2xl font-headline text-primary leading-tight">
                  Kits y Artículos de Costura
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                  Proyectos con todas las telas y materiales preparados para que solo tengas que sentarte a disfrutar y coser.
                </p>
              </div>
              <Button asChild variant="link" className="text-accent font-semibold text-sm p-0 shrink-0">
                <Link href="/kits">Ver todos →</Link>
              </Button>
            </div>

            <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory
                            md:grid md:grid-cols-4 md:overflow-visible md:pb-0 md:gap-6">
              {featuredKits.map((product) => (
                <Link href={`/patrones/${product.id}`} key={product.id}
                  className="group flex-shrink-0 w-[75vw] xs:w-[65vw] sm:w-[50vw]
                             md:w-auto snap-start block">
                  <Card
                    className="h-full overflow-hidden rounded-2xl border border-border bg-white
                               shadow-sm hover:shadow-md transition-all duration-300 flex flex-col">
                    <div className="relative h-[220px] sm:h-[260px] shrink-0">
                      <Image
                        src={product.imageUrl}
                        alt={product.title}
                        fill
                        sizes="(max-width: 640px) 75vw, (max-width: 768px) 50vw, 25vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <CardContent className="p-4 flex flex-col flex-1">
                      <div className="flex justify-between items-center mb-1">
                        <h3 className="text-sm font-bold line-clamp-1">{product.title}</h3>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-3">
                        {product.description}
                      </p>
                      <div className="mt-auto pt-3 flex items-center justify-between border-t border-border/50">
                        <span className="text-primary font-bold text-sm shrink-0">
                          {(product.price * 1.21).toFixed(2)}€ <span className="text-[10px] font-normal text-muted-foreground ml-0.5">IVA inc.</span>
                        </span>
                        <Button
                          onClick={(e) => { e.preventDefault(); addToCart(product); }}
                          className="rounded-xl bg-primary/10 hover:bg-primary/20 text-primary h-8 px-3 text-xs font-bold transition-colors">
                          Añadir
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CLUB PROMO ───────────────────────────────────── */}
      <section className="w-full px-4 sm:px-6 lg:px-8 py-10">
        <div className="max-w-2xl mx-auto bg-primary/5 border border-primary/20 rounded-2xl p-6 sm:p-8 space-y-5">
          <div className="inline-flex items-center gap-2 bg-white text-accent text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full shadow-sm">
            <Sparkles className="h-3 w-3 shrink-0" />
            <span>Membresía del Club</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-headline text-primary leading-tight">
            He creado este espacio exclusivo para vosotras 🪡
          </h2>

          <p className="text-sm text-foreground/75 leading-relaxed">
            Cada semana compartiré un nuevo tutorial, descuentos en tiendas de telas, mercerías,
            máquinas de coser… Solo para vosotras 😊
          </p>

          <p className="text-sm text-foreground/75 leading-relaxed">
            Esto es una forma de agradeceros todo el apoyo que durante estos años me habéis
            brindado, y así seguir cosiendo juntas.
          </p>

          {/* Lista: 1 col en xs, 2 cols en sm+ */}
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              '1 nuevo tutorial cada semana',
              'Acceso a patrones exclusivos',
              'Acceso anticipado a nuevos proyectos',
              'Patrones en PDF para descargar',
              'Descuentos en tiendas colaboradoras',
              'Comunidad privada (grupo WhatsApp)',
              'Respuesta inmediata a dudas',
              'Directos de costura',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2 text-sm">
                <CheckCircle className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <span className="leading-snug">{item}</span>
              </li>
            ))}
          </ul>

          <Button asChild size="lg"
            className="rounded-2xl w-full bg-primary hover:bg-primary/90 text-white h-12 text-sm sm:text-base font-bold">
            <Link href="/club">Unirme al Club →</Link>
          </Button>
        </div>
      </section>

    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Product } from '@/lib/firebase';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';
import { ShoppingBag, Download, LockKeyhole, Crown, ChevronLeft, ChevronRight, ExternalLink } from 'lucide-react';
import useEmblaCarousel from 'embla-carousel-react';

export default function PatternDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, isInCart } = useCart();
  const { user } = useAuth();
  
  const [initial, setInitial] = useState('');
  
  const isPhysical = product.category === 'kit' || product.category === 'article';
  const isPremiumAccess = user?.isPremium && (product.isClubIncluded || product.category === 'kit' || product.category === 'tutorial');
  const hasDigitalAccess = (user?.purchasedPatterns?.includes(product.id) || isPremiumAccess) ?? false;
  
  const showPurchaseBox = isPhysical || !hasDigitalAccess;

  // Carousel config
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const scrollPrev = React.useCallback(() => { if (emblaApi) emblaApi.scrollPrev() }, [emblaApi]);
  const scrollNext = React.useCallback(() => { if (emblaApi) emblaApi.scrollNext() }, [emblaApi]);

  const allImages = [product.imageUrl || '/images/placeholder.jpg'];
  if (product.additionalImages && product.additionalImages.length > 0) {
    allImages.push(...product.additionalImages);
  }

  const extractYoutubeId = (url: string) => {
    const regExp = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i;
    const match = url.match(regExp);
    return match ? match[1] : null;
  };



  return (
    <div className="container mx-auto px-4 py-8 lg:py-12">
      <button 
        onClick={() => router.back()} 
        className="flex items-center text-muted-foreground hover:text-primary transition-colors mb-6 text-sm font-medium"
      >
        <ChevronLeft className="w-4 h-4 mr-1" /> Volver
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        {/* Lado izquierdo: Imágenes */}
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-3xl bg-muted group" ref={emblaRef}>
            <div className="flex touch-pan-y">
              {allImages.map((img, i) => (
                <div className="relative aspect-[3/4] flex-[0_0_100%] min-w-0" key={i}>
                  <Image 
                    src={img} 
                    alt={`${product.title} - Imagen ${i + 1}`} 
                    fill 
                    className="object-cover"
                    priority={i === 0}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  />
                </div>
              ))}
            </div>
            {allImages.length > 1 && (
              <>
                <button onClick={scrollPrev} className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-md text-primary opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-30">
                  <ChevronLeft className="w-6 h-6" />
                </button>
                <button onClick={scrollNext} className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white p-2 rounded-full shadow-md text-primary opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-30">
                  <ChevronRight className="w-6 h-6" />
                </button>
              </>
            )}
          </div>
          {allImages.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2 snap-x">
              {allImages.map((img, i) => (
                <button 
                  key={i} 
                  onClick={() => emblaApi?.scrollTo(i)}
                  className="relative w-20 aspect-[3/4] rounded-xl overflow-hidden shrink-0 border-2 border-transparent hover:border-primary/50 focus:border-primary transition-colors snap-start"
                >
                  <Image src={img} alt={`Thumbnail ${i+1}`} fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Lado derecho: Información */}
        <div>
          <Badge className="mb-4 bg-primary text-primary-foreground">
            {product.category === 'pattern' ? 'Patrón' : product.category === 'kit' ? 'Kit' : product.category === 'article' ? 'Artículo' : 'Tutorial'}
          </Badge>
          <h1 className="text-4xl md:text-5xl font-headline text-primary mb-4">{product.title}</h1>
          {!hasDigitalAccess && !isPhysical && (
            <p className="text-3xl font-bold text-primary/80 mb-6">
              {((product.price + (initial.trim() !== '' ? 6 : 0)) * 1.21).toFixed(2)}€ 
              <span className="text-base font-normal text-muted-foreground"> IVA inc.</span>
            </p>
          )}
          {isPhysical && (
            <p className="text-3xl font-bold text-primary/80 mb-6">
              {((product.price + (initial.trim() !== '' ? 6 : 0)) * 1.21).toFixed(2)}€ 
              <span className="text-base font-normal text-muted-foreground"> IVA inc.</span>
            </p>
          )}
          <p className="text-muted-foreground mb-6 text-lg leading-relaxed">{product.description}</p>
          {product.category === 'kit' && product.isClubIncluded && !hasDigitalAccess && (
            <div className="bg-primary/10 text-primary p-4 rounded-2xl mb-8 font-medium flex items-center gap-3">
              <Crown className="w-5 h-5 shrink-0" />
              <span>El video tutorial paso a paso de este kit es exclusivo y está incluido en <strong>El Club de Costura</strong>.</span>
            </div>
          )}

          {showPurchaseBox && (
            <div className="space-y-6 bg-secondary/30 p-6 rounded-3xl border border-secondary mb-6">
              {isPhysical && product.stock === 0 ? (
                <div className="w-full text-center p-4 bg-destructive/10 text-destructive border border-destructive/30 rounded-2xl font-bold text-xl uppercase tracking-widest">
                  AGOTADO
                </div>
              ) : (
                <>
                  {product.category === 'kit' && product.isCustomizable && (
                    <div className="space-y-2 mb-4 text-left">
                      <label className="text-sm font-medium text-foreground block">
                        ¿Quieres que Anabel te borde la inicial o nombre? (+7,26€ IVA inc.)
                      </label>
                      <input 
                        type="text" 
                        maxLength={20}
                        value={initial}
                        onChange={(e) => setInitial(e.target.value)}
                        placeholder="Ej: María"
                        className="w-full px-4 py-3 rounded-xl border border-input bg-white focus:ring-2 focus:ring-primary focus:outline-none"
                      />
                    </div>
                  )}
                  <Button 
                    size="lg" 
                    className="w-full text-lg h-14 rounded-2xl shadow-md"
                    onClick={() => addToCart(product, initial)}
                    disabled={isInCart(product.id)}
                  >
                    <ShoppingBag className="mr-2 h-5 w-5" /> 
                    {isInCart(product.id) ? 'En el carrito' : 'Añadir al carrito'}
                  </Button>
                </>
              )}
              <div className="flex items-center gap-3 text-sm text-muted-foreground justify-center">
                <LockKeyhole className="w-4 h-4" /> Pago seguro con tarjeta
              </div>
            </div>
          )}

          {hasDigitalAccess && (
            <div className="space-y-6 bg-green-50 p-6 rounded-3xl border border-green-100 mb-6">
              <div className="flex items-center gap-2 text-green-700 font-bold mb-4">
                <Crown className="w-5 h-5" /> Ya tienes acceso al contenido digital
              </div>
              <div className="space-y-4">
                {(product.fileUrls && product.fileUrls.length > 0) ? (
                  product.fileUrls.map((url, idx) => (
                    url.trim() !== '' && (
                      <Button 
                        key={idx}
                        size="lg" 
                        className="w-full text-lg h-14 rounded-2xl bg-green-600 hover:bg-green-700 shadow-md"
                        onClick={() => window.open(url, '_blank')}
                      >
                        <ExternalLink className="mr-2 h-5 w-5" /> Abrir Patrón {product.fileUrls!.length > 1 ? `(Parte ${idx + 1})` : '(PDF)'}
                      </Button>
                    )
                  ))
                ) : (
                  product.fileUrl && product.fileUrl.trim() !== '' && (
                    <Button 
                      size="lg" 
                      className="w-full text-lg h-14 rounded-2xl bg-green-600 hover:bg-green-700 shadow-md"
                      onClick={() => window.open(product.fileUrl, '_blank')}
                    >
                      <ExternalLink className="mr-2 h-5 w-5" /> Abrir Patrón (PDF)
                    </Button>
                  )
                )}
              </div>
            </div>
          )}

          {/* Videos del tutorial */}
          {(hasDigitalAccess || (product.category === 'kit' && !product.isClubIncluded)) && product.videoUrls && product.videoUrls.length > 0 && (
            <div className="mt-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <h2 className="text-2xl font-bold text-primary flex items-center gap-2">
                {hasDigitalAccess ? <LockKeyhole className="w-5 h-5" /> : null} Tutorial en Video
              </h2>
              <div className="space-y-8">
                {product.videoUrls.map((videoUrl, index) => {
                  const youtubeId = extractYoutubeId(videoUrl);
                  
                  return (
                    <div key={index} className="space-y-3">
                      <h3 className="font-bold text-lg">Parte {index + 1}</h3>
                      {youtubeId ? (
                        <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-lg bg-black">
                          <iframe
                            className="absolute top-0 left-0 w-full h-full"
                            src={`https://www.youtube.com/embed/${youtubeId}?rel=0`}
                            title={`Tutorial Parte ${index + 1}`}
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                          ></iframe>
                        </div>
                      ) : (
                        <div className="bg-secondary/20 border border-secondary p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4">
                          <p className="text-muted-foreground">Este video está alojado en una plataforma externa (como Instagram).</p>
                          <Button 
                            variant="outline" 
                            className="rounded-xl font-bold" 
                            onClick={() => window.open(videoUrl, '_blank')}
                          >
                            <ExternalLink className="mr-2 h-4 w-4" /> Ver Video
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { CheckCircle, Crown, Heart, Sparkles, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Club() {
  const { user, login } = useAuth();
  const { toast } = useToast();

  const handleJoin = () => {
    if (!user) {
      login();
      return;
    }
    toast({
      title: "¡Lista de espera!",
      description: "Estamos actualizando nuestros sistemas de pago. ¡Te hemos añadido a la lista prioritaria!",
    });
  };

  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center space-y-6 mb-20">
          <div className="inline-flex items-center space-x-2 bg-primary/10 px-4 py-1 rounded-full text-primary text-xs font-bold uppercase tracking-widest">
            <Crown className="h-4 w-4" />
            <span>Membresía Exclusiva</span>
          </div>
          <h1 className="text-6xl font-headline text-primary">El Club de Costura</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Forma parte de una comunidad de creadoras. Eleva tus habilidades de costura y disfruta de diseños exclusivos en tu correo cada mes.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-stretch">
          {/* Free Tier */}
          <div className="bg-white p-10 rounded-2xl shadow-sm border border-muted flex flex-col">
            <div className="mb-8">
              <h3 className="text-2xl font-bold mb-2">Aficionada</h3>
              <p className="text-muted-foreground">Perfecto para quienes comienzan su viaje.</p>
              <div className="mt-6 text-4xl font-bold">0€ <span className="text-lg font-normal text-muted-foreground">/ mes</span></div>
            </div>
            <ul className="space-y-4 mb-10 flex-1">
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-green-500 mr-3" /> Tutoriales básicos</li>
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-green-500 mr-3" /> Acceso a la tienda</li>
              <li className="flex items-center text-sm text-muted-foreground opacity-50"><CheckCircle className="h-5 w-5 mr-3" /> Patrones Premium</li>
              <li className="flex items-center text-sm text-muted-foreground opacity-50"><CheckCircle className="h-5 w-5 mr-3" /> Regalo mensual</li>
            </ul>
            <Button variant="outline" className="w-full rounded-2xl border-primary text-primary" disabled>Estado Actual</Button>
          </div>

          {/* Premium Tier */}
          <div className="bg-primary text-white p-10 rounded-2xl shadow-xl border-none flex flex-col relative overflow-hidden">
            <div className="absolute top-6 right-6">
                <Star className="h-12 w-12 text-white/10 fill-white/10 rotate-12" />
            </div>
            <div className="mb-8 z-10">
              <h3 className="text-2xl font-bold mb-2 text-white">Dedal de Oro</h3>
              <p className="text-white/80">La experiencia definitiva para costureras dedicadas.</p>
              <div className="mt-6 text-4xl font-bold">14.90€ <span className="text-lg font-normal text-white/60">/ mes</span></div>
            </div>
            <ul className="space-y-4 mb-10 flex-1 z-10">
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-white mr-3" /> Todas las Masterclasses avanzadas</li>
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-white mr-3" /> 1 Patrón Premium gratis al mes</li>
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-white mr-3" /> Comunidad privada</li>
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-white mr-3" /> 20% de descuento en toda la tienda</li>
            </ul>
            <Button 
                onClick={handleJoin}
                className="w-full rounded-2xl bg-accent hover:bg-accent/90 border-none h-12 text-lg font-bold z-10"
            >
              Mejorar Ahora
            </Button>
          </div>
        </div>

        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="space-y-4">
            <div className="bg-secondary p-4 rounded-full w-fit mx-auto">
              <Heart className="h-8 w-8 text-primary" />
            </div>
            <h4 className="text-xl font-bold">Hecho a mano con amor</h4>
            <p className="text-muted-foreground text-sm">Cada patrón es trazado y probado por Anabel personalmente para asegurar la calidad.</p>
          </div>
          <div className="space-y-4">
            <div className="bg-secondary p-4 rounded-full w-fit mx-auto">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <h4 className="text-xl font-bold">Diseños Exclusivos</h4>
            <p className="text-muted-foreground text-sm">Los miembros acceden a ediciones limitadas nunca lanzadas en la tienda.</p>
          </div>
          <div className="space-y-4">
            <div className="bg-secondary p-4 rounded-full w-fit mx-auto">
              <Crown className="h-8 w-8 text-primary" />
            </div>
            <h4 className="text-xl font-bold">Soporte Prioritario</h4>
            <p className="text-muted-foreground text-sm">Línea directa con nuestras expertas para cualquier duda durante tu proyecto.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

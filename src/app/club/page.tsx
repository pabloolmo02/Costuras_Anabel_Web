'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { Product, firebaseClient, isPublished } from '@/lib/firebase';
import { collection, getDocs } from 'firebase/firestore';
import {
  CheckCircle, Crown, Heart, Sparkles,
  MessageCircle, Video, Tag, Download, Eye, BookOpen, Scissors, CreditCard, CalendarDays, AlertTriangle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import DiscountCodes from '@/components/DiscountCodes';

const benefits = [
  { icon: BookOpen,      text: '1 nuevo tutorial cada semana' },
  { icon: Download,      text: 'Acceso a patrones exclusivos de pago' },
  { icon: Eye,           text: 'Acceso anticipado — vosotras lo veis antes que nadie' },
  { icon: Sparkles,      text: 'Proyectos de accesorios, ropa de bebé y adultos' },
  { icon: Download,      text: 'Patrones en PDF para descargar' },
  { icon: Tag,           text: 'Descuentos en tiendas con las que trabajo' },
  { icon: MessageCircle, text: 'Respuesta inmediata a cualquier duda' },
  { icon: Heart,         text: 'Comunidad privada en WhatsApp' },
  { icon: Video,         text: 'Directos de costura' },
];

export default function Club() {
  const { user, login } = useAuth();
  const { toast } = useToast();
  const [clubPatterns, setClubPatterns] = useState<Product[]>([]);
  const [clubTutorials, setClubTutorials] = useState<Product[]>([]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const q = collection(firebaseClient.db, 'products');
        const snapshot = await getDocs(q);
        const products = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setClubPatterns(products.filter(p => p.category === 'pattern' && isPublished(p)));
        setClubTutorials(products.filter(p => p.category === 'tutorial' && isPublished(p)));
      } catch (err) {
        console.error('Error fetching club products:', err);
      }
    };
    fetchProducts();
  }, []);

  const [isLoading, setIsLoading] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);

  const [subscriptionInfo, setSubscriptionInfo] = useState<any>(null);
  const [isLoadingSub, setIsLoadingSub] = useState(true);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelStep, setCancelStep] = useState(1);

  // Cargar estado de la suscripción si es premium
  useEffect(() => {
    const fetchSubStatus = async () => {
      if (user?.isPremium) {
        try {
          const res = await fetch('/api/user/subscription-status', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: user.uid }),
          });
          if (res.ok) {
            const data = await res.json();
            setSubscriptionInfo(data);
          }
        } catch (err) {
          console.error('Error fetching sub status', err);
        }
      }
      setIsLoadingSub(false);
    };
    
    fetchSubStatus();
  }, [user]);

  const [showAllPatterns, setShowAllPatterns] = useState(false);
  const [showAllTutorials, setShowAllTutorials] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPatterns = clubPatterns.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()));
  const filteredTutorials = clubTutorials.filter(p => p.title.toLowerCase().includes(searchQuery.toLowerCase()));

  const handleJoin = async () => {
    if (!user) { login(); return; }
    
    // NOTA PARA LA USUARIA: 
    // Cuando crees el precio en tu Dashboard de Stripe, reemplaza este texto por el ID real (que empieza por price_...)
    // o añádelo en el archivo .env.local como NEXT_PUBLIC_STRIPE_CLUB_PRICE_ID.
    const STRIPE_CLUB_PRICE_ID = process.env.NEXT_PUBLIC_STRIPE_CLUB_PRICE_ID || 'price_TEMPORAL_A_RELLENAR';

    try {
      setIsLoading(true);
      
      if (STRIPE_CLUB_PRICE_ID === 'price_TEMPORAL_A_RELLENAR') {
         toast({
           title: 'Aviso de desarrollo',
           description: 'Falta configurar el Precio en Stripe. Configúralo más tarde.',
         });
         setIsLoading(false);
         return;
      }

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceId: STRIPE_CLUB_PRICE_ID,
          userId: user.uid,
          userEmail: user.email,
          mode: 'subscription', // O 'payment' si vas a hacer un pago único
        }),
      });
      
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url; // Nos lleva a la página oficial y segura de Stripe
      } else {
        throw new Error(data.error || 'No se pudo crear la sesión de pago');
      }
    } catch (error: any) {
      toast({
        title: 'Error de conexión',
        description: 'Hemos tenido un problema al conectar con Stripe. ' + error.message,
        variant: 'destructive',
      });
      setIsLoading(false);
    }
  };

  const handleOpenPortal = async () => {
    if (!subscriptionInfo?.customerId) return;
    try {
      setIsLoading(true);
      const res = await fetch('/api/create-portal-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ customerId: subscriptionInfo.customerId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else {
        throw new Error(data.error);
      }
    } catch (err: any) {
      toast({ title: 'Error', description: 'No pudimos abrir el portal de cliente. ' + err.message, variant: 'destructive' });
      setIsLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (!user) return;

    try {
      setIsCanceling(true);
      const res = await fetch('/api/cancel-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user.uid }),
      });
      
      const data = await res.json();
      if (res.ok) {
        toast({
          title: 'Suscripción cancelada',
          description: 'Tu suscripción no se renovará, pero mantendrás el acceso hasta el final de tu ciclo actual.',
        });
        setSubscriptionInfo((prev: any) => ({ ...prev, cancelAtPeriodEnd: true }));
        setShowCancelModal(false);
      } else {
        throw new Error(data.error || 'Error al cancelar la suscripción');
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsCanceling(false);
    }
  };

  return (
    <div className="w-full px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      {!user?.isPremium ? (
        <div className="max-w-xl mx-auto lg:max-w-3xl space-y-8 animate-in fade-in">
          {/* HEADER */}
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary
                            text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full">
              <Crown className="h-3 w-3 shrink-0" />
              <span>Membresía Exclusiva</span>
            </div>
            <h1 className="font-headline text-primary leading-tight text-[2rem] sm:text-4xl lg:text-5xl">
              El Club de Costura 🪡
            </h1>
            <p className="text-sm sm:text-base text-muted-foreground max-w-md mx-auto leading-relaxed">
              He creado este espacio exclusivo para vosotras donde cada semana compartiré un
              nuevo tutorial, descuentos y mucho más. Solo para las miembros del club 😊
            </p>
          </div>

          {/* TARJETA PRECIO */}
          <div className="bg-primary text-white rounded-2xl p-6 sm:p-8 shadow-xl space-y-6 relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-28 h-28 bg-white/5 rounded-full pointer-events-none" />
            <div className="absolute -bottom-10 -left-10 w-36 h-36 bg-white/5 rounded-full pointer-events-none" />

            <div className="relative z-10 space-y-1">
              <p className="text-[10px] sm:text-xs uppercase tracking-widest text-white/60 font-bold">
                Qué incluye la suscripción
              </p>
              <h2 className="text-xl sm:text-2xl font-headline text-white">Dedal de Oro</h2>
              <div className="text-3xl sm:text-4xl font-bold pt-1">
                7.99€{' '}
                <span className="text-base sm:text-lg font-normal text-white/60">/ mes</span>
              </div>
            </div>

            <ul className="relative z-10 grid grid-cols-1 md:grid-cols-2 gap-3">
              {benefits.map(({ text, icon: Icon }) => (
                <li key={text} className="flex items-start gap-2 text-sm">
                  <Icon className="h-4 w-4 text-white/70 mt-0.5 shrink-0" />
                  <span className="text-white/90 leading-snug">{text}</span>
                </li>
              ))}
            </ul>

            <div className="relative z-10 pt-2 border-t border-white/20">
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="relative flex items-center mt-0.5">
                  <input 
                    type="checkbox" 
                    className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-white/50 checked:border-white checked:bg-white transition-all"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                  />
                  <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-primary opacity-0 peer-checked:opacity-100">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3.5 w-3.5 font-bold" viewBox="0 0 20 20" fill="currentColor" stroke="currentColor" strokeWidth="1">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                </div>
                <span className="text-xs text-white/90 leading-relaxed">
                  Acepto los <Link href="/legal/terminos" className="underline font-bold" target="_blank">Términos</Link> y la suscripción recurrente. Consiento la pérdida del derecho de desistimiento al ser contenido digital.
                </span>
              </label>
            </div>

            <Button
              onClick={handleJoin}
              disabled={isLoading || !termsAccepted}
              className="relative z-10 w-full rounded-2xl bg-accent hover:bg-accent/90
                         border-none h-12 text-sm sm:text-base font-bold transition-all disabled:opacity-70">
              {isLoading ? 'Conectando con Stripe...' : 'Unirme al Club ahora →'}
            </Button>
          </div>

          {/* FRASE DE CIERRE */}
          <div className="text-center bg-primary/5 border border-primary/15 rounded-2xl p-5 sm:p-7 space-y-2">
            <Sparkles className="h-5 w-5 text-primary mx-auto" />
            <p className="text-sm sm:text-base font-medium text-primary leading-relaxed">
              Siéntete acompañada y feliz en mi club de costura online cosiendo y aprendiendo
              a tu ritmo, sin prisas ni preocupaciones.
            </p>
          </div>
        </div>
      ) : (
        <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in">
          {/* AREA PRIVADA: HEADER */}
          <div className="text-center space-y-3 mb-10">
            <h1 className="font-headline text-primary leading-tight text-[2rem] sm:text-4xl">
              Tu Área Privada del Club 👑
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Bienvenida a la zona exclusiva. Aquí tienes acceso a tus patrones VIP y todos los códigos de descuento de nuestras marcas amigas.
            </p>
          </div>

          <div className="max-w-2xl mx-auto mb-10">
             <div className="relative">
               <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                 <svg className="h-5 w-5 text-muted-foreground" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                   <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                 </svg>
               </div>
               <input
                 type="text"
                 placeholder="Buscar patrones y tutoriales..."
                 className="block w-full pl-10 pr-3 py-3 border border-border rounded-2xl leading-5 bg-white placeholder-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary sm:text-sm shadow-subtle"
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
               />
             </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* LADO IZQUIERDO: Descuentos y Comunidad */}
            <div className="lg:col-span-1 space-y-6">
               <details className="bg-white rounded-3xl shadow-subtle border border-primary/10 group cursor-pointer">
                 <summary className="p-6 font-bold flex items-center justify-between list-none">
                    <div className="flex items-center gap-2">
                      <Tag className="w-5 h-5 text-accent" /> 
                      <span className="text-xl">Descuentos Exclusivos</span>
                    </div>
                    <span className="text-primary group-open:rotate-180 transition-transform">▼</span>
                 </summary>
                 <div className="px-6 pb-6 pt-2 border-t border-primary/5 cursor-default">
                   <p className="text-sm text-muted-foreground mb-6">Usa estos códigos al hacer tu compra en nuestras tiendas asociadas para obtener tu beneficio.</p>
                   <DiscountCodes />
                 </div>
               </details>
               
               <div className="bg-primary/5 rounded-3xl p-6 border border-primary/10">
                 <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><MessageCircle className="w-5 h-5 text-primary" /> Comunidad VIP</h2>
                 <p className="text-sm text-muted-foreground mb-4">Recuerda entrar al grupo privado de WhatsApp donde resolvemos todas las dudas y compartimos avances.</p>
                 <Button asChild className="w-full rounded-2xl bg-[#25D366] hover:bg-[#1ebd5b]">
                   <a href="https://chat.whatsapp.com/D3f8wnzmFuGC3glR26C4m5?mode=gi_t" target="_blank" rel="noopener noreferrer">Ir al WhatsApp</a>
                 </Button>
               </div>

            </div>

            {/* LADO DERECHO: Patrones y Tutoriales */}
            <div className="lg:col-span-2 space-y-12">
               <div>
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b">
                   <h2 className="text-2xl font-bold flex items-center gap-2">
                     <Scissors className="w-6 h-6 text-primary" /> Patrones Desbloqueados
                   </h2>
                   <span className="text-accent text-xs font-bold w-max">
                     {clubPatterns.length} Incluidos en el Club
                   </span>
                 </div>
                 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-4">
                   {(showAllPatterns ? filteredPatterns : filteredPatterns.slice(0, 4)).map(product => (
                     <Link key={product.id} href={`/patrones/${product.id}`} className="group/card flex bg-white rounded-2xl overflow-hidden shadow-subtle hover:shadow-lg transition-all border border-transparent hover:border-primary/20">
                       <div className="relative w-1/3 aspect-[3/4] bg-muted">
                          <Image 
                            src={product.imageUrl || '/images/placeholder.jpg'} 
                            alt={product.title} 
                            fill 
                            className="object-cover"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                       </div>
                       <div className="p-4 flex flex-col justify-center w-2/3">
                          <h3 className="font-bold text-lg mb-1 leading-tight group-hover/card:text-primary transition-colors">{product.title}</h3>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{product.description}</p>
                          <span className="text-xs font-bold text-accent uppercase tracking-wider">Ver tutorial y PDF →</span>
                       </div>
                     </Link>
                   ))}
                   
                   {filteredPatterns.length === 0 && (
                     <div className="col-span-1 sm:col-span-2 text-center py-12 bg-secondary/30 rounded-2xl border border-dashed border-border text-muted-foreground flex flex-col items-center">
                       <Scissors className="w-8 h-8 opacity-20 mb-3" />
                       <p>Aún no hay patrones asignados al club.</p>
                     </div>
                   )}
                 </div>
                 
                 {filteredPatterns.length > 4 && (
                   <div className="flex justify-center mt-4">
                     <Button 
                       variant="outline" 
                       className="rounded-full shadow-sm hover:bg-primary hover:text-white transition-colors"
                       onClick={() => setShowAllPatterns(!showAllPatterns)}
                     >
                       {showAllPatterns ? 'Ocultar' : 'Ver todos'}
                     </Button>
                   </div>
                 )}
               </div>

               {/* TUTORIALES */}
               <div>
                 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b">
                   <h2 className="text-2xl font-bold flex items-center gap-2">
                     <BookOpen className="w-6 h-6 text-primary" /> Tutoriales del Club
                   </h2>
                   <span className="text-accent text-xs font-bold w-max">
                     {clubTutorials.length} Tutoriales
                   </span>
                 </div>
                 
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-4">
                   {(showAllTutorials ? filteredTutorials : filteredTutorials.slice(0, 4)).map(product => (
                     <Link key={product.id} href={`/patrones/${product.id}`} className="group/card flex bg-white rounded-2xl overflow-hidden shadow-subtle hover:shadow-lg transition-all border border-transparent hover:border-primary/20">
                       <div className="relative w-1/3 aspect-[3/4] bg-muted">
                          <Image 
                            src={product.imageUrl || '/images/placeholder.jpg'} 
                            alt={product.title} 
                            fill 
                            className="object-cover"
                            onError={(e) => { e.currentTarget.style.display = 'none'; }}
                          />
                       </div>
                       <div className="p-4 flex flex-col justify-center w-2/3">
                          <h3 className="font-bold text-lg mb-1 leading-tight group-hover/card:text-primary transition-colors">{product.title}</h3>
                          <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{product.description}</p>
                          <span className="text-xs font-bold text-accent uppercase tracking-wider">Ver tutorial →</span>
                       </div>
                     </Link>
                   ))}
                   
                   {filteredTutorials.length === 0 && (
                     <div className="col-span-1 sm:col-span-2 text-center py-12 bg-secondary/30 rounded-2xl border border-dashed border-border text-muted-foreground flex flex-col items-center">
                       <Video className="w-8 h-8 opacity-20 mb-3" />
                       <p>Aún no hay tutoriales asignados al club.</p>
                     </div>
                   )}
                 </div>

                 {filteredTutorials.length > 4 && (
                   <div className="flex justify-center mt-4">
                     <Button 
                       variant="outline" 
                       className="rounded-full shadow-sm hover:bg-primary hover:text-white transition-colors"
                       onClick={() => setShowAllTutorials(!showAllTutorials)}
                     >
                       {showAllTutorials ? 'Ocultar' : 'Ver todos'}
                     </Button>
                   </div>
                 )}
               </div>
            </div>
          </div>

          {/* Gestión de Suscripción (al final) */}
          <div className="bg-white rounded-3xl p-8 shadow-subtle border border-primary/10 lg:w-2/3 mx-auto mt-12">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-primary">Mi Suscripción</h2>
            
            {isLoadingSub ? (
              <p className="text-muted-foreground animate-pulse">Cargando datos de suscripción...</p>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between bg-secondary/20 p-5 rounded-2xl border border-secondary/50 gap-4">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">Estado actual</p>
                    {subscriptionInfo?.cancelAtPeriodEnd || user?.cancelAtPeriodEnd ? (
                      <span className="inline-flex items-center gap-1.5 text-amber-600 font-bold bg-amber-100 px-2.5 py-1 rounded-full text-sm">
                        <AlertTriangle className="w-4 h-4" /> Cancelada (Pendiente de cierre)
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-green-600 font-bold bg-green-100 px-2.5 py-1 rounded-full text-sm">
                        <CheckCircle className="w-4 h-4" /> Activa
                      </span>
                    )}
                  </div>
                  
                  {subscriptionInfo?.currentPeriodEnd && (
                    <div className="sm:text-right">
                      <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider mb-1">
                        {subscriptionInfo.cancelAtPeriodEnd ? 'Fin de acceso' : 'Próxima renovación'}
                      </p>
                      <p className="flex items-center sm:justify-end gap-1.5 font-medium text-gray-800">
                        <CalendarDays className="w-4 h-4 text-primary" />
                        {new Date(subscriptionInfo.currentPeriodEnd).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-border flex flex-col sm:flex-row items-center gap-4">
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2 mb-1">
                      <CreditCard className="w-4 h-4 text-primary" /> {subscriptionInfo?.cancelAtPeriodEnd || user?.cancelAtPeriodEnd ? 'Gestionar Reactivación' : 'Método de pago'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {subscriptionInfo?.cancelAtPeriodEnd || user?.cancelAtPeriodEnd 
                        ? 'Accede al portal seguro de Stripe si deseas reactivar tu suscripción o gestionar tus datos.' 
                        : 'Si tu tarjeta ha caducado o ha fallado el pago, actualízala desde el portal seguro de Stripe.'}
                    </p>
                  </div>
                  <Button 
                    onClick={handleOpenPortal} 
                    disabled={isLoading || !subscriptionInfo?.customerId}
                    className="w-full sm:w-auto rounded-2xl"
                  >
                    {isLoading ? 'Abriendo...' : (subscriptionInfo?.cancelAtPeriodEnd || user?.cancelAtPeriodEnd ? 'Portal de Stripe' : 'Cambiar Tarjeta')}
                  </Button>
                </div>

                {!subscriptionInfo?.cancelAtPeriodEnd && !user?.cancelAtPeriodEnd && (
                  <div className="pt-6 text-center">
                    <button 
                      onClick={() => { setShowCancelModal(true); setCancelStep(1); }}
                      className="text-xs text-muted-foreground hover:text-destructive underline underline-offset-4 transition-colors"
                    >
                      Quiero darme de baja
                    </button>
                  </div>
                )}
                
                {(subscriptionInfo?.cancelAtPeriodEnd || user?.cancelAtPeriodEnd) && (
                  <div className="pt-4 border-t border-border">
                    <p className="text-sm text-amber-700 bg-amber-50 p-4 rounded-xl border border-amber-200 leading-relaxed">
                      Has cancelado tu membresía. <strong>Podrás seguir disfrutando del Club hasta el {subscriptionInfo?.currentPeriodEnd ? new Date(subscriptionInfo.currentPeriodEnd).toLocaleDateString() : 'final de tu ciclo'}</strong>. Ese día perderás automáticamente el acceso a los patrones y tutoriales, y se te retirará del grupo de WhatsApp.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Cancelación Doble Confirmación */}
      {showCancelModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl relative">
            {cancelStep === 1 ? (
              <div className="space-y-6 text-center">
                <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">¿Segura que quieres irte?</h3>
                <p className="text-muted-foreground">
                  Perderás el acceso exclusivo a los <strong>directos, tutoriales semanales y la comunidad de WhatsApp</strong> el {subscriptionInfo?.currentPeriodEnd ? new Date(subscriptionInfo.currentPeriodEnd).toLocaleDateString() : 'final de tu mes'}.
                </p>
                <div className="flex flex-col gap-3 pt-4">
                  <Button onClick={() => setShowCancelModal(false)} className="rounded-2xl h-12 text-base">
                    No, me quedo en el Club
                  </Button>
                  <Button variant="ghost" onClick={() => setCancelStep(2)} className="rounded-2xl text-muted-foreground hover:text-destructive">
                    Sí, quiero continuar con la baja
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6 text-center">
                <div className="w-16 h-16 bg-destructive/10 text-destructive rounded-full flex items-center justify-center mx-auto mb-4">
                  <AlertTriangle className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Confirmación final</h3>
                <p className="text-muted-foreground">
                  Esta acción es irreversible. Se cancelará tu renovación automática inmediatamente.
                </p>
                <div className="flex flex-col gap-3 pt-4">
                  <Button 
                    variant="destructive" 
                    onClick={handleCancelSubscription} 
                    disabled={isCanceling}
                    className="rounded-2xl h-12 text-base"
                  >
                    {isCanceling ? 'Procesando...' : 'Confirmar Baja Definitiva'}
                  </Button>
                  <Button variant="ghost" onClick={() => setShowCancelModal(false)} disabled={isCanceling} className="rounded-2xl">
                    Cancelar proceso
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

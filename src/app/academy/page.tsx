
'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { firestore, Post } from '@/lib/firebase';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Lock, Play, PlayCircle, Star } from 'lucide-react';

export default function Academy() {
  const [posts, setPosts] = useState<Post[]>([]);
  const { user } = useAuth();

  useEffect(() => {
    firestore.getPosts().then(setPosts);
  }, []);

  const isPremium = user?.isPremium || false;

  return (
    <div className="container mx-auto px-4 py-12">
      <header className="mb-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-4 max-w-3xl">
            <div className="inline-flex items-center space-x-2 text-accent font-bold tracking-wider text-xs uppercase">
              <Star className="h-4 w-4" />
              <span>Centro de Aprendizaje</span>
            </div>
            <h1 className="text-5xl font-headline text-primary">Academia y Tutoriales</h1>
            <p className="text-lg text-muted-foreground">
              Domina tu arte con tutoriales en vídeo paso a paso. Desde conceptos básicos para principiantes hasta técnicas de alta costura.
            </p>
          </div>
          {!isPremium && (
            <div className="bg-secondary p-6 rounded-2xl border border-primary/10 max-w-sm">
              <h3 className="font-bold mb-2">¿Quieres acceso total?</h3>
              <p className="text-sm text-muted-foreground mb-4">Desbloquea tutoriales premium y patrones exclusivos con nuestra membresía.</p>
              <Button asChild className="w-full rounded-2xl" size="sm">
                <Link href="/club">Unirme al Club</Link>
              </Button>
            </div>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {posts.map((post) => (
          <div key={post.id} className="relative group">
            <Card className="rounded-2xl overflow-hidden border-none shadow-subtle group-hover:shadow-xl transition-all duration-300">
              <div className="relative aspect-video">
                <Image 
                  src={post.imageUrl || ''} 
                  alt={post.title} 
                  fill 
                  className="object-cover"
                />
                
                {/* Gatekeeping Overlay */}
                {post.isPremiumOnly && !isPremium ? (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-md flex flex-col items-center justify-center p-8 text-center text-white">
                    <div className="bg-white/20 p-4 rounded-full mb-4">
                      <Lock className="h-8 w-8" />
                    </div>
                    <h3 className="text-xl font-bold mb-2">Tutorial Premium</h3>
                    <p className="text-sm opacity-90 mb-6">Este contenido es exclusivo para miembros del Club.</p>
                    <Button asChild className="rounded-2xl px-8 bg-accent hover:bg-accent/90 border-none">
                      <Link href="/club">Unirme para Ver</Link>
                    </Button>
                  </div>
                ) : (
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-black/40 transition-colors flex items-center justify-center cursor-pointer">
                    <PlayCircle className="h-16 w-16 text-white opacity-80 group-hover:opacity-100 transition-opacity" />
                  </div>
                )}
                
                {post.isPremiumOnly && (
                  <div className="absolute top-4 right-4 bg-accent text-white px-3 py-1 rounded-full text-xs font-bold flex items-center">
                    <Star className="h-3 w-3 mr-1 fill-white" />
                    PREMIUM
                  </div>
                )}
              </div>
              <CardContent className="p-8">
                <h3 className="text-2xl font-bold mb-3">{post.title}</h3>
                <p className="text-muted-foreground mb-6">
                  {post.content}
                </p>
                <div className="flex items-center text-sm text-primary font-semibold">
                   {post.isPremiumOnly && !isPremium ? (
                      <span className="flex items-center text-muted-foreground italic"><Lock className="h-4 w-4 mr-2" /> Contenido bloqueado</span>
                   ) : (
                      <span className="flex items-center group-hover:underline"><Play className="h-4 w-4 mr-2" /> Ver Tutorial</span>
                   )}
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
      </div>
    </div>
  );
}

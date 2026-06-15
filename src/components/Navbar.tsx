
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { Button } from '@/components/ui/button';
import { ShoppingCart, User, Menu, X, LogIn, Crown } from 'lucide-react';
import { useState } from 'react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navLinks = [
  { href: '/patrones',    label: 'Patrones de pago' },
  { href: '/kits',        label: 'Kits de Costura y Artículos' },
  { href: '/club',    label: 'El Club de Costura', crown: true },
];

export default function Navbar() {
  const { user, login, logout } = useAuth();
  const { itemCount } = useCart();
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border bg-white/90 backdrop-blur-md">
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex h-14 sm:h-16 items-center justify-between gap-2">

          {/* Logo */}
          <Link href="/" className="shrink-0 flex items-center" onClick={() => setOpen(false)}>
            <span className="font-headline text-2xl sm:text-3xl text-primary">
              Costuras Anabel
            </span>
          </Link>

          {/* Desktop nav links */}
          <div className="hidden md:flex items-center gap-6 lg:gap-8">
            {navLinks.map(({ href, label, crown }) => (
              <Link key={href} href={href}
                className="text-sm font-medium text-foreground/80 hover:text-primary transition-colors flex items-center gap-1">
                {label}
                {crown && <Crown className="h-3 w-3 text-accent" />}
              </Link>
            ))}
          </div>

          {/* Right side: cart + user + hamburger */}
          <div className="flex items-center gap-1 sm:gap-2">
            {/* Cart */}
            <Link href="/cart" className="relative p-2 rounded-full hover:bg-secondary transition-colors" aria-label="Ver carrito">
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 w-4 items-center justify-center
                                 rounded-full bg-accent text-[9px] font-bold text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            {/* User (desktop only) */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="hidden sm:flex rounded-full bg-secondary h-8 w-8" aria-label="Menú de usuario">
                    <User className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-44">
                  <DropdownMenuItem className="font-medium text-sm truncate">{user.displayName}</DropdownMenuItem>
                  {user.isAdmin && <DropdownMenuItem asChild><Link href="/admin">Panel Admin</Link></DropdownMenuItem>}
                  <DropdownMenuItem onClick={logout} className="text-destructive">Cerrar Sesión</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={login} size="sm"
                className="hidden sm:flex rounded-2xl h-8 text-xs px-3">
                <LogIn className="mr-1.5 h-3.5 w-3.5" /> Acceder
              </Button>
            )}

            {/* Hamburger — only on mobile */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-secondary transition-colors"
              onClick={() => setOpen(o => !o)}
              aria-label="Abrir menú"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="md:hidden bg-white border-t border-border px-4 py-5 space-y-1 shadow-lg">
          {navLinks.map(({ href, label, crown }) => (
            <Link key={href} href={href}
              onClick={() => setOpen(false)}
              className="flex items-center justify-between w-full py-3 text-base font-medium
                         border-b border-border/40 last:border-0
                         text-foreground/80 hover:text-primary transition-colors">
              <span className="flex items-center gap-2">
                {label}
                {crown && <Crown className="h-3.5 w-3.5 text-accent" />}
              </span>
              <span className="text-xs text-muted-foreground">→</span>
            </Link>
          ))}

          {/* Auth in drawer */}
          <div className="pt-3">
            {user ? (
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground truncate">{user.displayName}</p>
                {user.isAdmin && (
                  <Button variant="outline" size="sm" className="w-full rounded-2xl" asChild>
                    <Link href="/admin" onClick={() => setOpen(false)}>Panel Admin</Link>
                  </Button>
                )}
                <Button variant="ghost" size="sm" className="w-full rounded-2xl text-destructive"
                  onClick={() => { logout(); setOpen(false); }}>
                  Cerrar Sesión
                </Button>
              </div>
            ) : (
              <Button onClick={() => { login(); setOpen(false); }} className="w-full rounded-2xl h-11 text-sm font-bold">
                <LogIn className="mr-2 h-4 w-4" /> Acceder / Registrarse
              </Button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

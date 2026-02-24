
'use client';

import Link from 'next/link';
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

export default function Navbar() {
  const { user, login, logout } = useAuth();
  const { itemCount } = useCart();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/80 backdrop-blur-md">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-headline text-2xl text-primary md:text-3xl">Costuras Anabel</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex md:items-center md:space-x-8">
            <Link href="/shop" className="text-sm font-medium hover:text-primary transition-colors">Tienda</Link>
            <Link href="/academy" className="text-sm font-medium hover:text-primary transition-colors">Academia</Link>
            <Link href="/club" className="text-sm font-medium flex items-center hover:text-primary transition-colors">
              El Club <Crown className="ml-1 h-3 w-3 text-accent" />
            </Link>
          </div>

          {/* User Actions */}
          <div className="flex items-center space-x-4">
            <Link href="/cart" className="relative p-2 hover:bg-secondary rounded-full transition-colors">
              <ShoppingCart className="h-5 w-5" />
              {itemCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-accent text-[10px] text-white">
                  {itemCount}
                </span>
              )}
            </Link>

            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full bg-secondary">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem className="font-medium">{user.displayName}</DropdownMenuItem>
                  <DropdownMenuItem asChild><Link href="/admin">Panel Admin</Link></DropdownMenuItem>
                  <DropdownMenuItem onClick={logout} className="text-destructive">Cerrar Sesión</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button onClick={login} size="sm" className="hidden sm:flex rounded-2xl">
                <LogIn className="mr-2 h-4 w-4" /> Acceder
              </Button>
            )}

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-background border-b px-4 py-4 space-y-4">
          <Link href="/shop" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>Tienda</Link>
          <Link href="/academy" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>Academia</Link>
          <Link href="/club" className="block text-lg font-medium" onClick={() => setIsMenuOpen(false)}>El Club</Link>
          {!user && (
            <Button onClick={login} className="w-full rounded-2xl">Acceder con Google</Button>
          )}
        </div>
      )}
    </nav>
  );
}

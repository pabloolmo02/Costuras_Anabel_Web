'use client';

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { LogIn, UserPlus, Mail, Lock, Eye, EyeOff, AlertCircle, Scissors } from 'lucide-react';

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string, name: string) => Promise<void>;
  onGoogleSignIn: () => Promise<void>;
  onPasswordReset: (email: string) => Promise<void>;
}

export default function AuthModal({
  open,
  onOpenChange,
  onEmailSignIn,
  onEmailSignUp,
  onGoogleSignIn,
  onPasswordReset,
}: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const reset = () => {
    setEmail('');
    setPassword('');
    setName('');
    setError('');
    setSuccessMsg('');
    setLoading(false);
    setShowPass(false);
  };

  const switchMode = (m: 'login' | 'register') => {
    setMode(m);
    setError('');
    setSuccessMsg('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!email || !password) { setError('Por favor, rellena todos los campos.'); return; }
    if (password.length < 6) { setError('La contraseña debe tener al menos 6 caracteres.'); return; }
    if (mode === 'register' && !name.trim()) { setError('Por favor, escribe tu nombre.'); return; }

    setLoading(true);
    try {
      if (mode === 'login') {
        await onEmailSignIn(email, password);
      } else {
        await onEmailSignUp(email, password, name.trim());
      }
      reset();
      onOpenChange(false);
    } catch (err: any) {
      const code = err?.code || '';
      if (code === 'auth/user-not-found' || code === 'auth/wrong-password' || code === 'auth/invalid-credential') {
        setError('El email o la contraseña no son correctos.');
      } else if (code === 'auth/email-already-in-use') {
        setError('Este email ya está registrado. ¿Quieres iniciar sesión?');
      } else if (code === 'auth/invalid-email') {
        setError('El formato del email no es válido.');
      } else if (code === 'auth/too-many-requests') {
        setError('Demasiados intentos. Espera un momento e inténtalo de nuevo.');
      } else {
        setError('Ha ocurrido un error. Por favor, inténtalo de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    try {
      await onGoogleSignIn();
      reset();
      onOpenChange(false);
    } catch (err: any) {
      if (err?.code !== 'auth/popup-closed-by-user') {
        setError('No se pudo conectar con Google. Inténtalo de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    setError('');
    setSuccessMsg('');
    if (!email) {
      setError('Por favor, introduce tu email para recuperar la contraseña.');
      return;
    }
    setLoading(true);
    try {
      await onPasswordReset(email);
      setSuccessMsg('Te hemos enviado un email con las instrucciones para recuperar tu contraseña.');
    } catch (err: any) {
      if (err?.code === 'auth/user-not-found') {
        setError('No hay ninguna cuenta con este email.');
      } else {
        setError('No se pudo enviar el correo de recuperación. Inténtalo de nuevo.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => { if (!o) reset(); onOpenChange(o); }}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden rounded-3xl border-0 shadow-2xl">
        
        {/* Header decorativo */}
        <div className="bg-primary px-8 pt-8 pb-6 text-white relative overflow-hidden">
          <div className="absolute -top-6 -right-6 w-24 h-24 bg-white/10 rounded-full" />
          <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/5 rounded-full" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-3">
              <Scissors className="h-5 w-5 text-white/80" />
              <span className="text-xs uppercase tracking-widest font-bold text-white/70">Costuras Anabel</span>
            </div>
            <DialogTitle className="text-2xl font-headline text-white">
              {mode === 'login' ? 'Bienvenida de nuevo 👋' : 'Crea tu cuenta ✨'}
            </DialogTitle>
            <p className="text-sm text-white/70 mt-1">
              {mode === 'login'
                ? 'Accede a tus patrones y tutoriales'
                : 'Únete a la comunidad de costura'}
            </p>
          </div>
        </div>

        <div className="px-8 py-6 space-y-5">

          {/* Tabs Login / Registro */}
          <div className="flex bg-secondary rounded-2xl p-1">
            <button
              onClick={() => switchMode('login')}
              className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all ${
                mode === 'login'
                  ? 'bg-white shadow-sm text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LogIn className="inline h-3.5 w-3.5 mr-1.5" />
              Iniciar Sesión
            </button>
            <button
              onClick={() => switchMode('register')}
              className={`flex-1 py-2 text-sm font-semibold rounded-xl transition-all ${
                mode === 'register'
                  ? 'bg-white shadow-sm text-primary'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <UserPlus className="inline h-3.5 w-3.5 mr-1.5" />
              Crear Cuenta
            </button>
          </div>

          {/* Formulario */}
          <form onSubmit={handleSubmit} className="space-y-3">
            {mode === 'register' && (
              <div className="relative">
                <input
                  type="text"
                  placeholder="Tu nombre"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full h-11 pl-4 pr-4 rounded-xl border border-border bg-background text-sm
                             focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary
                             transition-all placeholder:text-muted-foreground"
                  disabled={loading}
                />
              </div>
            )}

            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="email"
                placeholder="tu@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-background text-sm
                           focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary
                           transition-all placeholder:text-muted-foreground"
                disabled={loading}
                autoComplete="email"
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type={showPass ? 'text' : 'password'}
                placeholder="Contraseña"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full h-11 pl-10 pr-10 rounded-xl border border-border bg-background text-sm
                           focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary
                           transition-all placeholder:text-muted-foreground"
                disabled={loading}
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPass(v => !v)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                tabIndex={-1}
              >
                {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {mode === 'login' && (
              <div className="flex justify-end mt-1">
                <button
                  type="button"
                  onClick={handlePasswordReset}
                  className="text-xs text-primary hover:underline font-medium"
                >
                  ¿Has olvidado tu contraseña?
                </button>
              </div>
            )}

            {/* Mensajes */}
            {successMsg && (
              <div className="flex items-start gap-2 bg-green-50 text-green-700 text-xs rounded-xl p-3">
                <Scissors className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}
            {error && (
              <div className="flex items-start gap-2 bg-destructive/10 text-destructive text-xs rounded-xl p-3">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              disabled={loading}
              className="w-full h-11 rounded-xl font-bold text-sm bg-primary hover:bg-primary/90 transition-all"
            >
              {loading
                ? 'Un momento...'
                : mode === 'login'
                ? '→ Entrar a mi cuenta'
                : '→ Crear cuenta gratis'}
            </Button>
          </form>

          {/* Divisor */}
          <div className="flex items-center gap-3">
            <div className="flex-1 h-px bg-border" />
            <span className="text-xs text-muted-foreground font-medium">o continúa con</span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Google */}
          <button
            onClick={handleGoogle}
            disabled={loading}
            className="w-full h-11 rounded-xl border border-border bg-white hover:bg-secondary/50
                       flex items-center justify-center gap-3 text-sm font-semibold text-foreground
                       transition-all hover:shadow-sm disabled:opacity-60"
          >
            {/* Google icon SVG */}
            <svg viewBox="0 0 24 24" className="h-4 w-4" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            Continuar con Google
          </button>

          <p className="text-center text-[10px] text-muted-foreground pb-1">
            Al acceder aceptas nuestros términos de servicio y política de privacidad.
          </p>

        </div>
      </DialogContent>
    </Dialog>
  );
}

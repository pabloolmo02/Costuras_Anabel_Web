import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Variables de entorno de Stripe incompletas. Asegúrate de añadir STRIPE_SECRET_KEY en .env.local');
}

// Inicializamos la instancia del servidor de Stripe
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  // @ts-ignore - Algunas versiones antiguas de tipeo de Stripe se quejan, pero esto es seguro.
  apiVersion: '2023-10-16', // Usar una versión de API estable
  appInfo: {
    name: 'Costuras Anabel Club',
    version: '0.1.0'
  }
});

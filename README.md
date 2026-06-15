<div align="center">
  <img src="https://raw.githubusercontent.com/lucide-icons/lucide/main/icons/scissors.svg" width="80" height="80" alt="Costuras Anabel Logo" />
  <h1 align="center">Costuras Anabel</h1>
  
  <p align="center">
    <a href="https://www.youtube.com/channel/UCKuIl9AeoGXB3dhaYiQWLlQ" target="_blank">
      <img src="https://img.shields.io/badge/YouTube-FF0000?style=for-the-badge&logo=youtube&logoColor=white" alt="YouTube" />
    </a>
    <a href="https://www.instagram.com/costuras_anabel_diy/" target="_blank">
      <img src="https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white" alt="Instagram" />
    </a>
  </p>

  <p align="center">
    <strong>Plataforma integral de suscripción y tienda online para la comunidad de +90.000 seguidoras de Costuras Anabel.</strong>
  </p>
</div>

---

## 🧵 Sobre el Proyecto

Este proyecto nació con el objetivo de monetizar y profesionalizar a la increíble comunidad de más de **90.000 seguidoras** del canal de YouTube de [Costuras Anabel diy](https://www.youtube.com/channel/UCKuIl9AeoGXB3dhaYiQWLlQ). 

Para lograrlo, se ha diseñado y construido desde cero una aplicación web moderna con **Next.js 15 (App Router)** que actúa como un **híbrido entre un e-commerce y una plataforma de membresía (Membership Site)**. La web está diseñada para ser extremadamente fácil de usar, pensando en un público objetivo que prioriza la accesibilidad y la sencillez desde dispositivos móviles.

## 👑 El Club de Costura (Membresía)

El pilar central del modelo de negocio es **El Club de Costura**, un sistema de suscripción recurrente automatizado que ofrece:

- **Ingresos Recurrentes Seguros:** Facturación mensual automática mediante Stripe Billing.
- **Doble Blindaje de Suscripciones:** Lógica de prevención de cobros duplicados y perfiles "fantasma" para evitar que usuarias despistadas se suscriban dos veces.
- **Área Privada Exclusiva:** Zona restringida donde las socias pueden acceder a tutoriales semanales en vídeo, descargar patrones en PDF y consultar códigos de descuento de tiendas amigas.
- **Periodo de Gracia (Grace Period):** Si falla la tarjeta de una clienta, el sistema no corta el acceso de golpe, sino que mantiene el estado premium temporalmente mientras Stripe gestiona los reintentos automáticos (Dunning) y avisa por email a la usuaria.

## ✨ E-Commerce y Administración

Además del club, la web funciona como una tienda completa e independiente administrada al 100% por Anabel desde su propio móvil:

- **🛍️ Venta Mixta:** Permite vender **Productos Digitales** (patrones PDF de descarga inmediata) y **Productos Físicos** (Kits de costura con control de stock y tallas) en el mismo carrito.
- **💳 Checkout Dinámico:** Integración nativa con **Stripe Checkout** que detecta automáticamente si el usuario está comprando una suscripción recurrente, un producto suelto, o ambos a la vez (Apple Pay y Google Pay soportados).
- **🛠️ Super-Panel de Control (Admin):** 
  - Gestión de altas y bajas de productos desde el móvil subiendo fotos directamente.
  - **Buscador de Clientas:** Permite buscar a cualquier clienta por email, ver su estado de pagos y gestionar su cuenta.
  - **Botones Mágicos:** Herramientas para que Anabel pueda _regalar_ un patrón a una clienta concreta con un solo clic, o _activar/revocar_ el acceso al Club de forma manual (ideal para pagos por Bizum o transferencia).
- **📧 Correos Automáticos:** Cuando alguien compra un producto físico, un webhook de Stripe dispara un evento en Cloud Functions que usa la **API de Resend** para mandarle automáticamente a Anabel un correo con los datos de envío y la confirmación de compra.

## 🚀 Tecnologías Utilizadas

- **Frontend:** [Next.js 15](https://nextjs.org/) (React), [Tailwind CSS](https://tailwindcss.com/), [Shadcn UI](https://ui.shadcn.com/), Lucide Icons.
- **Backend (BaaS):** [Firebase](https://firebase.google.com/) (Firestore, Auth, Storage, Cloud Functions con Firebase Web Frameworks).
- **Pagos & Suscripciones:** [Stripe](https://stripe.com/es) (Stripe Checkout, Webhooks y Customer Portal).
- **Emails:** [Resend API](https://resend.com/).
- **Despliegue:** Firebase Hosting (Server-Side Rendering activado).

## 🔐 Seguridad y Privacidad

Por motivos de seguridad, las claves de las APIs no se incluyen en este repositorio. Están listadas en el archivo `.gitignore` (`.env` y `.env.local`). 

Para desplegar este proyecto localmente, necesitarás crear un archivo `.env.local` con las siguientes variables:
```env
NEXT_PUBLIC_FIREBASE_API_KEY="..."
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN="..."
NEXT_PUBLIC_FIREBASE_PROJECT_ID="..."
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET="..."
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID="..."
NEXT_PUBLIC_FIREBASE_APP_ID="..."

FIREBASE_ADMIN_PRIVATE_KEY="..."
FIREBASE_ADMIN_CLIENT_EMAIL="..."

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="..."
STRIPE_SECRET_KEY="..."
STRIPE_WEBHOOK_SECRET="..."

RESEND_API_KEY="..."
```

---
*Hecho a medida con 💛 para la comunidad de Costuras Anabel.*

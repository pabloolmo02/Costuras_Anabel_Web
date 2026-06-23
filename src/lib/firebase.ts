import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, getDocs, doc, getDoc } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID
};

const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export interface User {
  uid: string;
  email: string;
  displayName: string;
  isPremium: boolean;
  isAdmin?: boolean;
  purchasedPatterns: string[];
  stripeSubscriptionId?: string;
  stripeCustomerId?: string;
  cancelAtPeriodEnd?: boolean;
}

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  category: 'pattern' | 'course' | 'tutorial' | 'kit' | 'article';
  stock?: number;
  fecha_publicacion?: string;
  imageUrl: string;
  additionalImages?: string[];
  fileUrl: string;
  fileUrls?: string[];
  videoUrls?: string[];
  isClubIncluded?: boolean;
  isCustomizable?: boolean;
}

export const isPublished = (product: Product): boolean => {
  if (!product.fecha_publicacion) return true;
  return new Date(product.fecha_publicacion) <= new Date();
};

export const firebaseClient = { auth, db };
export { auth };

export interface DiscountStore {
  id: string;
  name: string;
  codes: { label: string; code: string }[];
}

export const firestore = {
  getProducts: async (): Promise<Product[]> => {
    const snapshot = await getDocs(collection(db, 'products'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
  },
  getProduct: async (id: string): Promise<Product | null> => {
    const docRef = doc(db, 'products', id);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as Product;
    }
    return null;
  },
  getDiscountCodes: async (): Promise<DiscountStore[]> => {
    const snapshot = await getDocs(collection(db, 'discountCodes'));
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as DiscountStore));
  }
};

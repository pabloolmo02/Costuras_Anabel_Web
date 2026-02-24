
import { PlaceHolderImages } from './placeholder-images';

// Mock types
export interface User {
  uid: string;
  email: string;
  displayName: string;
  isPremium: boolean;
  purchasedPatterns: string[];
}

export interface Product {
  id: string;
  title: string;
  price: number;
  description: string;
  category: 'pattern' | 'course';
  imageUrl: string;
  fileUrl: string;
}

export interface Post {
  id: string;
  title: string;
  content: string;
  videoUrl: string;
  isPremiumOnly: boolean;
  imageUrl?: string;
}

// Initial Mock Data
const MOCK_PRODUCTS: Product[] = [
  {
    id: 'pat-001',
    title: 'Vestido de Verano Floral',
    price: 12.90,
    description: 'Un patrón de vestido veraniego romántico con mangas abullonadas.',
    category: 'pattern',
    imageUrl: PlaceHolderImages.find(i => i.id === 'pattern-dress')?.imageUrl || '',
    fileUrl: '#'
  },
  {
    id: 'pat-002',
    title: 'Falda Vintage en A',
    price: 9.50,
    description: 'Patrón clásico de falda de talle alto.',
    category: 'pattern',
    imageUrl: PlaceHolderImages.find(i => i.id === 'pattern-skirt')?.imageUrl || '',
    fileUrl: '#'
  },
  {
    id: 'course-001',
    title: 'Fundamentos de Costura',
    price: 49.00,
    description: 'Aprende desde cómo enhebrar la máquina hasta confeccionar tu primera prenda.',
    category: 'course',
    imageUrl: PlaceHolderImages.find(i => i.id === 'course-beginner')?.imageUrl || '',
    fileUrl: '#'
  }
];

const MOCK_POSTS: Post[] = [
  {
    id: 'post-001',
    title: 'Cómo enhebrar tu máquina',
    content: 'Tutorial sobre los conceptos básicos de la máquina de coser.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    isPremiumOnly: false,
    imageUrl: PlaceHolderImages.find(i => i.id === 'course-beginner')?.imageUrl
  },
  {
    id: 'post-002',
    title: 'Costuras Francesas Avanzadas',
    content: 'Dominando acabados de alta gama.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    isPremiumOnly: true,
    imageUrl: PlaceHolderImages.find(i => i.id === 'course-advanced')?.imageUrl
  }
];

// Mock Service Functions
export const firebaseAuth = {
  signInWithGoogle: async (): Promise<User> => {
    return {
      uid: 'user-123',
      email: 'anabel.fan@example.com',
      displayName: 'Entusiasta de la Costura',
      isPremium: false,
      purchasedPatterns: []
    };
  },
  signOut: async () => {
    return true;
  }
};

export const firestore = {
  getProducts: async (): Promise<Product[]> => {
    return MOCK_PRODUCTS;
  },
  getPosts: async (): Promise<Post[]> => {
    return MOCK_POSTS;
  },
  updateUserPremiumStatus: async (uid: string, status: boolean) => {
    console.log(`Actualizando premium para ${uid} a ${status}`);
    return true;
  }
};

export const storage = {
  uploadFile: async (file: File) => {
    console.log('Subiendo...', file.name);
    return `https://storage.mock/${file.name}`;
  }
};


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
    title: 'Floral Summer Dress',
    price: 12.90,
    description: 'A romantic summer dress pattern with puff sleeves.',
    category: 'pattern',
    imageUrl: PlaceHolderImages.find(i => i.id === 'pattern-dress')?.imageUrl || '',
    fileUrl: '#'
  },
  {
    id: 'pat-002',
    title: 'Vintage A-Line Skirt',
    price: 9.50,
    description: 'Classic high-waisted skirt pattern.',
    category: 'pattern',
    imageUrl: PlaceHolderImages.find(i => i.id === 'pattern-skirt')?.imageUrl || '',
    fileUrl: '#'
  },
  {
    id: 'course-001',
    title: 'Sewing Fundamentals',
    price: 49.00,
    description: 'Learn everything from threading a machine to your first garment.',
    category: 'course',
    imageUrl: PlaceHolderImages.find(i => i.id === 'course-beginner')?.imageUrl || '',
    fileUrl: '#'
  }
];

const MOCK_POSTS: Post[] = [
  {
    id: 'post-001',
    title: 'How to thread your machine',
    content: 'Tutorial on machine basics.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    isPremiumOnly: false,
    imageUrl: PlaceHolderImages.find(i => i.id === 'course-beginner')?.imageUrl
  },
  {
    id: 'post-002',
    title: 'Advanced French Seams',
    content: 'Mastering high-end finishes.',
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    isPremiumOnly: true,
    imageUrl: PlaceHolderImages.find(i => i.id === 'course-advanced')?.imageUrl
  }
];

// Mock Service Functions
export const firebaseAuth = {
  signInWithGoogle: async (): Promise<User> => {
    // In real SDK: await signInWithPopup(auth, provider);
    return {
      uid: 'user-123',
      email: 'anabel.fan@example.com',
      displayName: 'Sewing Enthusiast',
      isPremium: false,
      purchasedPatterns: []
    };
  },
  signOut: async () => {
    // In real SDK: await signOut(auth);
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
    console.log(`Updating premium for ${uid} to ${status}`);
    return true;
  }
};

export const storage = {
  uploadFile: async (file: File) => {
    console.log('Uploading...', file.name);
    return `https://storage.mock/${file.name}`;
  }
};

import { firestore } from '@/lib/firebase';

export async function generateStaticParams() {
  const products = await firestore.getProducts();
  return products.map((product) => ({
    id: product.id,
  }));
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}

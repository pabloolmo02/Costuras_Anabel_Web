import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AlertCircle, ArrowLeft } from 'lucide-react';

export default function ClubCancelPage() {
  return (
    <div className="w-full min-h-[70vh] flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6 bg-white p-8 rounded-3xl shadow-sm border border-primary/10">
        <div className="mx-auto w-16 h-16 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-4">
          <AlertCircle className="w-10 h-10" />
        </div>
        
        <h1 className="font-headline text-3xl text-primary">Pago Cancelado</h1>
        
        <p className="text-muted-foreground pb-4">
          El proceso de pago ha sido cancelado o no ha podido completarse de forma segura. No se ha realizado ningún cobro en tu cuenta.
        </p>

        <Link href="/club">
          <Button variant="outline" className="w-full rounded-2xl h-12 text-base border-primary/20 hover:bg-primary/5">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver a intentarlo
          </Button>
        </Link>
      </div>
    </div>
  );
}

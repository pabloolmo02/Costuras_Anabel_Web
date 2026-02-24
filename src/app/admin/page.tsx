
'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { storage } from '@/lib/firebase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Upload, Plus, FileText, CheckCircle2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Admin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isUploading, setIsUploading] = useState(false);
  const [success, setSuccess] = useState(false);

  // In real app, we would use a more robust form library
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    // Simulate API call
    setTimeout(() => {
      setIsUploading(false);
      setSuccess(true);
      toast({
        title: "Producto creado",
        description: "El nuevo patrón ha sido añadido a la tienda.",
      });
    }, 2000);
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p>Debes iniciar sesión como administrador para ver esta página.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-headline text-primary mb-2">Panel de Control</h1>
          <p className="text-muted-foreground">Gestiona tus patrones, contenido de la academia y usuarios.</p>
        </div>
        <div className="bg-secondary/50 px-4 py-2 rounded-full text-xs font-bold text-primary flex items-center">
          <Plus className="mr-2 h-4 w-4" /> NUEVO CONTENIDO
        </div>
      </div>

      <div className="bg-white rounded-2xl p-8 shadow-subtle">
        {success ? (
          <div className="text-center py-12">
            <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold mb-4">¡Subido con éxito!</h2>
            <p className="text-muted-foreground mb-8">El contenido ya está disponible en la tienda.</p>
            <Button onClick={() => setSuccess(false)} variant="outline" className="rounded-2xl">
              Añadir otro artículo
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <h2 className="text-2xl font-bold flex items-center">
              <FileText className="mr-3 h-6 w-6 text-primary" /> Subir Nuevo Patrón
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Título del Patrón</Label>
                  <Input id="title" placeholder="ej. Vestido Envolvente de Seda" className="rounded-xl" required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="price">Precio (€)</Label>
                  <Input id="price" type="number" step="0.01" placeholder="12.00" className="rounded-xl" required />
                </div>

                <div className="space-y-2">
                  <Label>Categoría</Label>
                  <RadioGroup defaultValue="pattern" className="flex space-x-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pattern" id="cat-pattern" />
                      <Label htmlFor="cat-pattern">Patrón</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="course" id="cat-course" />
                      <Label htmlFor="cat-course">Curso</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">Descripción Corta</Label>
                  <Textarea id="description" placeholder="Texto de marketing para el artículo..." className="rounded-xl min-h-[120px]" required />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t">
              <div className="space-y-4">
                <Label>Imagen de Portada</Label>
                <div className="border-2 border-dashed border-muted rounded-2xl p-8 text-center hover:bg-secondary/20 cursor-pointer transition-colors">
                  <Upload className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium">Haz clic para subir o arrastra aquí</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG hasta 10MB</p>
                </div>
              </div>
              <div className="space-y-4">
                <Label>Archivo PDF del Patrón</Label>
                <div className="border-2 border-dashed border-muted rounded-2xl p-8 text-center hover:bg-secondary/20 cursor-pointer transition-colors">
                  <FileText className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium">Sube instrucciones y patrones</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF hasta 50MB</p>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t flex justify-end">
              <Button type="submit" disabled={isUploading} className="rounded-2xl px-12 h-12">
                {isUploading ? 'Guardando...' : 'Publicar Artículo'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

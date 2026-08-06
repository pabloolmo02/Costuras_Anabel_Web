'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { firestore, Product, DiscountStore, firebaseClient } from '@/lib/firebase';
import { collection, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, getStorage } from 'firebase/storage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Plus, FileText, CheckCircle2, Trash2, Edit, Tag, Scissors, Users, Copy, Search } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import imageCompression from 'browser-image-compression';
import Image from 'next/image';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

export default function AdminPanel() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState('products');
  const [loading, setLoading] = useState(true);

  // Data states
  const [products, setProducts] = useState<Product[]>([]);
  const [discountStores, setDiscountStores] = useState<DiscountStore[]>([]);
  const [canceledUsers, setCanceledUsers] = useState<any[]>([]);
  const [loadingCanceled, setLoadingCanceled] = useState(false);

  // Form states
  const [isUploading, setIsUploading] = useState(false);
  
  const [productId, setProductId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('0');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<'pattern' | 'tutorial' | 'kit' | 'article'>('pattern');
  const [stock, setStock] = useState('0');
  const [fechaPublicacion, setFechaPublicacion] = useState('');

  const [fileUrl, setFileUrl] = useState('');
  const [fileUrls, setFileUrls] = useState<string[]>(['']);
  const [isClubIncluded, setIsClubIncluded] = useState(false);
  const [isCustomizable, setIsCustomizable] = useState(false);

  const [videoUrls, setVideoUrls] = useState<string[]>(['']);
  const [images, setImages] = useState<{ id: string, file?: File, url?: string, isCover: boolean }[]>([]);

  // Discount states
  const [storeId, setStoreId] = useState<string | null>(null);
  const [storeName, setStoreName] = useState('');
  const [storeCodes, setStoreCodes] = useState<{label: string, code: string}[]>([{ label: '', code: '' }]);

  // Database states
  const [searchEmail, setSearchEmail] = useState('');
  const [foundUser, setFoundUser] = useState<any>(null);
  const [isSearchingUser, setIsSearchingUser] = useState(false);
  const [selectedPatternToAdd, setSelectedPatternToAdd] = useState('');
  const [isUpdatingUser, setIsUpdatingUser] = useState(false);

  // Accounting states
  const [acctStartDate, setAcctStartDate] = useState('');
  const [acctEndDate, setAcctEndDate] = useState('');
  const [isDownloadingPdfs, setIsDownloadingPdfs] = useState(false);
  const [isDownloadingCsv, setIsDownloadingCsv] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  const handleDownloadInvoices = async () => {
    if (!acctStartDate || !acctEndDate) {
      toast({ title: 'Error', description: 'Selecciona fecha de inicio y fin', variant: 'destructive' });
      return;
    }
    setIsDownloadingPdfs(true);
    setDownloadProgress(0);
    try {
      const res = await fetch(`/api/admin/accounting/invoices?startDate=${acctStartDate}&endDate=${acctEndDate}`);
      const data = await res.json();
      if (data.error) throw new Error(data.error);

      const zip = new JSZip();
      const invoices = data.invoices || [];
      
      for (let i = 0; i < invoices.length; i++) {
        const inv = invoices[i];
        setDownloadProgress(Math.round(((i + 1) / invoices.length) * 100));
        try {
          const pdfRes = await fetch(`/api/admin/accounting/download-pdf?url=${encodeURIComponent(inv.pdfUrl)}`);
          if (!pdfRes.ok) throw new Error('Proxy falló HTTP ' + pdfRes.status);
          const blob = await pdfRes.blob();
          zip.file(`${inv.number}.pdf`.replace(/\//g, '-'), blob);
        } catch (e) {
          console.error(`Error downloading PDF ${inv.number}`, e);
        }
      }

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `facturas_${acctStartDate}_al_${acctEndDate}.zip`);
      toast({ title: 'Éxito', description: 'Facturas descargadas correctamente' });
    } catch (err: any) {
      toast({ title: 'Error', description: err.message, variant: 'destructive' });
    } finally {
      setIsDownloadingPdfs(false);
      setDownloadProgress(0);
    }
  };

  useEffect(() => {
    if (user?.isAdmin) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setLoading(true);
    const [p, d] = await Promise.all([
      firestore.getProducts(),
      firestore.getDiscountCodes()
    ]);
    setProducts(p);
    setDiscountStores(d);
    setLoading(false);
  };

  const loadCanceledUsers = async () => {
    if (!user) return;
    setLoadingCanceled(true);
    try {
      const token = await firebaseClient.auth.currentUser?.getIdToken();
      const res = await fetch('/api/admin/canceled-subscriptions', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCanceledUsers(data);
      } else {
        toast({ title: 'Error', description: 'No se pudieron cargar las bajas', variant: 'destructive' });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingCanceled(false);
    }
  };

  // Cargar bajas cuando se cambie a esa pestaña
  useEffect(() => {
    if (activeTab === 'users' && canceledUsers.length === 0) {
      loadCanceledUsers();
    }
  }, [activeTab]);

  if (!user || !user.isAdmin) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p>Acceso denegado. Solo administradores pueden ver esta página.</p>
      </div>
    );
  }

  const resetForm = () => {
    setProductId(null);
    setTitle('');
    setPrice('0');
    setDescription('');
    setCategory('pattern');
    setStock('0');
    setFechaPublicacion('');
    setFileUrl('');
    setFileUrls(['']);
    setIsClubIncluded(false);
    setIsCustomizable(false);
    setVideoUrls(['']);
    setImages([]);
  };

  const handleEditProduct = (p: Product) => {
    setProductId(p.id);
    setTitle(p.title);
    setPrice((p.price ?? 0).toString());
    setDescription(p.description || '');
    setCategory(p.category as 'pattern' | 'tutorial' | 'kit' | 'article');
    setStock(p.stock != null ? p.stock.toString() : '0');
    setFechaPublicacion(p.fecha_publicacion ? new Date(new Date(p.fecha_publicacion).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '');
    setFileUrl(p.fileUrl || '');
    setFileUrls(p.fileUrls && p.fileUrls.length > 0 ? p.fileUrls : [p.fileUrl || '']);
    setIsClubIncluded(p.isClubIncluded || false);
    setIsCustomizable(p.isCustomizable || false);
    setVideoUrls(p.videoUrls && p.videoUrls.length > 0 ? p.videoUrls : ['']);
    
    const editImages: { id: string, url: string, isCover: boolean }[] = [];
    if (p.imageUrl) editImages.push({ id: Math.random().toString(), url: p.imageUrl, isCover: true });
    if (p.additionalImages) {
      p.additionalImages.forEach(url => editImages.push({ id: Math.random().toString(), url, isCover: false }));
    }
    setImages(editImages);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm('¿Seguro que quieres eliminar este artículo?')) return;
    try {
      await deleteDoc(doc(firebaseClient.db, 'products', id));
      toast({ title: "Eliminado", description: "El producto se ha borrado correctamente." });
      loadData();
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "No se pudo eliminar", variant: "destructive" });
    }
  };

  const uploadImage = async (file: File): Promise<string> => {
    const options = {
      maxSizeMB: 0.2, // Máximo ~200 KB
      maxWidthOrHeight: 1200,
      useWebWorker: true
    };
    
    let fileToUpload = file;
    try {
      fileToUpload = await imageCompression(file, options);
      console.log(`Original: ${(file.size/1024/1024).toFixed(2)} MB, Comprimida: ${(fileToUpload.size/1024/1024).toFixed(2)} MB`);
    } catch (error) {
      console.warn("Fallo al comprimir la imagen, subiendo original", error);
    }

    const storage = getStorage(firebaseClient.db.app);
    const fileName = fileToUpload.name || file.name || 'image.jpg';
    const storageRef = ref(storage, `products/${Date.now()}_${fileName}`);
    await uploadBytes(storageRef, fileToUpload);
    return await getDownloadURL(storageRef);
  };

  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    
    try {
      const finalImages = await Promise.all(images.map(async img => {
        if (img.file) {
          const url = await uploadImage(img.file);
          return { url, isCover: img.isCover };
        }
        return { url: img.url!, isCover: img.isCover };
      }));

      const coverImageUrl = finalImages.find(img => img.isCover)?.url || finalImages[0]?.url || '';
      const additionalImages = finalImages.filter(img => img.url !== coverImageUrl).map(img => img.url);
      const cleanVideoUrls = videoUrls.filter(v => v.trim() !== '');
      const cleanFileUrls = fileUrls.filter(v => v.trim() !== '');

      const publishDate = fechaPublicacion ? new Date(fechaPublicacion).toISOString() : '';

      const productData = {
        title,
        price: category === 'tutorial' ? 0 : (parseFloat(price) || 0),
        stock: (category === 'kit' || category === 'article') ? (parseInt(stock) || 0) : null,
        description,
        category,
        fecha_publicacion: publishDate,
        imageUrl: coverImageUrl,
        additionalImages,
        fileUrl: cleanFileUrls.length > 0 ? cleanFileUrls[0] : '',
        fileUrls: cleanFileUrls,
        videoUrls: cleanVideoUrls,
        isClubIncluded: category === 'tutorial' ? true : isClubIncluded,
        isCustomizable: category === 'kit' ? isCustomizable : false,
        updatedAt: new Date()
      };

      if (productId) {
        await updateDoc(doc(firebaseClient.db, 'products', productId), productData);
        toast({ title: "Actualizado", description: "Producto modificado correctamente." });
      } else {
        await addDoc(collection(firebaseClient.db, 'products'), { ...productData, createdAt: new Date() });
        toast({ title: "Creado", description: "Nuevo producto añadido correctamente." });
      }

      resetForm();
      loadData();
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Algo salió mal al guardar", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const resetDiscountForm = () => {
    setStoreId(null);
    setStoreName('');
    setStoreCodes([{ label: '', code: '' }]);
  };

  const handleEditDiscount = (d: DiscountStore) => {
    setStoreId(d.id);
    setStoreName(d.name);
    setStoreCodes(d.codes.length > 0 ? d.codes : [{ label: '', code: '' }]);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteDiscount = async (id: string) => {
    if (!confirm('¿Seguro que quieres eliminar esta tienda?')) return;
    try {
      await deleteDoc(doc(firebaseClient.db, 'discountCodes', id));
      toast({ title: "Eliminado", description: "La tienda se ha borrado correctamente." });
      loadData();
    } catch (err) {
      console.error(err);
      toast({ title: "Error", description: "No se pudo eliminar", variant: "destructive" });
    }
  };

  const handleSubmitDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);
    
    try {
      const discountData = {
        name: storeName,
        codes: storeCodes.filter(c => c.code.trim() !== ''), // Filtra códigos vacíos
        updatedAt: new Date()
      };

      if (storeId) {
        await updateDoc(doc(firebaseClient.db, 'discountCodes', storeId), discountData);
        toast({ title: "Actualizado", description: "Tienda modificada correctamente." });
      } else {
        await addDoc(collection(firebaseClient.db, 'discountCodes'), { ...discountData, createdAt: new Date() });
        toast({ title: "Creado", description: "Nueva tienda añadida correctamente." });
      }

      resetDiscountForm();
      loadData();
    } catch (error) {
      console.error(error);
      toast({ title: "Error", description: "Algo salió mal al guardar", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  };

  const handleSearchUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchEmail) return;
    setIsSearchingUser(true);
    setFoundUser(null);
    try {
      const token = await firebaseClient.auth.currentUser?.getIdToken();
      const res = await fetch('/api/admin/users/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ email: searchEmail.trim().toLowerCase() }),
      });
      const data = await res.json();
      if (res.ok) setFoundUser(data);
      else toast({ title: 'Error', description: data.error, variant: 'destructive' });
    } catch (err) {
      toast({ title: 'Error', description: 'Fallo al buscar', variant: 'destructive' });
    } finally {
      setIsSearchingUser(false);
    }
  };

  const handleTogglePremium = async (isPremium: boolean) => {
    if (!foundUser) return;
    setIsUpdatingUser(true);
    try {
      const token = await firebaseClient.auth.currentUser?.getIdToken();
      const res = await fetch('/api/admin/users/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ targetUid: foundUser.uid, isPremium }),
      });
      if (res.ok) {
        setFoundUser({ ...foundUser, isPremium });
        toast({ title: 'Actualizado', description: `Acceso Premium ${isPremium ? 'otorgado' : 'revocado'}.` });
      } else {
        const data = await res.json();
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Fallo al actualizar', variant: 'destructive' });
    } finally {
      setIsUpdatingUser(false);
    }
  };

  const handleAddPattern = async () => {
    if (!foundUser || !selectedPatternToAdd) return;
    setIsUpdatingUser(true);
    try {
      const token = await firebaseClient.auth.currentUser?.getIdToken();
      const res = await fetch('/api/admin/users/add-pattern', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ targetUid: foundUser.uid, patternId: selectedPatternToAdd }),
      });
      const data = await res.json();
      if (res.ok) {
        setFoundUser({ ...foundUser, purchasedPatterns: data.purchasedPatterns });
        toast({ title: 'Concedido', description: `Patrón/Kit añadido a su cuenta.` });
        setSelectedPatternToAdd('');
      } else {
        toast({ title: 'Error', description: data.error, variant: 'destructive' });
      }
    } catch (err) {
      toast({ title: 'Error', description: 'Fallo al añadir', variant: 'destructive' });
    } finally {
      setIsUpdatingUser(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-6xl">
      <div className="mb-10">
        <h1 className="text-4xl font-headline text-primary mb-2">Panel de Administración</h1>
        <p className="text-muted-foreground">Gestiona los patrones, tutoriales y descuentos de tu web.</p>
      </div>

      <Tabs defaultValue="products" value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        {/* Menú seleccionable para móviles */}
        <div className="md:hidden">
          <select 
            className="w-full bg-primary/5 border border-primary/20 text-primary font-semibold rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-primary/50"
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
          >
            <option value="products">Productos y Club</option>
            <option value="discounts">Descuentos</option>
            <option value="users">Bajas del Club</option>
            <option value="database">Base de Datos</option>
            <option value="accounting">Contabilidad</option>
          </select>
        </div>

        {/* Pestañas horizontales para ordenadores */}
        <TabsList className="hidden md:grid w-full max-w-4xl grid-cols-5">
          <TabsTrigger value="products">Productos y Club</TabsTrigger>
          <TabsTrigger value="discounts">Descuentos</TabsTrigger>
          <TabsTrigger value="users">Bajas del Club</TabsTrigger>
          <TabsTrigger value="database">Base de Datos</TabsTrigger>
          <TabsTrigger value="accounting">Contabilidad</TabsTrigger>
        </TabsList>

        <TabsContent value="products" className="space-y-10">
          {/* Formulario de producto */}
          <div className="bg-white rounded-3xl p-8 shadow-subtle border border-primary/5">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Scissors className="text-primary w-6 h-6" /> 
              {productId ? 'Editar Artículo' : 'Añadir Nuevo Artículo'}
            </h2>
            
            <form onSubmit={handleSubmitProduct} className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="title">Título</Label>
                    <Input id="title" value={title} onChange={e => setTitle(e.target.value)} required />
                  </div>
                  <div>
                    <Label htmlFor="fechaPublicacion">Fecha y Hora de Publicación</Label>
                    <Input id="fechaPublicacion" type="datetime-local" value={fechaPublicacion} onChange={e => setFechaPublicacion(e.target.value)} />
                    <p className="text-[10px] text-muted-foreground mt-1">Si lo dejas vacío, se publicará inmediatamente.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price">Precio (€)</Label>
                      <Input 
                        id="price" 
                        type="number" 
                        step="0.01" 
                        value={category === 'tutorial' ? '0' : price} 
                        onChange={e => setPrice(e.target.value)} 
                        disabled={category === 'tutorial'}
                        required 
                      />
                      {category === 'tutorial' && <p className="text-[10px] text-muted-foreground mt-1">Gratis (exclusivo club)</p>}
                    </div>
                    {(category === 'kit' || category === 'article') && (
                      <div>
                        <Label htmlFor="stock">Stock Disponible</Label>
                        <Input 
                          id="stock" 
                          type="number" 
                          min="0"
                          value={stock} 
                          onChange={e => setStock(e.target.value)} 
                          required 
                        />
                      </div>
                    )}
                    <div>
                      <Label>Categoría</Label>
                      <Select value={category} onValueChange={(v: any) => setCategory(v)}>
                        <SelectTrigger className="w-full mt-2">
                          <SelectValue placeholder="Selecciona una categoría" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pattern">Patrón</SelectItem>
                          <SelectItem value="tutorial">Tutorial</SelectItem>
                          <SelectItem value="kit">Kit</SelectItem>
                          <SelectItem value="article">Artículo</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label className={`flex items-center gap-2 mt-4 cursor-pointer ${category === 'tutorial' ? 'opacity-50' : ''}`}>
                      <input 
                        type="checkbox" 
                        checked={category === 'tutorial' ? true : isClubIncluded} 
                        onChange={e => setIsClubIncluded(e.target.checked)}
                        disabled={category === 'tutorial'}
                        className="rounded border-gray-300 text-primary focus:ring-primary w-4 h-4"
                      />
                      <span>¿Está incluido gratis en El Club de Costura?</span>
                    </Label>
                    {category === 'kit' && (
                      <Label className="flex items-center gap-2 mt-4 cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={isCustomizable} 
                          onChange={e => setIsCustomizable(e.target.checked)}
                          className="rounded border-gray-300 text-primary focus:ring-primary w-4 h-4"
                        />
                        <span>¿Permitir bordar inicial? (Solo kits)</span>
                      </Label>
                    )}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="description">Descripción</Label>
                    <Textarea id="description" rows={5} value={description} onChange={e => setDescription(e.target.value)} />
                  </div>
                  <div className="space-y-3">
                    <Label>Enlaces a los Patrones PDF (Google Drive)</Label>
                    {fileUrls.map((url, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <Input value={url} onChange={e => {
                          const newUrls = [...fileUrls];
                          newUrls[idx] = e.target.value;
                          setFileUrls(newUrls);
                        }} placeholder="https://..." />
                        <Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => {
                          if (fileUrls.length > 1) {
                            setFileUrls(fileUrls.filter((_, i) => i !== idx));
                          }
                        }}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={() => setFileUrls([...fileUrls, ''])}>
                      <Plus className="w-4 h-4 mr-2" /> Añadir otro enlace PDF
                    </Button>
                  </div>
                  
                  <div className="space-y-3 pt-4 border-t border-border">
                    <Label>Enlaces de Vídeos (Tutoriales)</Label>
                    {videoUrls.map((url, idx) => (
                      <div key={idx} className="flex gap-2 items-center">
                        <Input value={url} onChange={e => {
                          const newUrls = [...videoUrls];
                          newUrls[idx] = e.target.value;
                          setVideoUrls(newUrls);
                        }} placeholder="https://youtu.be/..." />
                        <Button type="button" variant="ghost" size="icon" className="text-destructive" onClick={() => {
                          if (videoUrls.length > 1) {
                            setVideoUrls(videoUrls.filter((_, i) => i !== idx));
                          }
                        }}>
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    ))}
                    <Button type="button" variant="outline" size="sm" onClick={() => setVideoUrls([...videoUrls, ''])}>
                      <Plus className="w-4 h-4 mr-2" /> Añadir otro vídeo
                    </Button>
                  </div>
                </div>
              </div>

              <div className="border-t pt-6">
                <Label>Imágenes (Selecciona la portada con la estrella)</Label>
                <div className="mt-4 flex flex-wrap gap-4">
                  {images.map((img) => (
                    <div key={img.id} className={`relative w-28 h-28 rounded-xl overflow-hidden border-2 ${img.isCover ? 'border-primary shadow-md' : 'border-transparent'}`}>
                      <img src={img.url || (img.file ? URL.createObjectURL(img.file) : '')} alt="Preview" className="object-cover w-full h-full absolute inset-0" />
                      <div className="absolute top-1 right-1 flex flex-col gap-1">
                        <button type="button" onClick={() => setImages(images.map(i => ({ ...i, isCover: i.id === img.id })))} className={`p-1.5 rounded-full bg-white/90 backdrop-blur-sm shadow-sm hover:scale-110 transition-transform ${img.isCover ? 'text-yellow-500' : 'text-gray-400'}`} title="Marcar como portada">
                          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                        </button>
                        <button type="button" onClick={() => setImages(images.filter(i => i.id !== img.id))} className="p-1.5 rounded-full bg-white/90 backdrop-blur-sm shadow-sm text-destructive hover:scale-110 transition-transform" title="Eliminar imagen">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                  
                  <label className="w-28 h-28 rounded-xl border-2 border-dashed border-border flex flex-col items-center justify-center cursor-pointer hover:bg-secondary/10 transition-colors">
                    <Upload className="w-6 h-6 text-muted-foreground mb-2" />
                    <span className="text-xs text-muted-foreground text-center px-2">Subir fotos</span>
                    <input 
                      type="file" 
                      accept="image/*" 
                      multiple
                      onChange={e => {
                        if (e.target.files) {
                          const newFiles = Array.from(e.target.files);
                          const newImageItems = newFiles.map((file, idx) => ({
                            id: Math.random().toString(),
                            file,
                            isCover: images.length === 0 && idx === 0
                          }));
                          setImages(prev => [...prev, ...newImageItems]);
                        }
                      }} 
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t">
                {productId && (
                  <Button type="button" variant="outline" onClick={resetForm}>
                    Cancelar Edición
                  </Button>
                )}
                <Button type="submit" disabled={isUploading} className="min-w-[150px]">
                  {isUploading ? 'Guardando...' : (productId ? 'Guardar Cambios' : 'Crear Artículo')}
                </Button>
              </div>
            </form>
          </div>

          {/* Tabla de productos */}
          <div className="bg-white rounded-3xl p-8 shadow-subtle border border-primary/5">
            <h2 className="text-xl font-bold mb-6">Listado de Artículos</h2>
            {loading ? <p>Cargando...</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-secondary/30">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-xl">Producto</th>
                      <th className="px-4 py-3">Tipo</th>
                      <th className="px-4 py-3">Precio</th>
                      <th className="px-4 py-3">Stock</th>
                      <th className="px-4 py-3">Club</th>
                      <th className="px-4 py-3 text-right rounded-tr-xl">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map(p => (
                      <tr key={p.id} className="border-b last:border-0 hover:bg-secondary/10">
                        <td className="px-4 py-3 font-medium flex items-center gap-3">
                          <div className="w-10 h-10 relative rounded-md overflow-hidden bg-muted">
                            {p.imageUrl && <Image src={p.imageUrl} alt="" fill className="object-cover" />}
                          </div>
                          <span className="truncate max-w-[200px]">{p.title}</span>
                        </td>
                        <td className="px-4 py-3 capitalize">
                          {p.category}
                          {p.fecha_publicacion && new Date(p.fecha_publicacion) > new Date() && (
                            <span className="ml-2 bg-amber-100 text-amber-700 text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                              Programado
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">{p.price}€</td>
                        <td className="px-4 py-3">
                          {(p.category === 'kit' || p.category === 'article') ? (
                            p.stock! > 0 ? <span className="text-green-600 font-bold">{p.stock}</span> : <span className="text-destructive font-bold">0</span>
                          ) : '-'}
                        </td>
                        <td className="px-4 py-3">{p.isClubIncluded ? 'Sí' : 'No'}</td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleEditProduct(p)}><Edit className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteProduct(p.id)}><Trash2 className="w-4 h-4" /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="discounts" className="space-y-10">
           <div className="bg-white rounded-3xl p-8 shadow-subtle border border-primary/5">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
              <Tag className="text-accent w-6 h-6" /> {storeId ? 'Editar Tienda' : 'Añadir Tienda de Descuento'}
            </h2>
            
            <form onSubmit={handleSubmitDiscount} className="space-y-6">
              <div>
                <Label htmlFor="storeName">Nombre de la Tienda</Label>
                <Input id="storeName" value={storeName} onChange={e => setStoreName(e.target.value)} required />
              </div>
              
              <div className="space-y-4">
                <Label>Códigos de Descuento</Label>
                {storeCodes.map((code, idx) => (
                  <div key={idx} className="flex gap-4 items-center bg-secondary/10 p-4 rounded-2xl">
                    <div className="flex-1 space-y-2">
                      <Label className="text-xs text-muted-foreground">Etiqueta (opcional, ej: "Para máquinas planas")</Label>
                      <Input value={code.label} onChange={e => {
                        const newCodes = [...storeCodes];
                        newCodes[idx].label = e.target.value;
                        setStoreCodes(newCodes);
                      }} />
                    </div>
                    <div className="flex-1 space-y-2">
                      <Label className="text-xs text-muted-foreground">Código de Descuento *</Label>
                      <Input value={code.code} onChange={e => {
                        const newCodes = [...storeCodes];
                        newCodes[idx].code = e.target.value;
                        setStoreCodes(newCodes);
                      }} required />
                    </div>
                    <Button type="button" variant="ghost" size="icon" className="text-destructive self-end" onClick={() => {
                      if (storeCodes.length > 1) {
                        setStoreCodes(storeCodes.filter((_, i) => i !== idx));
                      }
                    }}>
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                
                <Button type="button" variant="outline" size="sm" onClick={() => setStoreCodes([...storeCodes, { label: '', code: '' }])}>
                  <Plus className="w-4 h-4 mr-2" /> Añadir otro código a esta tienda
                </Button>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t">
                {storeId && (
                  <Button type="button" variant="outline" onClick={resetDiscountForm}>
                    Cancelar Edición
                  </Button>
                )}
                <Button type="submit" disabled={isUploading} className="min-w-[150px]">
                  {isUploading ? 'Guardando...' : (storeId ? 'Guardar Cambios' : 'Añadir Tienda')}
                </Button>
              </div>
            </form>
           </div>

           {/* Tabla de tiendas */}
           <div className="bg-white rounded-3xl p-8 shadow-subtle border border-primary/5">
            <h2 className="text-xl font-bold mb-6">Listado de Tiendas con Descuento</h2>
            {loading ? <p>Cargando...</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-secondary/30">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-xl">Tienda</th>
                      <th className="px-4 py-3">Códigos</th>
                      <th className="px-4 py-3 text-right rounded-tr-xl">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {discountStores.map(d => (
                      <tr key={d.id} className="border-b last:border-0 hover:bg-secondary/10">
                        <td className="px-4 py-3 font-bold text-primary">{d.name}</td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            {d.codes.map((c, i) => (
                              <span key={i} className="bg-accent/10 text-accent px-2 py-1 rounded text-xs font-mono">
                                {c.code}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="icon" onClick={() => handleEditDiscount(d)}><Edit className="w-4 h-4" /></Button>
                          <Button variant="ghost" size="icon" className="text-destructive" onClick={() => handleDeleteDiscount(d.id)}><Trash2 className="w-4 h-4" /></Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
           </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-10">
          <div className="bg-white rounded-3xl p-8 shadow-subtle border border-primary/5">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold flex items-center gap-2">
                <Users className="text-accent w-6 h-6" /> Listado de Bajas del Club
              </h2>
              <Button onClick={loadCanceledUsers} variant="outline" size="sm" disabled={loadingCanceled}>
                {loadingCanceled ? 'Actualizando...' : 'Actualizar'}
              </Button>
            </div>
            
            <p className="text-sm text-muted-foreground mb-6">
              Aquí aparecen las suscripciones que han sido canceladas. Usa este listado para gestionar la salida del grupo de WhatsApp.
              <br/>
              <em>Nota: Los usuarios que se suscribieron antes de pedir obligatoriamente el teléfono no tendrán el número registrado.</em>
            </p>

            {loadingCanceled ? <p className="text-center py-8">Cargando datos desde Stripe...</p> : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-muted-foreground uppercase bg-secondary/30">
                    <tr>
                      <th className="px-4 py-3 rounded-tl-xl">Fecha de Baja</th>
                      <th className="px-4 py-3">Nombre</th>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Teléfono</th>
                      <th className="px-4 py-3 text-right rounded-tr-xl">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {canceledUsers.map((u: any) => (
                      <tr key={u.id} className="border-b last:border-0 hover:bg-secondary/10">
                        <td className="px-4 py-3 whitespace-nowrap">
                          {u.canceledAt ? new Date(u.canceledAt).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="px-4 py-3 font-medium">{u.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                        <td className="px-4 py-3 font-mono">
                          {u.phone !== 'No disponible' ? u.phone : <span className="text-muted-foreground italic">No disp.</span>}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            onClick={() => {
                              if (u.phone !== 'No disponible') {
                                navigator.clipboard.writeText(u.phone);
                                toast({ title: "Copiado", description: "Teléfono copiado al portapapeles" });
                              }
                            }}
                            disabled={u.phone === 'No disponible'}
                          >
                            <Copy className="w-4 h-4 mr-2" /> Copiar Telf.
                          </Button>
                        </td>
                      </tr>
                    ))}
                    {canceledUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                          No se han encontrado bajas recientes.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="database" className="space-y-10">
          <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-subtle border border-primary/5 max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold mb-6 flex items-center gap-2 text-primary">
              <Search className="w-6 h-6" /> Gestor de Clientas
            </h2>
            <p className="text-sm text-muted-foreground mb-6">Busca a cualquier clienta por su correo para ver su estado, activarle el Club manualmente o regalarle patrones.</p>
            
            <form onSubmit={handleSearchUser} className="flex gap-3 mb-8">
              <Input type="email" placeholder="correo@ejemplo.com" value={searchEmail} onChange={e => setSearchEmail(e.target.value)} required className="flex-1" />
              <Button type="submit" disabled={isSearchingUser}>{isSearchingUser ? 'Buscando...' : 'Buscar'}</Button>
            </form>

            {foundUser && (
              <div className="space-y-6 animate-in fade-in">
                <div className="bg-secondary/10 p-5 rounded-2xl border border-secondary/30 space-y-3">
                  <h3 className="font-bold text-lg">{foundUser.name}</h3>
                  <div className="text-sm space-y-1 text-muted-foreground">
                    <p><strong>Email:</strong> {foundUser.email}</p>
                    <p><strong>Teléfono:</strong> {foundUser.phone}</p>
                    <p><strong>Suscripción:</strong> {foundUser.isPremium ? <span className="text-green-600 font-bold">Activa (Premium)</span> : <span className="text-destructive font-bold">Inactiva</span>}</p>
                    {foundUser.stripeCustomerId && <p className="text-xs"><strong>Stripe Customer:</strong> {foundUser.stripeCustomerId}</p>}
                  </div>
                  
                  <div className="pt-4 flex gap-3">
                    {foundUser.isPremium ? (
                       <Button variant="destructive" onClick={() => handleTogglePremium(false)} disabled={isUpdatingUser}>Quitar Premium (Baja)</Button>
                    ) : (
                       <Button onClick={() => handleTogglePremium(true)} disabled={isUpdatingUser} className="bg-green-600 hover:bg-green-700 text-white">Activar Premium</Button>
                    )}
                  </div>
                </div>

                <div className="bg-secondary/10 p-5 rounded-2xl border border-secondary/30 space-y-4">
                  <h3 className="font-bold text-md">Regalar Patrón / Kit Digital</h3>
                  <div className="flex gap-3">
                    <Select value={selectedPatternToAdd} onValueChange={setSelectedPatternToAdd}>
                      <SelectTrigger className="flex-1 bg-white">
                        <SelectValue placeholder="Selecciona el artículo..." />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map(p => (
                          <SelectItem key={p.id} value={p.id}>{p.title} ({p.category})</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button onClick={handleAddPattern} disabled={!selectedPatternToAdd || isUpdatingUser} variant="outline">Añadir</Button>
                  </div>
                  
                  <div className="pt-2">
                    <h4 className="text-sm font-bold mb-2">Tiene acceso a ({foundUser.purchasedPatterns.length}):</h4>
                    <div className="flex flex-wrap gap-2">
                      {foundUser.purchasedPatterns.map((pid: string) => {
                        const product = products.find(p => p.id === pid);
                        return <span key={pid} className="text-xs bg-primary/10 text-primary px-2 py-1 rounded-full">{product ? product.title : pid}</span>;
                      })}
                      {foundUser.purchasedPatterns.length === 0 && <span className="text-xs text-muted-foreground">No ha comprado nada suelto aún.</span>}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="accounting" className="space-y-10">
          <div className="bg-white p-6 rounded-lg border shadow-sm max-w-2xl">
            <h2 className="text-xl font-bold mb-6">Contabilidad y Declaraciones</h2>
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Fecha Inicio</Label>
                  <Input type="date" value={acctStartDate} onChange={e => setAcctStartDate(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Fecha Fin</Label>
                  <Input type="date" value={acctEndDate} onChange={e => setAcctEndDate(e.target.value)} />
                </div>
              </div>
              
              <div className="flex flex-col space-y-4 pt-4 border-t">
                <Button 
                  onClick={handleDownloadInvoices} 
                  disabled={isDownloadingPdfs || !acctStartDate || !acctEndDate}
                  className="w-full flex items-center justify-center gap-2"
                >
                  <FileText className="w-5 h-5" />
                  {isDownloadingPdfs ? `Descargando... ${downloadProgress}%` : 'Descargar Facturas en PDF (ZIP)'}
                </Button>

                <Button 
                  onClick={() => window.location.href = `/api/admin/accounting/transactions?startDate=${acctStartDate}&endDate=${acctEndDate}`}
                  disabled={isDownloadingCsv || !acctStartDate || !acctEndDate}
                  variant="outline"
                  className="w-full flex items-center justify-center gap-2"
                >
                  <Search className="w-5 h-5" />
                  Descargar Transacciones (CSV)
                </Button>
                <p className="text-xs text-muted-foreground text-center">
                  El archivo CSV incluye cálculos de Base Imponible (21%) y separa los cobros de las devoluciones.
                </p>
              </div>
            </div>
          </div>
        </TabsContent>

      </Tabs>
    </div>
  );
}

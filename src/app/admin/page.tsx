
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
        title: "Product created",
        description: "The new pattern has been added to the store.",
      });
    }, 2000);
  };

  if (!user) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <p>You must be logged in as admin to view this page.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex items-center justify-between mb-12">
        <div>
          <h1 className="text-4xl font-headline text-primary mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Manage your patterns, academy content and users.</p>
        </div>
        <div className="bg-secondary/50 px-4 py-2 rounded-full text-xs font-bold text-primary flex items-center">
          <Plus className="mr-2 h-4 w-4" /> NEW CONTENT
        </div>
      </div>

      <div className="bg-white rounded-2xl p-8 shadow-subtle">
        {success ? (
          <div className="text-center py-12">
            <CheckCircle2 className="h-16 w-16 text-green-500 mx-auto mb-6" />
            <h2 className="text-2xl font-bold mb-4">Successfully Uploaded!</h2>
            <p className="text-muted-foreground mb-8">The content is now live in the shop.</p>
            <Button onClick={() => setSuccess(false)} variant="outline" className="rounded-2xl">
              Add Another Item
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            <h2 className="text-2xl font-bold flex items-center">
              <FileText className="mr-3 h-6 w-6 text-primary" /> Upload New Pattern
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="title">Pattern Title</Label>
                  <Input id="title" placeholder="e.g. Silk Wrap Dress" className="rounded-xl" required />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="price">Price (€)</Label>
                  <Input id="price" type="number" step="0.01" placeholder="12.00" className="rounded-xl" required />
                </div>

                <div className="space-y-2">
                  <Label>Category</Label>
                  <RadioGroup defaultValue="pattern" className="flex space-x-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="pattern" id="cat-pattern" />
                      <Label htmlFor="cat-pattern">Pattern</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="course" id="cat-course" />
                      <Label htmlFor="cat-course">Course</Label>
                    </div>
                  </RadioGroup>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">Short Description</Label>
                  <Textarea id="description" placeholder="Marketing text for the item..." className="rounded-xl min-h-[120px]" required />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4 border-t">
              <div className="space-y-4">
                <Label>Cover Image</Label>
                <div className="border-2 border-dashed border-muted rounded-2xl p-8 text-center hover:bg-secondary/20 cursor-pointer transition-colors">
                  <Upload className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium">Click to upload or drag and drop</p>
                  <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 10MB</p>
                </div>
              </div>
              <div className="space-y-4">
                <Label>PDF Pattern File</Label>
                <div className="border-2 border-dashed border-muted rounded-2xl p-8 text-center hover:bg-secondary/20 cursor-pointer transition-colors">
                  <FileText className="h-8 w-8 mx-auto mb-4 text-muted-foreground" />
                  <p className="text-sm font-medium">Upload instructions & patterns</p>
                  <p className="text-xs text-muted-foreground mt-1">PDF up to 50MB</p>
                </div>
              </div>
            </div>

            <div className="pt-8 border-t flex justify-end">
              <Button type="submit" disabled={isUploading} className="rounded-2xl px-12 h-12">
                {isUploading ? 'Saving...' : 'Publish Item'}
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

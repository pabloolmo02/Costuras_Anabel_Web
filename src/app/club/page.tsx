
'use client';

import React from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { CheckCircle, Crown, Heart, Sparkles, Star } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export default function Club() {
  const { user, login } = useAuth();
  const { toast } = useToast();

  const handleJoin = () => {
    if (!user) {
      login();
      return;
    }
    toast({
      title: "Waitlist joined!",
      description: "We're currently updating our payment systems. You've been added to the priority list!",
    });
  };

  return (
    <div className="container mx-auto px-4 py-20">
      <div className="max-w-5xl mx-auto">
        <div className="text-center space-y-6 mb-20">
          <div className="inline-flex items-center space-x-2 bg-primary/10 px-4 py-1 rounded-full text-primary text-xs font-bold uppercase tracking-widest">
            <Crown className="h-4 w-4" />
            <span>Exclusive Membership</span>
          </div>
          <h1 className="text-6xl font-headline text-primary">The Sewing Club</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Become part of an elite community of makers. Elevate your sewing skills and enjoy curated designs delivered to your inbox every month.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-stretch">
          {/* Free Tier */}
          <div className="bg-white p-10 rounded-2xl shadow-sm border border-muted flex flex-col">
            <div className="mb-8">
              <h3 className="text-2xl font-bold mb-2">Hobbyist</h3>
              <p className="text-muted-foreground">Perfect for those starting their journey.</p>
              <div className="mt-6 text-4xl font-bold">0€ <span className="text-lg font-normal text-muted-foreground">/ month</span></div>
            </div>
            <ul className="space-y-4 mb-10 flex-1">
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-green-500 mr-3" /> Basic Tutorials</li>
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-green-500 mr-3" /> Shop Access</li>
              <li className="flex items-center text-sm text-muted-foreground opacity-50"><CheckCircle className="h-5 w-5 mr-3" /> Premium Patterns</li>
              <li className="flex items-center text-sm text-muted-foreground opacity-50"><CheckCircle className="h-5 w-5 mr-3" /> Monthly Freebie</li>
            </ul>
            <Button variant="outline" className="w-full rounded-2xl border-primary text-primary" disabled>Current Status</Button>
          </div>

          {/* Premium Tier */}
          <div className="bg-primary text-white p-10 rounded-2xl shadow-xl border-none flex flex-col relative overflow-hidden">
            <div className="absolute top-6 right-6">
                <Star className="h-12 w-12 text-white/10 fill-white/10 rotate-12" />
            </div>
            <div className="mb-8 z-10">
              <h3 className="text-2xl font-bold mb-2 text-white">Golden Thimble</h3>
              <p className="text-white/80">The ultimate experience for dedicated sewers.</p>
              <div className="mt-6 text-4xl font-bold">14.90€ <span className="text-lg font-normal text-white/60">/ month</span></div>
            </div>
            <ul className="space-y-4 mb-10 flex-1 z-10">
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-white mr-3" /> All Advanced Masterclasses</li>
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-white mr-3" /> 1 Free Premium Pattern / month</li>
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-white mr-3" /> Private Slack Community</li>
              <li className="flex items-center text-sm"><CheckCircle className="h-5 w-5 text-white mr-3" /> 20% Discount on all Shop items</li>
            </ul>
            <Button 
                onClick={handleJoin}
                className="w-full rounded-2xl bg-accent hover:bg-accent/90 border-none h-12 text-lg font-bold z-10"
            >
              Upgrade Now
            </Button>
          </div>
        </div>

        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-12 text-center">
          <div className="space-y-4">
            <div className="bg-secondary p-4 rounded-full w-fit mx-auto">
              <Heart className="h-8 w-8 text-primary" />
            </div>
            <h4 className="text-xl font-bold">Handmade with Love</h4>
            <p className="text-muted-foreground text-sm">Every pattern is drafted and tested by Anabel personally to ensure quality.</p>
          </div>
          <div className="space-y-4">
            <div className="bg-secondary p-4 rounded-full w-fit mx-auto">
              <Sparkles className="h-8 w-8 text-primary" />
            </div>
            <h4 className="text-xl font-bold">Exclusive Designs</h4>
            <p className="text-muted-foreground text-sm">Members get access to limited edition patterns never released in the shop.</p>
          </div>
          <div className="space-y-4">
            <div className="bg-secondary p-4 rounded-full w-fit mx-auto">
              <Crown className="h-8 w-8 text-primary" />
            </div>
            <h4 className="text-xl font-bold">Priority Support</h4>
            <p className="text-muted-foreground text-sm">Direct line to our sewing experts for any question during your project.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useState } from 'react';
import { Copy, Check } from 'lucide-react';
import { firestore, DiscountStore } from '@/lib/firebase';

export default function DiscountCodes() {
  const [discountStores, setDiscountStores] = useState<DiscountStore[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  React.useEffect(() => {
    firestore.getDiscountCodes().then(setDiscountStores);
  }, []);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => {
      setCopiedCode(null);
    }, 2000);
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      {discountStores.map((store) => (
        <div 
          key={store.id} 
          className="bg-[#FFE4E6] rounded-3xl p-5 shadow-sm border border-rose-100 hover:shadow-md transition-shadow"
        >
          <h3 className="font-bold text-rose-950 mb-3 text-lg leading-tight">{store.name}</h3>
          
          <div className="space-y-3">
            {store.codes.map((item, idx) => {
              const isCopied = copiedCode === item.code;
              return (
                <div key={idx} className="flex flex-col gap-1.5">
                  {item.label && (
                    <span className="text-xs font-medium text-rose-800/80 leading-snug">
                      {item.label}
                    </span>
                  )}
                  <div className="flex items-center justify-between bg-white rounded-2xl p-1.5 pl-4 shadow-sm border border-rose-50">
                    <code className="text-rose-600 font-bold tracking-wide text-sm font-mono truncate mr-2">
                      {item.code}
                    </code>
                    
                    <button
                      onClick={() => handleCopy(item.code)}
                      className={`
                        shrink-0 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all
                        ${isCopied 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-rose-100 text-rose-700 hover:bg-rose-200'}
                      `}
                      title="Copiar código"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>¡Copiado!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

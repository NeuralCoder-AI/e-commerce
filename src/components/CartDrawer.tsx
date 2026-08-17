"use client";

import React, { useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CartDrawer({ isOpen, onClose }: CartDrawerProps) {
  const { items, updateQuantity, removeFromCart, getCartTotal, clearCart } = useCart();
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutSuccess, setCheckoutSuccess] = useState(false);

  if (!isOpen) return null;

  // Format currency in Euro
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleCheckout = () => {
    setIsCheckingOut(true);
    setTimeout(() => {
      setIsCheckingOut(false);
      setCheckoutSuccess(true);
      clearCart();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 overflow-hidden">
        {/* Backdrop overlay */}
        <div 
          className="absolute inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm transition-opacity duration-500 ease-in-out" 
          onClick={() => {
            if (!checkoutSuccess) onClose();
          }}
        />

        {/* Panel wrapper */}
        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div className="pointer-events-auto w-screen max-w-md transform transition-transform duration-500 ease-in-out">
            <div className="flex h-full flex-col bg-white dark:bg-neutral-900 shadow-2xl border-l border-neutral-100 dark:border-neutral-800">
              
              {/* Drawer Header */}
              <div className="px-6 py-6 border-b border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                <h2 className="text-xs uppercase tracking-widest font-semibold text-neutral-900 dark:text-white" id="slide-over-title">
                  {checkoutSuccess ? "Confirmation" : "Mon Panier"}
                </h2>
                <button
                  onClick={() => {
                    setCheckoutSuccess(false);
                    onClose();
                  }}
                  className="p-1.5 text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                  aria-label="Fermer le panier"
                >
                  <X className="w-5 h-5 stroke-[1.5]" />
                </button>
              </div>

              {/* Drawer Content */}
              <div className="flex-1 overflow-y-auto py-6 px-6 scrollbar-thin">
                {checkoutSuccess ? (
                  /* Majestic Success State */
                  <div className="h-full flex flex-col items-center justify-center text-center px-4 animate-fade-in">
                    <div className="w-16 h-16 bg-neutral-950 dark:bg-white rounded-full flex items-center justify-center text-white dark:text-neutral-950 mb-6 shadow-lg animate-bounce">
                      <Check className="w-8 h-8 stroke-[2.5]" />
                    </div>
                    <h3 className="text-sm font-semibold uppercase tracking-widest text-neutral-900 dark:text-white mb-3">
                      Commande Validée
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400 font-light leading-relaxed max-w-xs mb-6">
                      Merci pour votre commande ! Votre demande a été enregistrée avec succès. Un conseiller Maison Luxe vous contactera sous peu par email pour coordonner la livraison privée.
                    </p>
                    <button
                      onClick={() => {
                        setCheckoutSuccess(false);
                        onClose();
                      }}
                      className="inline-flex items-center gap-2 border border-neutral-200 dark:border-neutral-800 hover:border-neutral-900 dark:hover:border-white text-xs uppercase tracking-widest font-medium px-6 py-3 transition-colors cursor-pointer text-neutral-800 dark:text-neutral-200"
                    >
                      Retourner à l'Atelier
                    </button>
                  </div>
                ) : items.length === 0 ? (
                  /* Empty state */
                  <div className="h-full flex flex-col items-center justify-center text-center">
                    <ShoppingBag className="w-10 h-10 text-neutral-300 dark:text-neutral-700 stroke-[1] mb-4" />
                    <h3 className="text-xs uppercase tracking-widest font-medium text-neutral-900 dark:text-white mb-2">
                      Votre panier est vide
                    </h3>
                    <p className="text-[11px] text-neutral-400 dark:text-neutral-500 max-w-xs font-light leading-relaxed mb-6">
                      Découvrez nos pièces exclusives de Haute Couture et ajoutez-les pour créer votre style signature.
                    </p>
                    <button
                      onClick={onClose}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:opacity-80 transition-opacity cursor-pointer uppercase tracking-wider"
                    >
                      Continuer mes achats <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  /* Items list */
                  <div className="space-y-6">
                    {items.map((item) => (
                      <div 
                        key={item.id} 
                        className="flex gap-4 pb-6 border-b border-neutral-100 dark:border-neutral-800/60 last:border-0 last:pb-0"
                      >
                        {/* Image */}
                        <div className="relative w-20 h-24 bg-neutral-50 dark:bg-neutral-800/30 overflow-hidden border border-neutral-100 dark:border-neutral-800 flex-shrink-0">
                          <img
                            src={item.product.images[0]}
                            alt={item.product.name}
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>

                        {/* Details */}
                        <div className="flex-1 flex flex-col justify-between">
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <h4 className="text-[11px] font-medium text-neutral-800 dark:text-neutral-200 leading-tight">
                                {item.product.name}
                              </h4>
                              <p className="text-[11px] font-semibold text-neutral-900 dark:text-white flex-shrink-0">
                                {formatPrice(item.product.price * item.quantity)}
                              </p>
                            </div>

                            {/* Chosen options */}
                            <div className="flex flex-wrap items-center gap-2 mt-1.5">
                              {/* Size Badge */}
                              <span className="text-[9px] uppercase tracking-wider bg-neutral-50 dark:bg-neutral-800 px-1.5 py-0.5 border border-neutral-200/40 dark:border-neutral-700/40 text-neutral-500 dark:text-neutral-400">
                                T : {item.selectedSize}
                              </span>

                              {/* Color Badge */}
                              <span className="inline-flex items-center gap-1 text-[9px] uppercase tracking-wider bg-neutral-50 dark:bg-neutral-800 px-1.5 py-0.5 border border-neutral-200/40 dark:border-neutral-700/40 text-neutral-500 dark:text-neutral-400">
                                <span 
                                  className="w-2 h-2 rounded-full border border-neutral-300 dark:border-neutral-600" 
                                  style={{ backgroundColor: item.selectedColor }}
                                />
                                {item.selectedColor}
                              </span>
                            </div>
                          </div>

                          {/* Item Footer Controls */}
                          <div className="flex items-center justify-between mt-3">
                            {/* Quantity Selector */}
                            <div className="flex items-center border border-neutral-200/60 dark:border-neutral-800 h-7 rounded">
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="px-2 h-full flex items-center justify-center text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 cursor-pointer transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-medium w-6 text-center text-neutral-800 dark:text-neutral-100">
                                {item.quantity}
                              </span>
                              <button
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="px-2 h-full flex items-center justify-center text-neutral-400 hover:text-neutral-800 dark:hover:text-neutral-200 cursor-pointer transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>

                            {/* Remove button */}
                            <button
                              onClick={() => removeFromCart(item.id)}
                              className="p-1.5 text-neutral-400 hover:text-red-500 transition-colors cursor-pointer"
                              title="Retirer"
                            >
                              <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Drawer Footer summary (Only if there are items) */}
              {!checkoutSuccess && items.length > 0 && (
                <div className="border-t border-neutral-100 dark:border-neutral-800 px-6 py-6 bg-neutral-50 dark:bg-neutral-950/40">
                  <div className="space-y-2.5 mb-6">
                    <div className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400">
                      <span>Sous-total</span>
                      <span className="font-medium text-neutral-800 dark:text-neutral-200">{formatPrice(getCartTotal())}</span>
                    </div>
                    <div className="flex justify-between text-xs text-neutral-500 dark:text-neutral-400">
                      <span>Livraison privée</span>
                      <span className="font-medium text-emerald-600 dark:text-emerald-400 uppercase tracking-wider text-[10px]">Offerte</span>
                    </div>
                    <div className="border-t border-neutral-200/50 dark:border-neutral-800/50 pt-2.5 flex justify-between text-xs uppercase tracking-wider font-semibold text-neutral-900 dark:text-white">
                      <span>Total Estimé</span>
                      <span>{formatPrice(getCartTotal())}</span>
                    </div>
                  </div>

                  <button
                    onClick={handleCheckout}
                    disabled={isCheckingOut}
                    className="w-full h-12 bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-900 text-white text-xs font-semibold uppercase tracking-widest transition-colors flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                  >
                    {isCheckingOut ? (
                      <span className="inline-block w-4 h-4 border-2 border-white dark:border-neutral-900 border-t-transparent rounded-full animate-spin" />
                    ) : (
                      "Valider la commande"
                    )}
                  </button>

                  <p className="text-[10px] text-neutral-400 dark:text-neutral-500 text-center font-light mt-3 leading-tight">
                    Service Client 24/7 de Maison Luxe • Transaction sécurisée
                  </p>
                </div>
              )}

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

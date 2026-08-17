import React, { useState } from 'react';
import { X, ShoppingBag, ArrowLeft, ArrowRight, ShieldCheck, Truck, RefreshCw } from 'lucide-react';
import { Product } from '../types';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface ProductQuickViewModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
  onAddToCart: (product: Product) => void;
}

export default function ProductQuickViewModal({ isOpen, onClose, product, onAddToCart }: ProductQuickViewModalProps) {
  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [addedSuccessfully, setAddedSuccessfully] = useState(false);
  const { user } = useAuth();
  const { addToCart } = useCart();

  if (!isOpen || !product) return null;

  // Set default selected values if empty
  if (!selectedSize && product.sizes.length > 0) setSelectedSize(product.sizes[0]);
  if (!selectedColor && product.colors.length > 0) setSelectedColor(product.colors[0]);

  const handleButtonClick = () => {
    if (!user) {
      onAddToCart(product);
    } else {
      addToCart(product, selectedSize, selectedColor);
      setAddedSuccessfully(true);
      setTimeout(() => {
        setAddedSuccessfully(false);
      }, 2000);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-neutral-900/60 dark:bg-black/80 backdrop-blur-sm transition-opacity duration-300"
        onClick={onClose}
      />

      {/* Modal Card */}
      <div 
        className="relative w-full max-w-4xl bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-800 shadow-2xl overflow-hidden transform scale-100 transition-all duration-300"
        role="dialog"
        aria-modal="true"
      >
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 p-2 text-neutral-400 hover:text-neutral-950 dark:hover:text-white bg-white/90 dark:bg-neutral-900/90 rounded-full transition-colors cursor-pointer"
          aria-label="Fermer"
        >
          <X className="w-5 h-5 stroke-[1.5]" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Left: Image Showcase with carousel controls */}
          <div className="relative aspect-[3/4] md:aspect-auto md:h-[550px] bg-neutral-50 dark:bg-neutral-950">
            <img
              src={product.images[activeImageIdx]}
              alt={`${product.name} - Vue ${activeImageIdx + 1}`}
              className="w-full h-full object-cover object-center transition-all duration-500"
              referrerPolicy="no-referrer"
            />
            
            {/* Carousel navigation buttons */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {product.images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    activeImageIdx === idx 
                      ? 'bg-neutral-900 dark:bg-white w-6' 
                      : 'bg-neutral-400/60 dark:bg-neutral-600/60 hover:bg-neutral-500'
                  }`}
                  aria-label={`Afficher l'image ${idx + 1}`}
                />
              ))}
            </div>

            {/* Quick switcher tabs */}
            <div className="absolute left-4 bottom-4 flex gap-2 bg-black/10 backdrop-blur-sm p-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIdx(idx)}
                  className={`w-10 h-14 overflow-hidden border ${
                    activeImageIdx === idx ? 'border-white scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={img} className="w-full h-full object-cover" alt="" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          </div>

          {/* Right: Premium Information */}
          <div className="p-6 sm:p-8 flex flex-col justify-between overflow-y-auto max-h-[500px] md:max-h-full md:h-[550px]">
            <div>
              {/* Category */}
              <span className="text-[10px] tracking-[0.3em] uppercase text-neutral-400 dark:text-neutral-500 font-semibold mb-2 block">
                {product.category} • Collection Haute Couture
              </span>

              {/* Title & Price */}
              <h2 className="text-xl sm:text-2xl font-light tracking-wide text-neutral-900 dark:text-neutral-50 mb-3">
                {product.name}
              </h2>
              <div className="text-xl font-semibold text-neutral-900 dark:text-neutral-100 mb-6">
                {formatPrice(product.price)}
              </div>

              {/* Description */}
              <p className="text-xs sm:text-sm font-light text-neutral-500 dark:text-neutral-400 leading-relaxed mb-6">
                {product.description}
              </p>

              {/* Color swatch selection */}
              <div className="mb-6">
                <span className="block text-[10px] font-medium uppercase tracking-widest text-neutral-400 dark:text-neutral-500 mb-2">
                  Sélectionner la teinte
                </span>
                <div className="flex gap-2">
                  {product.colors.map((hex) => (
                    <button
                      key={hex}
                      onClick={() => setSelectedColor(hex)}
                      className={`w-8 h-8 rounded-full border transition-all duration-300 flex items-center justify-center ${
                        selectedColor === hex 
                          ? 'border-neutral-900 dark:border-white scale-110' 
                          : 'border-neutral-200 dark:border-neutral-800 hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                      title={`Teinte ${hex}`}
                      aria-label={`Sélectionner teinte ${hex}`}
                    >
                      <span className={`w-2 h-2 rounded-full ${
                        hex.toLowerCase() === '#ffffff' ? 'bg-neutral-900' : 'bg-white'
                      } ${selectedColor === hex ? 'opacity-100' : 'opacity-0'}`} />
                    </button>
                  ))}
                </div>
              </div>

              {/* Size selectors */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-[10px] font-medium uppercase tracking-widest text-neutral-400 dark:text-neutral-500">
                    Choisir la taille
                  </span>
                  <a href="#guide" className="text-[10px] underline text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors">
                    Guide des tailles
                  </a>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`min-w-[44px] h-10 px-3 text-xs font-semibold uppercase tracking-wider border flex items-center justify-center transition-colors ${
                        selectedSize === size
                          ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-white dark:border-white dark:text-neutral-900'
                          : 'border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 text-neutral-700 dark:text-neutral-300'
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Actions & Luxury highlights */}
            <div className="space-y-4">
              <button
                onClick={handleButtonClick}
                disabled={addedSuccessfully}
                className={`w-full h-12 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest transition-all duration-300 cursor-pointer ${
                  addedSuccessfully 
                    ? 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400'
                    : 'bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-900 text-white'
                }`}
              >
                {addedSuccessfully ? (
                  <>
                    <span className="font-bold">✓</span>
                    Produit ajouté !
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    Ajouter au panier
                  </>
                )}
              </button>

              {/* Guarantee badges */}
              <div className="grid grid-cols-3 gap-2 pt-4 border-t border-neutral-100 dark:border-neutral-800/80 text-[10px] text-neutral-400 dark:text-neutral-500">
                <div className="flex flex-col items-center text-center gap-1">
                  <Truck className="w-4 h-4 text-neutral-500" />
                  <span>Livraison Offerte</span>
                </div>
                <div className="flex flex-col items-center text-center gap-1">
                  <RefreshCw className="w-4 h-4 text-neutral-500" />
                  <span>Retours Sous 30J</span>
                </div>
                <div className="flex flex-col items-center text-center gap-1">
                  <ShieldCheck className="w-4 h-4 text-neutral-500" />
                  <span>Atelier Certifié</span>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
}

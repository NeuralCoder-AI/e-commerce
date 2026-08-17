import React, { useState } from 'react';
import { Product } from '../types';
import { ShoppingBag, Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  key?: string;
  product: Product;
  onAddToCart: (product: Product) => void;
  onQuickView: (product: Product) => void;
}

export default function ProductCard({ product, onAddToCart, onQuickView }: ProductCardProps) {
  const [selectedSize, setSelectedSize] = useState<string>(product.sizes[0] || '');
  const [selectedColor, setSelectedColor] = useState<string>(product.colors[0] || '');
  const [addedSuccessfully, setAddedSuccessfully] = useState(false);
  const { user } = useAuth();
  const { addToCart } = useCart();

  // Helper to format currency in French style
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 0,
    }).format(price);
  };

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

  return (
    <article 
      id={`product-card-${product.id}`}
      className="group flex flex-col h-full bg-white dark:bg-neutral-950 border border-neutral-100 dark:border-neutral-900 overflow-hidden transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.03)] dark:hover:shadow-[0_8px_30px_rgb(0,0,0,0.2)]"
    >
      {/* Image Gallery Container */}
      <div 
        id={`product-image-container-${product.id}`}
        className="relative aspect-[3/4] w-full overflow-hidden bg-neutral-100 dark:bg-neutral-900 cursor-pointer"
        onClick={() => onQuickView(product)}
      >
        {/* Category Label Overlay */}
        <span className="absolute top-4 left-4 z-10 px-2.5 py-1 text-[10px] tracking-widest uppercase bg-white/95 dark:bg-neutral-900/95 text-neutral-800 dark:text-neutral-200 border border-neutral-100 dark:border-neutral-800 backdrop-blur-sm font-medium">
          {product.category}
        </span>

        {/* Image 1 (Primary) */}
        <img
          src={product.images[0]}
          alt={`${product.name} - Vue principale`}
          className="absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-in-out group-hover:opacity-0"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Image 2 (Secondary on Hover) */}
        <img
          src={product.images[1]}
          alt={`${product.name} - Vue alternative`}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-0 transition-opacity duration-700 ease-in-out group-hover:opacity-100"
          referrerPolicy="no-referrer"
          loading="lazy"
        />

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-neutral-950/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
          <button 
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            className="flex items-center gap-2 px-4 py-2.5 bg-white/90 hover:bg-white text-neutral-900 text-xs font-semibold uppercase tracking-wider rounded-none shadow-lg transform translate-y-4 group-hover:translate-y-0 transition-all duration-300"
          >
            <Eye className="w-3.5 h-3.5" />
            Aperçu rapide
          </button>
        </div>
      </div>

      {/* Information Container */}
      <div className="p-5 flex flex-col flex-grow">
        {/* Title & Price */}
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 
            onClick={() => onQuickView(product)}
            className="text-sm font-light tracking-wide text-neutral-900 dark:text-neutral-100 group-hover:text-neutral-600 dark:group-hover:text-neutral-300 transition-colors cursor-pointer line-clamp-1"
          >
            {product.name}
          </h3>
          <span className="text-sm font-semibold tracking-tight text-neutral-900 dark:text-neutral-50 whitespace-nowrap">
            {formatPrice(product.price)}
          </span>
        </div>

        {/* Mini Description */}
        <p className="text-xs font-light text-neutral-400 dark:text-neutral-500 line-clamp-2 mb-4 leading-relaxed h-8">
          {product.description}
        </p>

        {/* Product Customizer (Colors & Sizes) */}
        <div className="flex items-center justify-between gap-4 mt-auto pt-3 border-t border-neutral-100/70 dark:border-neutral-900/70">
          
          {/* Color Selector */}
          <div className="flex items-center gap-1.5">
            {product.colors.map((hex) => (
              <button
                key={hex}
                onClick={() => setSelectedColor(hex)}
                className={`w-4 h-4 rounded-full border transition-all duration-300 relative flex items-center justify-center ${
                  selectedColor === hex 
                    ? 'border-neutral-900 dark:border-neutral-100 scale-110' 
                    : 'border-transparent hover:scale-105'
                }`}
                title={`Couleur ${hex}`}
                aria-label={`Couleur ${hex}`}
              >
                <span 
                  className="w-2.5 h-2.5 rounded-full" 
                  style={{ backgroundColor: hex }}
                />
              </button>
            ))}
          </div>

          {/* Size Selector */}
          <div className="flex gap-1">
            {product.sizes.slice(0, 4).map((size) => (
              <button
                key={size}
                onClick={() => setSelectedSize(size)}
                className={`px-1.5 py-0.5 text-[9px] font-medium border transition-colors ${
                  selectedSize === size
                    ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-neutral-100 dark:border-neutral-100 dark:text-neutral-900'
                    : 'border-neutral-200 dark:border-neutral-800 text-neutral-500 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600'
                }`}
              >
                {size}
              </button>
            ))}
            {product.sizes.length > 4 && (
              <span className="text-[9px] font-light text-neutral-400 dark:text-neutral-500 self-center pl-0.5">
                +{product.sizes.length - 4}
              </span>
            )}
          </div>
        </div>

        {/* Add to Cart Button (Blocked by default as per strict guidelines) */}
        <button
          id={`add-to-cart-btn-${product.id}`}
          onClick={handleButtonClick}
          disabled={addedSuccessfully}
          className={`mt-4 w-full h-11 flex items-center justify-center gap-2 text-xs font-semibold uppercase tracking-widest transition-all duration-300 cursor-pointer ${
            addedSuccessfully 
              ? 'bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-800/40 text-emerald-600 dark:text-emerald-400'
              : 'bg-neutral-900 hover:bg-neutral-800 dark:bg-neutral-50 dark:hover:bg-neutral-200 dark:text-neutral-900 text-white'
          }`}
        >
          {addedSuccessfully ? (
            <>
              <span className="font-bold">✓</span>
              Produit ajouté !
            </>
          ) : (
            <>
              <ShoppingBag className="w-3.5 h-3.5" />
              Ajouter au panier
            </>
          )}
        </button>

      </div>
    </article>
  );
}

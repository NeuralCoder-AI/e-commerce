import React, { useState, useMemo, useEffect } from 'react';
import Navbar from './components/Navbar';
import ProductCard from './components/ProductCard';
import ProductQuickViewModal from './components/ProductQuickViewModal';
import AuthModal from './components/AuthModal';
import Footer from './components/Footer';
import { products as initialProducts } from './data';
import { Product } from './types';
import { useAuth } from './context/AuthContext';
import CartDrawer from './components/CartDrawer';
import AdminLayout from './app/admin/layout';
import AdminPage from './app/admin/page';
import AdminCRM from './components/AdminCRM';
import AdminAgent from './components/AdminAgent';
import MyOrdersPage from './components/MyOrdersPage';
import { ArrowDown, Sparkles, Compass, SlidersHorizontal, ArrowUpDown, Search, X } from 'lucide-react';

export default function App() {
  const { user } = useAuth();

  // Inventory state (Reactive & Persisted in LocalStorage)
  const [inventory, setInventory] = useState<Product[]>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('luxury_inventory');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          // ignore parsing error
        }
      }
    }
    return initialProducts;
  });

  // Persistent storage side-effect
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('luxury_inventory', JSON.stringify(inventory));
    }
  }, [inventory]);

  // SPA Routing state ('storefront' | 'admin' | 'admin-clients' | 'admin-agent' | 'my-orders')
  const [currentView, setCurrentView] = useState<'storefront' | 'admin' | 'admin-clients' | 'admin-agent' | 'my-orders'>(() => {
    if (typeof window !== 'undefined') {
      const path = window.location.pathname;
      if (path === '/admin') return 'admin';
      if (path === '/admin/crm') return 'admin-clients';
      if (path === '/admin/agent') return 'admin-agent';
      if (path === '/mes-commandes') return 'my-orders';
    }
    return 'storefront';
  });

  // Client-side navigation handler
  const navigateTo = (view: 'storefront' | 'admin' | 'admin-clients' | 'admin-agent' | 'my-orders') => {
    setCurrentView(view);
    if (typeof window !== 'undefined') {
      let newPath = '/';
      if (view === 'admin') newPath = '/admin';
      else if (view === 'admin-clients') newPath = '/admin/crm';
      else if (view === 'admin-agent') newPath = '/admin/agent';
      else if (view === 'my-orders') newPath = '/mes-commandes';
      window.history.pushState({}, '', newPath);
    }
  };

  // Sync state with back/forward buttons
  useEffect(() => {
    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/admin') {
        setCurrentView('admin');
      } else if (path === '/admin/crm') {
        setCurrentView('admin-clients');
      } else if (path === '/admin/agent') {
        setCurrentView('admin-agent');
      } else if (path === '/mes-commandes') {
        setCurrentView('my-orders');
      } else {
        setCurrentView('storefront');
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Admin Callbacks
  const handleAddProduct = (newProduct: Product) => {
    setInventory(prev => [newProduct, ...prev]);
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setInventory(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };

  const handleDeleteProduct = (id: string) => {
    setInventory(prev => prev.filter(p => p.id !== id));
  };

  const handleUpdatePrices = (categoryToUpdate: string, percentage: number) => {
    setInventory(prev => prev.map(p => {
      if (p.category.toLowerCase() === categoryToUpdate.toLowerCase()) {
        const factor = 1 + (percentage / 100);
        const newPrice = Math.max(1, Math.round(p.price * factor));
        return { ...p, price: newPrice };
      }
      return p;
    }));
  };

  // Modal states
  const [selectedQuickViewProduct, setSelectedQuickViewProduct] = useState<Product | null>(null);
  const [selectedAddToCartProduct, setSelectedAddToCartProduct] = useState<Product | null>(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Filter, Sort & Search states
  const [activeCategory, setActiveCategory] = useState<string>('Tous');
  const [sortBy, setSortBy] = useState<'default' | 'price-asc' | 'price-desc'>('default');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Retrieve unique categories from mock DB
  const categories = useMemo(() => {
    const cats = inventory.map((p) => p.category);
    return ['Tous', ...Array.from(new Set(cats))];
  }, [inventory]);

  // Filter, Sort & Search products matching criteria
  const filteredProducts = useMemo(() => {
    let result = [...inventory];
    
    // Category filter
    if (activeCategory !== 'Tous') {
      result = result.filter((p) => p.category === activeCategory);
    }

    // Smart semantic search filter
    if (searchQuery.trim() !== '') {
      const normalizedQuery = searchQuery.toLowerCase().trim();
      const keywords = normalizedQuery.split(/\s+/);
      
      result = result.filter((p) => {
        const textToSearch = `${p.name} ${p.description} ${p.category} ${(p.tags || []).join(' ')}`.toLowerCase();
        // Return true if every keyword is matched in the product text
        return keywords.every(kw => textToSearch.includes(kw));
      });
    }

    // Price sorting
    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    }

    return result;
  }, [inventory, activeCategory, searchQuery, sortBy]);

  // Handle opening block/warning modal when user tries to add to cart
  const handleAddToCart = (product: Product) => {
    setSelectedAddToCartProduct(product);
    setIsAuthModalOpen(true);
  };

  // Open the guest blocker when clicking login inside Navbar
  const handleAuthClick = () => {
    setSelectedAddToCartProduct(null); // No specific product, just generic login warning/form
    setIsAuthModalOpen(true);
  };

  // Open the cart drawer if user is logged in, else open AuthModal
  const handleCartClick = () => {
    if (user) {
      setIsCartOpen(true);
    } else {
      setSelectedAddToCartProduct(null);
      setIsAuthModalOpen(true);
    }
  };

  // Handle quick view triggers
  const handleQuickView = (product: Product) => {
    setSelectedQuickViewProduct(product);
    setIsQuickViewOpen(true);
  };

  if (currentView === 'admin') {
    return (
      <AdminLayout onNavigateHome={() => navigateTo('storefront')}>
        <AdminPage
          products={inventory}
          onAddProduct={handleAddProduct}
          onUpdateProduct={handleUpdateProduct}
          onDeleteProduct={handleDeleteProduct}
          onUpdatePrices={handleUpdatePrices}
          onNavigateHome={() => navigateTo('storefront')}
          onNavigateToClients={() => navigateTo('admin-clients')}
          onNavigateToAgent={() => navigateTo('admin-agent')}
        />
      </AdminLayout>
    );
  }

  if (currentView === 'admin-clients') {
    return (
      <AdminLayout onNavigateHome={() => navigateTo('storefront')}>
        <AdminCRM onBack={() => navigateTo('admin')} />
      </AdminLayout>
    );
  }

  if (currentView === 'admin-agent') {
    return (
      <AdminAgent onBack={() => navigateTo('admin')} />
    );
  }

  if (currentView === 'my-orders') {
    return (
      <MyOrdersPage onBack={() => navigateTo('storefront')} />
    );
  }

  return (
    <div 
      id="storefront-app-root"
      className="min-h-screen bg-white dark:bg-neutral-950 text-neutral-800 dark:text-neutral-100 flex flex-col transition-colors duration-300"
    >
      {/* Promotion top bar */}
      <div className="bg-neutral-900 text-neutral-100 py-2.5 px-4 text-center text-[10px] font-medium tracking-[0.2em] uppercase select-none">
        Livraison express &amp; retours offerts pour toutes les commandes • <span className="underline decoration-1 underline-offset-2">En savoir plus</span>
      </div>

      {/* Navbar Integration */}
      <Navbar onCartClick={handleCartClick} onAuthClick={handleAuthClick} onAdminClick={() => navigateTo('admin')} onOrdersClick={() => navigateTo('my-orders')} />

      {/* Main Content */}
      <main className="flex-grow">
        
        {/* Section 1: Split-screen Luxury Hero */}
        <section 
          id="hero-header-section"
          className="relative min-h-[85vh] grid grid-cols-1 lg:grid-cols-12 border-b border-neutral-100 dark:border-neutral-900 bg-neutral-50 dark:bg-neutral-950"
        >
          {/* Left Hero side - Typography & Content */}
          <div className="lg:col-span-6 flex flex-col justify-center px-6 sm:px-12 lg:px-20 py-16 lg:py-24 space-y-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[10px] font-semibold tracking-[0.3em] uppercase text-neutral-400 dark:text-neutral-500">
                <Sparkles className="w-3.5 h-3.5" />
                Atelier Haute Couture Paris
              </div>
              
              <h2 className="text-4xl sm:text-5xl xl:text-6xl font-light tracking-tight text-neutral-900 dark:text-white leading-tight">
                L'Élégance <br />
                <span className="font-semibold italic font-serif">Intemporelle</span>
              </h2>
              
              <p className="text-sm font-light text-neutral-500 dark:text-neutral-400 max-w-md leading-relaxed">
                Découvrez notre nouvelle collection capsule. Une sélection de silhouettes minimalistes, coupées dans des matières nobles sourcées auprès des meilleures filatures d'Italie et du Royaume-Uni.
              </p>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-4">
              <a 
                href="#catalogue"
                className="h-12 px-8 flex items-center justify-center bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-900 text-white text-xs font-semibold uppercase tracking-widest transition-colors duration-300"
              >
                Explorer le Catalogue
              </a>
              <a 
                href="#atelier"
                className="h-12 px-8 flex items-center justify-center border border-neutral-200 dark:border-neutral-800 hover:border-neutral-900 dark:hover:border-white text-neutral-800 dark:text-neutral-200 hover:text-neutral-900 dark:hover:text-white text-xs font-semibold uppercase tracking-widest transition-all duration-300"
              >
                L'Atelier de Création
              </a>
            </div>

            {/* Small stats/trust highlights */}
            <div className="pt-8 border-t border-neutral-200/50 dark:border-neutral-900/50 grid grid-cols-3 gap-6">
              <div>
                <p className="text-xl font-semibold text-neutral-900 dark:text-white">100%</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Matières Nobles</p>
              </div>
              <div>
                <p className="text-xl font-semibold text-neutral-900 dark:text-white">Europe</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Confection Artisanale</p>
              </div>
              <div>
                <p className="text-xl font-semibold text-neutral-900 dark:text-white">30J</p>
                <p className="text-[10px] text-neutral-400 uppercase tracking-wider mt-0.5">Essai à domicile</p>
              </div>
            </div>
          </div>

          {/* Right Hero side - Spectacular Unsplash Image */}
          <div className="lg:col-span-6 relative aspect-[4/3] lg:aspect-auto overflow-hidden bg-neutral-100 dark:bg-neutral-900 border-l border-neutral-100 dark:border-neutral-900">
            <img
              src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop"
              alt="Maison Luxe Couture Haute Automne-Hiver"
              className="absolute inset-0 w-full h-full object-cover object-center transform scale-100 hover:scale-105 transition-transform duration-10000 ease-out"
              referrerPolicy="no-referrer"
            />
            
            {/* Elegant overlay card in the bottom corner */}
            <div className="absolute bottom-8 right-8 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-sm p-5 border border-neutral-100 dark:border-neutral-800 max-w-xs shadow-lg hidden sm:block">
              <span className="text-[9px] tracking-widest uppercase font-semibold text-neutral-400">Édition Limitée</span>
              <h4 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase mt-1 tracking-wide">
                Le Manteau Laine &amp; Cachemire
              </h4>
              <p className="text-[10px] text-neutral-500 dark:text-neutral-400 font-light leading-relaxed mt-1.5">
                Façonné dans un drap de cachemire lourd camel. Disponible en précommande exclusive.
              </p>
              <a 
                href="#catalogue"
                className="inline-flex items-center gap-1.5 text-[9px] font-bold text-neutral-950 dark:text-white uppercase tracking-wider mt-3 hover:opacity-85"
              >
                Découvrir <ArrowDown className="w-3 h-3" />
              </a>
            </div>
          </div>
        </section>

        {/* Section 2: Storefront Catalog Header */}
        <section 
          id="catalogue"
          className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
        >
          {/* Header Title & Intro */}
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <div className="flex items-center justify-center gap-1 text-[10px] font-semibold tracking-[0.3em] uppercase text-neutral-400 dark:text-neutral-500">
              <Compass className="w-4 h-4 stroke-[1.5]" />
              NOTRE PRÊT-À-PORTER LUXE
            </div>
            <h2 className="text-3xl sm:text-4xl font-light tracking-tight text-neutral-900 dark:text-white">
              Le Catalogue Exclusif
            </h2>
            <div className="h-0.5 w-12 bg-neutral-900 dark:bg-white mx-auto my-4"></div>
            <p className="text-xs sm:text-sm font-light text-neutral-500 dark:text-neutral-400 leading-relaxed">
              Une garde-robe soignée pensée pour traverser les saisons. Chaque vêtement raconte une histoire de précision de coupe et de noblesse de matière.
            </p>
          </div>

          {/* Elegant Search Bar with Semantic suggestions */}
          <div className="max-w-xl mx-auto mb-12">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Rechercher une occasion, un style, une matière... (ex: soirée, cachemire)"
                className="w-full h-12 pl-12 pr-10 text-xs tracking-wide bg-neutral-50 dark:bg-neutral-900/60 border border-neutral-200/60 dark:border-neutral-800 focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-600 transition-all font-light"
              />
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-neutral-400 stroke-[1.5]" />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-neutral-400 hover:text-neutral-950 dark:hover:text-white transition-colors cursor-pointer"
                  aria-label="Effacer la recherche"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            
            {/* Semantic Quick Tag Suggestions */}
            <div className="flex flex-wrap items-center justify-center gap-1.5 mt-3">
              <span className="text-[9px] uppercase tracking-wider text-neutral-400 font-medium mr-1 select-none">Suggestions :</span>
              {['Soirée', 'Été', 'Cachemire', 'Bureau', 'Cuir', 'Chaud'].map((tag) => {
                const isSelected = searchQuery.toLowerCase() === tag.toLowerCase();
                return (
                  <button
                    key={tag}
                    onClick={() => setSearchQuery(isSelected ? '' : tag)}
                    className={`text-[9px] uppercase tracking-wider px-2.5 py-1 transition-all border cursor-pointer ${
                      isSelected
                        ? 'bg-neutral-900 border-neutral-900 text-white dark:bg-white dark:border-white dark:text-neutral-950 font-medium'
                        : 'bg-white/80 dark:bg-neutral-900/40 border-neutral-200/40 dark:border-neutral-800/40 text-neutral-500 dark:text-neutral-400 hover:border-neutral-400 dark:hover:border-neutral-600'
                    }`}
                  >
                    {tag}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtering and sorting controls */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 mb-12 border-b border-neutral-100 dark:border-neutral-950">
            
            {/* Category selection */}
            <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
              <SlidersHorizontal className="w-4 h-4 text-neutral-400 mr-2 flex-shrink-0 hidden sm:block" />
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 h-9 text-xs font-medium uppercase tracking-wider rounded-full transition-all whitespace-nowrap cursor-pointer ${
                    activeCategory === cat
                      ? 'bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 font-semibold'
                      : 'bg-neutral-50 dark:bg-neutral-900 text-neutral-500 dark:text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                  }`}
                >
                  {cat === 'Tous' ? 'Tout voir' : cat}
                </button>
              ))}
            </div>

            {/* Sorting trigger */}
            <div className="flex items-center gap-3 w-full md:w-auto justify-between sm:justify-end border-t md:border-t-0 pt-4 md:pt-0">
              <span className="text-[10px] uppercase tracking-widest text-neutral-400 font-medium flex items-center gap-1.5">
                <ArrowUpDown className="w-3.5 h-3.5" />
                Trier par :
              </span>
              <select
                id="catalog-sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="h-10 px-4 text-xs font-light tracking-wide bg-neutral-50 border border-neutral-200/50 dark:bg-neutral-900 dark:border-neutral-800 text-neutral-700 dark:text-neutral-300 focus:outline-none focus:ring-1 focus:ring-neutral-400 dark:focus:ring-neutral-500 cursor-pointer min-w-[160px]"
              >
                <option value="default">Défaut (Recommandé)</option>
                <option value="price-asc">Prix : Du - cher au + cher</option>
                <option value="price-desc">Prix : Du + cher au - cher</option>
              </select>
            </div>

          </div>

          {/* Product Grid display */}
          {filteredProducts.length === 0 ? (
            <div className="py-24 text-center">
              <p className="text-sm font-light text-neutral-400 dark:text-neutral-500">
                Aucun produit ne correspond à vos filtres actuels.
              </p>
            </div>
          ) : (
            <div 
              id="catalog-product-grid"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-y-12 gap-x-8"
            >
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onQuickView={handleQuickView}
                />
              ))}
            </div>
          )}

        </section>

        {/* Section 3: Luxury banner and storytelling */}
        <section 
          id="atelier"
          className="bg-neutral-50 dark:bg-neutral-950 border-t border-b border-neutral-100 dark:border-neutral-900 transition-colors duration-300"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              
              {/* Storytelling image */}
              <div className="aspect-[4/3] sm:aspect-[16/10] lg:aspect-[4/3] bg-neutral-200 overflow-hidden relative border border-neutral-100 dark:border-neutral-800">
                <img
                  src="https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=800&auto=format&fit=crop"
                  alt="Savoir-faire et patronage d'exception"
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                  loading="lazy"
                />
              </div>

              {/* Storytelling text content */}
              <div className="space-y-6 max-w-xl">
                <span className="text-[10px] tracking-[0.3em] uppercase text-neutral-400 font-semibold block">
                  NOTRE MANIFESTE
                </span>
                <h3 className="text-2xl sm:text-3xl font-light tracking-wide text-neutral-900 dark:text-white">
                  L'Amour du Détail et du Patronage Pur
                </h3>
                <div className="h-0.5 w-12 bg-neutral-900 dark:bg-white my-3"></div>
                <p className="text-xs sm:text-sm font-light text-neutral-500 dark:text-neutral-400 leading-relaxed">
                  Dans notre atelier, chaque patron est dessiné à la main, ajusté à la perfection pour épouser naturellement les mouvements. Nous refusons les compromis de la production de masse. C'est pourquoi chacune de nos séries est produite en quantités limitées, numérotée, et confectionnée de manière responsable.
                </p>
                <div className="pt-4 flex items-center gap-8 text-[11px] font-semibold uppercase tracking-wider text-neutral-900 dark:text-neutral-100">
                  <div className="flex flex-col">
                    <span>100% Organique</span>
                    <span className="text-[9px] text-neutral-400 font-light mt-0.5">Coton &amp; Laine vierges</span>
                  </div>
                  <div className="w-px h-8 bg-neutral-200 dark:bg-neutral-800" />
                  <div className="flex flex-col">
                    <span>Zéro Intermédiaire</span>
                    <span className="text-[9px] text-neutral-400 font-light mt-0.5">Prix juste garanti</span>
                  </div>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      {/* Footer Integration */}
      <Footer />

      {/* Modals */}
      <ProductQuickViewModal
        isOpen={isQuickViewOpen}
        onClose={() => setIsQuickViewOpen(false)}
        product={selectedQuickViewProduct}
        onAddToCart={(product) => {
          setIsQuickViewOpen(false); // Close quick view first for seamless transition
          handleAddToCart(product);
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        product={selectedAddToCartProduct}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Package, Clock, Truck, ArrowLeft, Calendar, ShieldCheck, HelpCircle } from 'lucide-react';
import { Order } from '../types';

interface MyOrdersPageProps {
  onBack: () => void;
}

export default function MyOrdersPage({ onBack }: MyOrdersPageProps) {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!user) return;
    const fetchMyOrders = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/my-orders?email=${encodeURIComponent(user.email)}`);
        if (res.ok) {
          const data = await res.json();
          setOrders(data);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, [user]);

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-800 dark:text-neutral-100 transition-colors duration-300 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Navigation back */}
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-widest text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" /> Retour à la boutique
        </button>

        {/* Page Title */}
        <div className="mb-12">
          <span className="text-[10px] tracking-[0.3em] uppercase text-neutral-400 font-semibold block mb-2">
            ESPACE CLIENT PRIVÉ
          </span>
          <h1 className="text-3xl font-light tracking-tight text-neutral-950 dark:text-white">
            Suivi de Mes Commandes
          </h1>
          <p className="text-xs font-light text-neutral-400 mt-2">
            Compte : {user?.email}
          </p>
          <div className="h-0.5 w-12 bg-neutral-900 dark:bg-white mt-4"></div>
        </div>

        {loading ? (
          <div className="py-20 text-center">
            <div className="animate-spin inline-block w-8 h-8 border-2 border-neutral-200 dark:border-neutral-800 border-t-neutral-900 dark:border-t-white rounded-full"></div>
            <p className="text-xs font-light text-neutral-400 mt-4">Chargement de votre historique d'achat...</p>
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-900 p-12 text-center shadow-sm">
            <Package className="w-10 h-10 mx-auto text-neutral-300 dark:text-neutral-700 stroke-[1.2] mb-4" />
            <h3 className="text-sm font-medium text-neutral-900 dark:text-white uppercase tracking-wider">
              Aucune commande trouvée
            </h3>
            <p className="text-xs font-light text-neutral-400 mt-2 max-w-sm mx-auto leading-relaxed">
              Vous n'avez pas encore passé de commande avec ce compte. Explorez notre collection et découvrez nos pièces uniques.
            </p>
            <button
              onClick={onBack}
              className="mt-6 h-10 px-6 bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 text-xs font-semibold uppercase tracking-wider hover:opacity-90 transition-opacity"
            >
              Découvrir le Catalogue
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => {
              const dateFormatted = new Date(order.createdAt).toLocaleDateString('fr-FR', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              });

              // Status badges mapping
              const isShipped = order.status === 'Expédiée';
              
              return (
                <div 
                  key={order.id}
                  className="bg-white dark:bg-neutral-900 border border-neutral-100 dark:border-neutral-850 p-6 shadow-sm flex flex-col md:flex-row gap-6 justify-between items-start md:items-center transition-all duration-300 hover:border-neutral-200 dark:hover:border-neutral-800"
                >
                  <div className="flex gap-4 items-start">
                    {/* Tiny thumbnail */}
                    <div className="w-16 h-20 bg-neutral-100 dark:bg-neutral-800 overflow-hidden shrink-0 border border-neutral-100 dark:border-neutral-800">
                      <img 
                        src={(order.variant?.product as any)?.images?.[0] || (order.variant?.product as any)?.image1 || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop'} 
                        alt={order.variant?.product?.name || 'Vêtement'}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        loading="lazy"
                      />
                    </div>

                    <div className="space-y-1">
                      <span className="text-[10px] uppercase font-mono tracking-wide text-neutral-400">
                        Réf : #{order.id.slice(0, 8)}
                      </span>
                      <h3 className="text-sm font-medium text-neutral-950 dark:text-white">
                        {order.variant?.product?.name || 'Article Exclusif'}
                      </h3>
                      <p className="text-xs font-light text-neutral-400">
                        Taille : {order.variant?.size} • Couleur : <span className="inline-block w-2.5 h-2.5 rounded-full border border-neutral-200 align-middle" style={{ backgroundColor: order.variant?.color }} /> • Qté : {order.quantity}
                      </p>
                      <div className="flex items-center gap-4 text-[11px] font-mono text-neutral-500 mt-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" /> {dateFormatted}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Status track and total price */}
                  <div className="w-full md:w-auto flex flex-row md:flex-col justify-between items-end gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-neutral-100 dark:border-neutral-800">
                    <div className="text-left md:text-right">
                      <p className="text-[10px] uppercase tracking-wider font-light text-neutral-400">Total payé</p>
                      <p className="text-base font-semibold text-neutral-950 dark:text-white">{order.totalPrice} €</p>
                    </div>

                    <div className="flex items-center gap-2">
                      {isShipped ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium tracking-wide uppercase bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50">
                          <Truck className="w-3.5 h-3.5" /> Expédiée
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-medium tracking-wide uppercase bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400 border border-amber-100 dark:border-amber-900/50">
                          <Clock className="w-3.5 h-3.5" /> En préparation
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Assistance callout */}
            <div className="mt-8 bg-neutral-100 dark:bg-neutral-900/40 p-4 border border-neutral-200/50 dark:border-neutral-850 flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-neutral-500 dark:text-neutral-400 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-semibold text-neutral-900 dark:text-white uppercase tracking-wider">Achat 100% Sécurisé &amp; Garantie Haute Couture</h4>
                <p className="text-[11px] font-light text-neutral-400 leading-relaxed mt-1">
                  Chaque pièce est soigneusement inspectée avant expédition. Pour toute question ou demande d'ajustement, veuillez contacter notre concierge à <span className="underline">concierge@maisonluxe.com</span>.
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

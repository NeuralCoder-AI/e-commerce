import React, { useState, useEffect } from 'react';
import { UserCheck, Search, ArrowUpDown, X, Package, Calendar, CalendarDays, ArrowLeft, TrendingUp } from 'lucide-react';
import { Order } from '../types';

interface ClientCRM {
  id: string;
  name: string;
  email: string;
  createdAt: string;
  ordersCount: number;
  ltv: number;
}

interface AdminCRMProps {
  onBack: () => void;
}

export default function AdminCRM({ onBack }: AdminCRMProps) {
  const [clients, setClients] = useState<ClientCRM[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [search, setSearch] = useState<string>('');
  const [sortBy, setSortBy] = useState<'name' | 'ltv' | 'ordersCount'>('ltv');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Modal customer states
  const [selectedClient, setSelectedClient] = useState<ClientCRM | null>(null);
  const [selectedClientOrders, setSelectedClientOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState<boolean>(false);

  useEffect(() => {
    const fetchClients = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/admin/clients');
        if (res.ok) {
          const data = await res.json();
          setClients(data);
        }
      } catch (err) {
        console.error('Error fetching CRM clients:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchClients();
  }, []);

  const handleSort = (field: 'name' | 'ltv' | 'ordersCount') => {
    if (sortBy === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(field);
      setSortOrder('desc');
    }
  };

  const handleOpenClientDetails = async (client: ClientCRM) => {
    setSelectedClient(client);
    setLoadingOrders(true);
    try {
      const res = await fetch(`/api/admin/clients/${client.id}/orders`);
      if (res.ok) {
        const data = await res.json();
        setSelectedClientOrders(data);
      }
    } catch (err) {
      console.error('Failed to load client orders:', err);
    } finally {
      setLoadingOrders(false);
    }
  };

  const sortedAndFiltered = React.useMemo(() => {
    let result = [...clients];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(c => 
        c.name.toLowerCase().includes(q) || 
        c.email.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      let valA: any = a[sortBy];
      let valB: any = b[sortBy];

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [clients, search, sortBy, sortOrder]);

  return (
    <div className="min-h-screen bg-neutral-900 text-neutral-100 transition-colors duration-300 py-10 px-6 sm:px-12">
      <div className="max-w-7xl mx-auto">
        
        {/* Navigation / Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-10">
          <div>
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-neutral-400 hover:text-white transition-colors mb-4"
            >
              <ArrowLeft className="w-4 h-4" /> Retour au Dashboard
            </button>
            <h1 className="text-3xl font-light tracking-tight text-white flex items-center gap-3">
              <UserCheck className="w-8 h-8 text-neutral-300 stroke-[1.5]" /> CRM Clients &amp; LTV
            </h1>
          </div>

          {/* Quick stats banner */}
          <div className="bg-neutral-800/50 border border-neutral-800 p-4 rounded-sm flex items-center gap-6">
            <div>
              <p className="text-[10px] uppercase text-neutral-500 tracking-wider">Total Clients</p>
              <p className="text-2xl font-semibold text-white">{clients.length}</p>
            </div>
            <div className="w-px h-8 bg-neutral-700" />
            <div>
              <p className="text-[10px] uppercase text-neutral-500 tracking-wider">LTV Moyen</p>
              <p className="text-2xl font-semibold text-amber-400">
                {clients.length > 0 
                  ? Math.round(clients.reduce((sum, c) => sum + c.ltv, 0) / clients.length) 
                  : 0} €
              </p>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8 flex flex-col sm:flex-row gap-4 items-center">
          <div className="relative w-full sm:max-w-md">
            <span className="absolute inset-y-0 left-3 flex items-center pointer-events-none">
              <Search className="w-4 h-4 text-neutral-500" />
            </span>
            <input
              type="text"
              placeholder="Rechercher par nom ou email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-neutral-800 border border-neutral-750 text-xs text-white focus:outline-none focus:ring-1 focus:ring-neutral-500 rounded-sm font-light transition-all"
            />
          </div>
          <p className="text-xs font-light text-neutral-400">
            {sortedAndFiltered.length} client{sortedAndFiltered.length > 1 ? 's' : ''} trouvé{sortedAndFiltered.length > 1 ? 's' : ''}
          </p>
        </div>

        {/* Clients Table */}
        {loading ? (
          <div className="py-24 text-center">
            <div className="animate-spin inline-block w-8 h-8 border-2 border-neutral-750 border-t-white rounded-full mb-4"></div>
            <p className="text-xs font-light text-neutral-400">Génération du répertoire CRM de luxe...</p>
          </div>
        ) : sortedAndFiltered.length === 0 ? (
          <div className="bg-neutral-850 p-12 text-center border border-neutral-800 rounded-sm">
            <p className="text-xs font-light text-neutral-400">Aucun client ne correspond à votre recherche.</p>
          </div>
        ) : (
          <div className="bg-neutral-850 border border-neutral-800 rounded-sm overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-neutral-800 bg-neutral-800/40 text-[10px] font-semibold uppercase tracking-wider text-neutral-400 select-none">
                    <th 
                      onClick={() => handleSort('name')}
                      className="p-4 cursor-pointer hover:bg-neutral-800/70 transition-colors"
                    >
                      <span className="flex items-center gap-1.5">
                        Client <ArrowUpDown className="w-3.5 h-3.5" />
                      </span>
                    </th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Date d'inscription</th>
                    <th 
                      onClick={() => handleSort('ordersCount')}
                      className="p-4 cursor-pointer hover:bg-neutral-800/70 transition-colors text-center"
                    >
                      <span className="flex items-center justify-center gap-1.5">
                        Commandes <ArrowUpDown className="w-3.5 h-3.5" />
                      </span>
                    </th>
                    <th 
                      onClick={() => handleSort('ltv')}
                      className="p-4 cursor-pointer hover:bg-neutral-800/70 transition-colors text-right"
                    >
                      <span className="flex items-center justify-end gap-1.5">
                        LTV (Total Dépensé) <ArrowUpDown className="w-3.5 h-3.5" />
                      </span>
                    </th>
                    <th className="p-4 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-800 text-xs font-light">
                  {sortedAndFiltered.map((client) => {
                    const signupDate = new Date(client.createdAt).toLocaleDateString('fr-FR', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric'
                    });

                    return (
                      <tr 
                        key={client.id}
                        className="hover:bg-neutral-800/30 transition-colors group"
                      >
                        <td className="p-4 font-medium text-white group-hover:text-amber-300 transition-colors">
                          {client.name}
                        </td>
                        <td className="p-4 text-neutral-400">{client.email}</td>
                        <td className="p-4 text-neutral-500 font-mono text-[11px]">{signupDate}</td>
                        <td className="p-4 text-center font-mono font-medium text-neutral-300">{client.ordersCount}</td>
                        <td className="p-4 text-right font-mono font-semibold text-amber-400">
                          {client.ltv.toLocaleString('fr-FR')} €
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => handleOpenClientDetails(client)}
                            className="text-[10px] font-semibold uppercase tracking-wider px-3 py-1.5 bg-neutral-800 hover:bg-white hover:text-neutral-900 border border-neutral-700 hover:border-white transition-all rounded-sm"
                          >
                            Détails &amp; Historique
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Deep Dive Client History Modal */}
        {selectedClient && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-neutral-850 border border-neutral-850 max-w-3xl w-full max-h-[85vh] flex flex-col rounded-sm overflow-hidden shadow-2xl relative animate-in fade-in zoom-in duration-200">
              
              {/* Close Button */}
              <button
                onClick={() => setSelectedClient(null)}
                className="absolute top-4 right-4 text-neutral-400 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Modal Header */}
              <div className="p-6 border-b border-neutral-800 bg-neutral-900">
                <span className="text-[9px] uppercase tracking-widest text-amber-400 font-semibold flex items-center gap-1">
                  <TrendingUp className="w-3.5 h-3.5" /> Profil Client Portefeuille d'Exception
                </span>
                <h3 className="text-xl font-light text-white mt-2">{selectedClient.name}</h3>
                <p className="text-xs font-light text-neutral-400 mt-1">{selectedClient.email}</p>
                
                {/* Micro KPIs */}
                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="p-3 bg-neutral-850 rounded-sm">
                    <p className="text-[10px] text-neutral-500 uppercase tracking-wider">Volume total d'achats (LTV)</p>
                    <p className="text-xl font-semibold text-amber-300 font-mono mt-1">
                      {selectedClient.ltv.toLocaleString('fr-FR')} €
                    </p>
                  </div>
                  <div className="p-3 bg-neutral-850 rounded-sm">
                    <p className="text-[10px] text-neutral-500 uppercase tracking-wider">Fréquence de commandes</p>
                    <p className="text-xl font-semibold text-white font-mono mt-1">
                      {selectedClient.ordersCount} commande{selectedClient.ordersCount > 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Body / Orders History list */}
              <div className="p-6 overflow-y-auto flex-grow space-y-4">
                <h4 className="text-[10px] uppercase font-semibold text-neutral-400 tracking-widest flex items-center gap-1.5 mb-2">
                  <Package className="w-4 h-4" /> Historique d'achats détaillé
                </h4>

                {loadingOrders ? (
                  <div className="py-12 text-center">
                    <div className="animate-spin inline-block w-6 h-6 border-2 border-neutral-750 border-t-white rounded-full"></div>
                  </div>
                ) : selectedClientOrders.length === 0 ? (
                  <p className="text-xs text-neutral-500 font-light text-center py-8">Aucun historique d'achat disponible.</p>
                ) : (
                  <div className="space-y-3">
                    {selectedClientOrders.map((order) => {
                      const orderDate = new Date(order.createdAt).toLocaleDateString('fr-FR', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      });

                      return (
                        <div 
                          key={order.id}
                          className="bg-neutral-900 border border-neutral-800 p-4 flex gap-4 items-start rounded-sm"
                        >
                          {/* Image mini */}
                          <div className="w-12 h-16 bg-neutral-800 border border-neutral-750 overflow-hidden shrink-0">
                            <img 
                              src={((order.variant?.product) as any)?.image1 || (order.variant?.product as any)?.images?.[0] || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop'} 
                              alt="Vêtement"
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                          </div>

                          {/* Info */}
                          <div className="flex-grow space-y-1">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-mono text-neutral-500">REF: #{order.id.slice(0, 8)}</span>
                              <span className="text-xs font-mono font-medium text-amber-300">{order.totalPrice} €</span>
                            </div>
                            <h5 className="text-xs font-medium text-white">{order.variant?.product?.name || "Article de luxe"}</h5>
                            <p className="text-[11px] text-neutral-400 font-light">
                              Taille : {order.variant?.size} • Couleur : <span className="inline-block w-2.5 h-2.5 rounded-full border border-neutral-700 align-middle" style={{ backgroundColor: order.variant?.color }} /> • Qté : {order.quantity}
                            </p>
                            <div className="flex justify-between items-center pt-2 text-[10px] font-light text-neutral-500">
                              <span className="flex items-center gap-1 font-mono"><CalendarDays className="w-3.5 h-3.5" /> {orderDate}</span>
                              <span className={`px-2 py-0.5 rounded-full text-[9px] font-medium tracking-wide uppercase ${
                                order.status === 'Expédiée' 
                                  ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900/50' 
                                  : 'bg-amber-950/40 text-amber-400 border border-amber-900/50'
                              }`}>
                                {order.status}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-4 border-t border-neutral-800 bg-neutral-900 text-right">
                <button
                  onClick={() => setSelectedClient(null)}
                  className="px-5 py-2 bg-neutral-800 text-xs font-semibold uppercase tracking-wider hover:bg-neutral-700 transition-colors rounded-sm"
                >
                  Fermer
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}

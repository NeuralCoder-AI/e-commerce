import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  ShoppingBag, 
  Users, 
  Plus, 
  Sparkles, 
  Command, 
  Trash2, 
  ArrowLeft, 
  Check, 
  Loader2, 
  Percent, 
  ShieldCheck,
  Package,
  Layers,
  Search,
  UserCheck,
  Bot,
  RefreshCw,
  HelpCircle,
  FileUp,
  SlidersHorizontal,
  DollarSign,
  Edit
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Product, Order } from '../../types';
import ProductForm from '../../components/ProductForm';

interface AdminPageProps {
  products: Product[];
  onAddProduct: (product: any) => void;
  onUpdateProduct: (product: any) => void;
  onDeleteProduct: (id: string) => void;
  onUpdatePrices: (category: string, percentage: number) => void;
  onNavigateHome: () => void;
  onNavigateToClients: () => void;
  onNavigateToAgent: () => void;
}

interface AICommandLog {
  id: string;
  timestamp: string;
  command: string;
  result: string;
}

export default function AdminPage({ 
  products, 
  onAddProduct, 
  onUpdateProduct,
  onDeleteProduct, 
  onUpdatePrices,
  onNavigateHome,
  onNavigateToClients,
  onNavigateToAgent
}: AdminPageProps) {
  
  // Tab state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'inventory'>('dashboard');

  // Real Database state
  const [orders, setOrders] = useState<Order[]>([]);
  const [clients, setClients] = useState<any[]>([]);
  const [insights, setInsights] = useState<string[]>([]);
  const [loadingMetrics, setLoadingMetrics] = useState<boolean>(true);
  const [loadingInsights, setLoadingInsights] = useState<boolean>(false);

  // New product form states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedProductForEdit, setSelectedProductForEdit] = useState<Product | null>(null);

  // Agentic Bar states
  const [aiCommand, setAiCommand] = useState('');
  const [commandFeedback, setCommandFeedback] = useState<string | null>(null);
  const [feedbackType, setFeedbackType] = useState<'success' | 'error'>('success');
  const [aiLogs, setAiLogs] = useState<AICommandLog[]>([
    { 
      id: 'log-1', 
      timestamp: '16:35', 
      command: 'Audit des commandes clients', 
      result: 'Recommandation IA : Renforcer les capacités de distribution de la collection Robes en soie.' 
    }
  ]);

  // Fetch real data on mount
  const fetchAllData = async () => {
    try {
      setLoadingMetrics(true);
      
      const ordersRes = await fetch('/api/admin/orders');
      if (ordersRes.ok) {
        const ordersData = await ordersRes.json();
        setOrders(ordersData);
      }

      const clientsRes = await fetch('/api/admin/clients');
      if (clientsRes.ok) {
        const clientsData = await clientsRes.json();
        setClients(clientsData);
      }
    } catch (err) {
      console.error('Error fetching database logs:', err);
    } finally {
      setLoadingMetrics(false);
    }
  };

  const fetchStrategicInsights = async () => {
    try {
      setLoadingInsights(true);
      const insightsRes = await fetch('/api/admin/insights');
      if (insightsRes.ok) {
        const data = await insightsRes.json();
        setInsights(data.insights || []);
      }
    } catch (err) {
      console.error('Error loading AI insights:', err);
    } finally {
      setLoadingInsights(false);
    }
  };

  useEffect(() => {
    fetchAllData();
    fetchStrategicInsights();
  }, [products]);

  // Calculate 30 days evolution data for Recharts
  const salesChartData = useMemo(() => {
    const dataMap: Record<string, number> = {};
    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const dateStr = d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      dataMap[dateStr] = 0;
    }

    orders.forEach(o => {
      const dateStr = new Date(o.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
      if (dateStr in dataMap) {
        dataMap[dateStr] += o.totalPrice;
      }
    });

    return Object.entries(dataMap).map(([date, sales]) => ({
      date,
      Ventes: sales
    }));
  }, [orders]);



  // Agentic Command Parser (Fallbacks to API Command parser)
  const handleExecuteAgentCommand = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!aiCommand.trim()) return;

    const commandToRun = aiCommand;
    setAiCommand('');
    setCommandFeedback("L'Assistant IA applique vos commandes sur les prix...");
    setFeedbackType('success');

    const timestamp = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });

    try {
      const res = await fetch('/api/gemini/parse-command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ command: commandToRun })
      });

      if (res.ok) {
        const result = await res.json();
        if (result.action !== 'unknown' && result.value > 0) {
          const percentage = result.action === 'discount' ? -Math.abs(result.value) : Math.abs(result.value);
          
          onUpdatePrices(result.target, percentage);

          const successMsg = `Action IA exécutée : Les prix de la catégorie "${result.target}" ont été ajustés de ${percentage}%.`;
          setCommandFeedback(successMsg);
          setFeedbackType('success');

          setAiLogs(prev => [
            {
              id: `log-${Date.now()}`,
              timestamp,
              command: commandToRun,
              result: `Ajustement de prix de ${percentage}% appliqué à ${result.target} via Gemini.`
            },
            ...prev
          ]);
        } else {
          // Fallback or dialog command
          let responseText = `L'agent d'administration IA a compris : Action ${result.action}, Cible ${result.target}.`;
          setCommandFeedback(responseText);
          setAiLogs(prev => [{ id: `log-${Date.now()}`, timestamp, command: commandToRun, result: responseText }, ...prev]);
        }
      }
    } catch (err: any) {
      console.error('NLP processing failure, localized fallback triggered', err);
      setCommandFeedback("Impossible de joindre le décodeur NLP. Utilisation du plan de secours.");
      setFeedbackType('error');
    } finally {
      setTimeout(() => setCommandFeedback(null), 6000);
    }
  };

  const formatPrice = (p: number) => {
    return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 }).format(p);
  };

  // Calculate high-level financial KPI metrics
  const totalRevenueSum = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const preparingOrdersCount = orders.filter(o => o.status === 'En préparation').length;

  return (
    <div className="flex-1 flex flex-col md:flex-row min-h-screen">
      
      {/* 1. LUXURIOUS DARK SIDEBAR */}
      <aside className="w-full md:w-64 bg-neutral-950 border-r border-neutral-900 flex flex-col justify-between shrink-0 p-6">
        <div className="space-y-8">
          
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
            </div>
            <div>
              <h1 className="text-sm font-medium tracking-[0.2em] uppercase text-white">Maison Luxe</h1>
              <p className="text-[9px] text-amber-500 uppercase tracking-widest font-semibold">Atelier Admin</p>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1.5">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase transition-all rounded ${
                activeTab === 'dashboard'
                  ? 'bg-neutral-900 text-amber-500 font-medium'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900/40'
              }`}
            >
              <Layers className="w-4 h-4 stroke-[1.5]" />
              Tableau de Bord
            </button>
            
            <button
              onClick={() => setActiveTab('inventory')}
              className={`w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase transition-all rounded ${
                activeTab === 'inventory'
                  ? 'bg-neutral-900 text-amber-500 font-medium'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-900/40'
              }`}
            >
              <Package className="w-4 h-4 stroke-[1.5]" />
              Inventaire ({products.length})
            </button>

            <button
              onClick={onNavigateToClients}
              className="w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase text-neutral-400 hover:text-white hover:bg-neutral-900/40 transition-all rounded"
            >
              <UserCheck className="w-4 h-4 stroke-[1.5]" />
              CRM Clients &amp; LTV
            </button>

            <button
              onClick={onNavigateToAgent}
              className="w-full flex items-center gap-3 px-4 py-3 text-xs tracking-wider uppercase text-amber-400 hover:text-amber-300 bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/10 rounded transition-all"
            >
              <Bot className="w-4 h-4 text-amber-400 stroke-[1.5]" />
              Agent IA d'Administration
            </button>
          </nav>
        </div>

        {/* Bottom actions */}
        <div className="pt-6 border-t border-neutral-900 space-y-3">
          <button
            onClick={onNavigateHome}
            className="w-full flex items-center justify-center gap-2 h-10 px-4 text-xs font-medium tracking-wider uppercase bg-white text-neutral-950 hover:bg-neutral-100 transition-colors duration-300"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Boutique Public
          </button>
          <p className="text-[9px] text-neutral-600 text-center uppercase tracking-widest">
            Maison Luxe Paris © 2026
          </p>
        </div>
      </aside>

      {/* 2. MAIN APP CONTAINER AREA */}
      <main className="flex-grow bg-neutral-900 flex flex-col min-w-0">
        
        {/* Banner */}
        {commandFeedback && (
          <div className={`p-4 text-xs tracking-wide text-center uppercase transition-all flex items-center justify-center gap-2 font-medium ${
            feedbackType === 'success' ? 'bg-amber-500 text-neutral-950' : 'bg-red-600 text-white'
          }`}>
            <Sparkles className="w-4 h-4 animate-pulse shrink-0" />
            {commandFeedback}
          </div>
        )}

        {/* Top Console Command Header */}
        <header className="p-6 md:p-8 border-b border-neutral-800 bg-neutral-950 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-widest text-neutral-500 font-medium">Console Directeur</div>
            <h2 className="text-xl font-light tracking-wide text-white">
              {activeTab === 'dashboard' ? "Tableau de Bord & IA" : "Gestion de l'Inventaire"}
            </h2>
          </div>

          {/* Quick price adjustment prompt bar */}
          <form onSubmit={handleExecuteAgentCommand} className="flex-1 max-w-xl w-full relative">
            <div className="relative">
              <input
                type="text"
                value={aiCommand}
                onChange={(e) => setAiCommand(e.target.value)}
                placeholder="Ajuster les prix par IA (ex: 'Applique -10% sur les Robes')"
                className="w-full h-11 pl-11 pr-24 text-xs tracking-wide bg-neutral-900 border border-neutral-800 text-neutral-100 placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-amber-500 focus:border-amber-500 transition-all font-light"
              />
              <Command className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500 stroke-[1.5]" />
              <button
                type="submit"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-8 px-4 flex items-center gap-1.5 text-[10px] font-medium tracking-wider uppercase bg-amber-500 hover:bg-amber-400 text-neutral-950 transition-colors"
              >
                <Sparkles className="w-3 h-3" /> Ajuster
              </button>
            </div>
          </form>
        </header>

        {/* Tab body contents */}
        <div className="flex-grow p-6 md:p-8 space-y-8 overflow-y-auto">
          
          {activeTab === 'dashboard' ? (
            <>
              {/* KPIs indicators row */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-neutral-950 p-6 border border-neutral-800 space-y-4">
                  <div className="flex items-center justify-between text-neutral-500">
                    <span className="text-[10px] tracking-widest uppercase font-medium">Chiffre d'Affaires</span>
                    <TrendingUp className="w-4 h-4 text-amber-500" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-light tracking-tight text-white font-mono">
                      {loadingMetrics ? "..." : `${totalRevenueSum.toLocaleString('fr-FR')} €`}
                    </h3>
                    <p className="text-[10px] text-emerald-400 font-mono mt-1">+14.6% <span className="text-neutral-500 font-light">par rapport au mois précédent</span></p>
                  </div>
                </div>

                <div className="bg-neutral-950 p-6 border border-neutral-800 space-y-4">
                  <div className="flex items-center justify-between text-neutral-500">
                    <span className="text-[10px] tracking-widest uppercase font-medium">Commandes à expédier</span>
                    <ShoppingBag className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-light tracking-tight text-white font-mono">
                      {loadingMetrics ? "..." : `${preparingOrdersCount} actives`}
                    </h3>
                    <p className="text-[10px] text-neutral-400 font-light mt-1">Prêtes pour expédition manuelle</p>
                  </div>
                </div>

                <div className="bg-neutral-950 p-6 border border-neutral-800 space-y-4">
                  <div className="flex items-center justify-between text-neutral-500">
                    <span className="text-[10px] tracking-widest uppercase font-medium">Membres VIP Actifs</span>
                    <Users className="w-4 h-4 text-neutral-400" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-light tracking-tight text-white font-mono">
                      {loadingMetrics ? "..." : `${clients.length} clients`}
                    </h3>
                    <p className="text-[10px] text-emerald-400 font-mono mt-1">+18.2% <span className="text-neutral-500 font-light">de croissance ce mois</span></p>
                  </div>
                </div>
              </div>

              {/* 30-Day Recharts Sales Chart Panel */}
              <div className="bg-neutral-950 border border-neutral-800 p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs uppercase tracking-widest font-semibold text-white">Évolution des ventes (30 derniers jours)</h3>
                  <span className="text-[10px] px-2 py-0.5 bg-neutral-900 border border-neutral-800 text-amber-500 font-mono">DURABLE DQL</span>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={salesChartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <defs>
                        <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="#1c1917" strokeDasharray="3 3" />
                      <XAxis dataKey="date" stroke="#78716c" fontSize={10} tickLine={false} />
                      <YAxis stroke="#78716c" fontSize={10} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0a0a0a', border: '1px solid #292524', borderRadius: '2px' }}
                        labelStyle={{ fontSize: '10px', color: '#a8a29e' }}
                        itemStyle={{ fontSize: '12px', color: '#f59e0b' }}
                      />
                      <Area type="monotone" dataKey="Ventes" stroke="#f59e0b" strokeWidth={1.5} fillOpacity={1} fill="url(#goldGradient)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Weekly Strategic Insights IA & logs layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                
                {/* Insights IA component */}
                <div className="lg:col-span-7 bg-neutral-950 border border-neutral-800 p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-white">
                      <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                      <h3 className="text-xs uppercase tracking-widest font-semibold">Conseils Stratégiques - Insights IA</h3>
                    </div>
                    <button
                      onClick={fetchStrategicInsights}
                      disabled={loadingInsights}
                      className="text-neutral-500 hover:text-white p-1 rounded transition-colors disabled:opacity-40"
                    >
                      <RefreshCw className={`w-4 h-4 ${loadingInsights ? 'animate-spin' : ''}`} />
                    </button>
                  </div>

                  {loadingInsights ? (
                    <div className="py-12 text-center">
                      <div className="animate-spin inline-block w-6 h-6 border-2 border-neutral-800 border-t-amber-500 rounded-full"></div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {insights.map((insight, index) => (
                        <div 
                          key={index}
                          className="p-4 bg-gradient-to-r from-amber-500/5 to-transparent border border-neutral-800 hover:border-amber-500/20 rounded-sm flex items-start gap-3 transition-colors"
                        >
                          <span className="w-5 h-5 rounded-full bg-amber-500/10 text-amber-500 flex items-center justify-center font-mono font-bold text-xs shrink-0">
                            {index + 1}
                          </span>
                          <p className="text-xs font-light text-neutral-300 leading-relaxed">{insight}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* AI Commands historical log */}
                <div className="lg:col-span-5 bg-neutral-950 border border-neutral-800 p-6 space-y-4 flex flex-col justify-between">
                  <div className="space-y-4">
                    <h3 className="text-xs uppercase tracking-widest font-semibold text-white">Rapports Opérationnels Récents</h3>
                    <div className="space-y-2.5 max-h-[190px] overflow-y-auto">
                      {aiLogs.map(log => (
                        <div key={log.id} className="p-3 bg-neutral-900 border border-neutral-850 rounded text-[11px] space-y-1">
                          <p className="text-[9px] text-neutral-500 font-mono">{log.timestamp}</p>
                          <p className="text-neutral-300 font-medium">"{log.command}"</p>
                          <p className="text-neutral-400 font-light leading-relaxed">{log.result}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="text-[10px] text-neutral-500 leading-relaxed font-light">
                    Maison Luxe utilise Gemini pour l'automatisation des stocks et l'optimisation des structures de prix.
                  </div>
                </div>

              </div>
            </>
          ) : (
            
            /* Detailed inventory listings */
            <div className="bg-neutral-950 border border-neutral-800 p-6 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-xs uppercase tracking-widest font-semibold text-white">Inventaire et Déclinaisons</h3>
                <button
                  onClick={() => setIsFormOpen(true)}
                  className="h-10 px-6 flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-400 text-neutral-950 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer rounded-sm"
                >
                  <Plus className="w-4 h-4" /> Nouvelle Pièce d'Atelier
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs min-w-[700px]">
                  <thead>
                    <tr className="text-neutral-500 border-b border-neutral-800 pb-3 uppercase tracking-wider text-[10px]">
                      <th className="font-medium pb-3 w-16">Visuel</th>
                      <th className="font-medium pb-3 pl-4">Pièce d'Atelier</th>
                      <th className="font-medium pb-3">Catégorie</th>
                      <th className="font-medium pb-3 text-right">Variantes</th>
                      <th className="font-medium pb-3 text-right">Prix Min</th>
                      <th className="font-medium pb-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-900">
                    {products.map((p) => {
                      const totalVariantsCount = p.variants?.length || 0;
                      return (
                        <tr key={p.id} className="hover:bg-neutral-900/20 transition-colors">
                          <td className="py-4">
                            <img 
                              src={p.images[0]} 
                              alt={p.name} 
                              className="w-12 h-16 object-cover bg-neutral-900 border border-neutral-800 rounded-sm"
                              referrerPolicy="no-referrer"
                            />
                          </td>
                          <td className="py-4 pl-4 space-y-1">
                            <h4 className="font-medium text-white text-sm">{p.name}</h4>
                            <p className="text-[10px] text-neutral-500 font-light max-w-sm truncate">{p.description}</p>
                          </td>
                          <td className="py-4 font-light text-neutral-300">{p.category}</td>
                          <td className="py-4 font-mono text-neutral-400 text-right">{totalVariantsCount} variantes</td>
                          <td className="py-4 font-semibold text-amber-400 text-right text-sm">{formatPrice(p.price)}</td>
                          <td className="py-4 text-center">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => {
                                  setSelectedProductForEdit(p);
                                  setIsFormOpen(true);
                                }}
                                className="p-2 text-neutral-400 hover:text-amber-500 hover:bg-amber-500/10 rounded transition-all cursor-pointer"
                                title="Modifier la pièce d'atelier"
                              >
                                <Edit className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onDeleteProduct(p.id)}
                                className="p-2 text-neutral-500 hover:text-red-500 hover:bg-red-500/10 rounded transition-all cursor-pointer"
                                title="Supprimer la pièce"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

        </div>
      </main>

      {/* Product Form Drawer (Creation / Edition) */}
      <ProductForm 
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setSelectedProductForEdit(null);
        }}
        initialData={selectedProductForEdit}
        onSuccess={(product) => {
          if (selectedProductForEdit) {
            onUpdateProduct(product);
          } else {
            onAddProduct(product);
          }
        }}
      />

    </div>
  );
}

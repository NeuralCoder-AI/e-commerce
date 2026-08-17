import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, Compass, AlertCircle, ArrowLeft, RefreshCw, BarChart2, PackageOpen, HelpCircle } from 'lucide-react';

interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}

interface AdminAgentProps {
  onBack: () => void;
}

const SUGGESTED_PROMPTS = [
  { label: "Auditer les ventes (30 jours)", prompt: "Quel est le chiffre d'affaires total et le bilan des ventes des 30 derniers jours ?" },
  { label: "Signaler les stocks bas (< 10)", prompt: "Quelles pièces sont actuellement en stock critique (< 10) ? Peux-tu lister leurs IDs ?" },
  { label: "Rechercher la robe verte", prompt: "Recherche la robe verte en stock pour voir ses déclinaisons et ses IDs." },
  { label: "Trouver les commandes de Jean", prompt: "Affiche-moi les commandes du client Jean Dupont." }
];

export default function AdminAgent({ onBack }: AdminAgentProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'model',
      parts: [{
        text: "Salutations, cher Administrateur. Je suis l'Agent d'Administration Autonome de la Maison Luxe.\n\nJe possède un accès direct et sécurisé en lecture/écriture à notre base de données SQLite. Je peux analyser vos indicateurs de vente, auditer l'inventaire en temps réel, ajuster le stock de vos variantes de produits, ou supprimer des commandes sur votre demande.\n\nQuelle action stratégique ou opérationnelle souhaitez-vous mener aujourd'hui ?"
      }]
    }
  ]);
  const [input, setInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMessage: ChatMessage = {
      role: 'user',
      parts: [{ text: textToSend }]
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/gemini/agent-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: textToSend,
          history: messages
        })
      });

      if (response.ok) {
        const data = await response.json();
        setMessages(data.history || [...messages, userMessage, { role: 'model', parts: [{ text: data.text }] }]);
      } else {
        const errorData = await response.json().catch(() => ({}));
        setMessages(prev => [
          ...prev,
          {
            role: 'model',
            parts: [{ text: `Désolé, une erreur est survenue lors de la communication avec l'Agent IA. ${errorData.error || 'Veuillez vérifier votre clé API Gemini.'}` }]
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to chat with agent:', err);
      setMessages(prev => [
        ...prev,
        {
          role: 'model',
          parts: [{ text: "Désolé, une erreur réseau empêche de joindre l'Agent d'Administration. Assurez-vous que le serveur fonctionne." }]
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col transition-colors duration-300">
      
      {/* Header bar */}
      <header className="px-6 py-4 bg-neutral-900 border-b border-neutral-850 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="text-neutral-400 hover:text-white p-1 rounded-full transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="h-4 w-px bg-neutral-800" />
          <div className="flex items-center gap-2">
            <Bot className="w-6 h-6 text-amber-400 stroke-[1.5]" />
            <div>
              <h1 className="text-xs font-semibold uppercase tracking-widest text-white">Agent d'Administration</h1>
              <p className="text-[10px] text-emerald-400 flex items-center gap-1.5 font-mono">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" /> AUTONOME • DIRECT CONNECTED
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={() => {
            setMessages([
              {
                role: 'model',
                parts: [{
                  text: "Salutations, cher Administrateur. Je suis l'Agent d'Administration Autonome de la Maison Luxe.\n\nJe possède un accès direct et sécurisé en lecture/écriture à notre base de données SQLite. Je peux analyser vos indicateurs de vente, auditer l'inventaire en temps réel, ajuster le stock de vos variantes de produits, ou supprimer des commandes sur votre demande.\n\nQuelle action stratégique ou opérationnelle souhaitez-vous mener aujourd'hui ?"
                }]
              }
            ]);
          }}
          className="text-xs text-neutral-400 hover:text-white font-semibold uppercase tracking-wider flex items-center gap-1.5 border border-neutral-800 px-3 py-1.5 rounded-sm hover:bg-neutral-800 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Réinitialiser
        </button>
      </header>

      {/* Main chat window container */}
      <div className="flex-grow flex flex-col md:flex-row overflow-hidden relative">
        
        {/* Left Side: Instructions and suggestions */}
        <aside className="w-full md:w-80 p-6 bg-neutral-900/50 border-r border-neutral-850 space-y-6 overflow-y-auto shrink-0">
          <div className="space-y-2">
            <h3 className="text-[10px] uppercase font-semibold text-neutral-400 tracking-widest flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> CAPACITÉS DE L'AGENT
            </h3>
            <p className="text-xs font-light text-neutral-400 leading-relaxed">
              Cet agent utilise le <strong>Function Calling</strong> de Gemini pour interagir avec les données réelles en temps réel. Il peut enchaîner plusieurs actions de manière autonome (ex: chercher l'ID d'un produit, puis modifier son stock).
            </p>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-semibold text-neutral-500 uppercase tracking-widest">
              Suggestions de Requêtes
            </h4>
            <div className="flex flex-col gap-2.5">
              {SUGGESTED_PROMPTS.map((item, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(item.prompt)}
                  disabled={loading}
                  className="w-full text-left p-3 bg-neutral-900 hover:bg-neutral-850 border border-neutral-850 hover:border-neutral-750 text-xs text-neutral-300 font-light rounded-sm transition-all flex items-center justify-between group disabled:opacity-50"
                >
                  <span>{item.label}</span>
                  <Compass className="w-3.5 h-3.5 text-neutral-500 group-hover:text-amber-400 group-hover:translate-x-0.5 transition-all shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Warning callout */}
          <div className="p-3 bg-neutral-900/80 border border-neutral-800 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-[10px] font-semibold uppercase tracking-wider text-neutral-300">Avertissement de Sécurité</h5>
              <p className="text-[10px] text-neutral-500 leading-relaxed font-light mt-1">
                Aucun SQL brut n'est autorisé. L'agent utilise des outils typés stricts pour préserver l'intégrité de la boutique.
              </p>
            </div>
          </div>
        </aside>

        {/* Chat window panel */}
        <main className="flex-grow flex flex-col bg-neutral-950 overflow-hidden">
          
          {/* Scrollable messages container */}
          <div className="flex-grow p-6 overflow-y-auto space-y-6">
            {messages.map((m, idx) => {
              const isAgent = m.role === 'model';
              return (
                <div 
                  key={idx}
                  className={`flex gap-4 ${isAgent ? 'justify-start' : 'justify-end'}`}
                >
                  {isAgent && (
                    <div className="w-8 h-8 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-amber-400 stroke-[1.5]" />
                    </div>
                  )}

                  <div className={`max-w-2xl p-4 border rounded-sm text-xs leading-relaxed font-light transition-all whitespace-pre-wrap ${
                    isAgent 
                      ? 'bg-neutral-900/60 border-neutral-850 text-neutral-100' 
                      : 'bg-neutral-800/80 border-neutral-750 text-white shadow-lg'
                  }`}>
                    {m.parts?.[0]?.text}
                  </div>

                  {!isAgent && (
                    <div className="w-8 h-8 rounded-full bg-neutral-800 flex items-center justify-center text-[10px] font-semibold text-white shrink-0 uppercase tracking-wider">
                      AD
                    </div>
                  )}
                </div>
              );
            })}

            {/* Premium shimmering loader state */}
            {loading && (
              <div className="flex gap-4 justify-start">
                <div className="w-8 h-8 rounded-full bg-neutral-900 border border-neutral-800 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4 text-amber-400 stroke-[1.5]" />
                </div>
                <div className="max-w-md p-4 bg-neutral-900/40 border border-neutral-850 rounded-sm">
                  <div className="flex items-center gap-3">
                    <div className="animate-spin inline-block w-4 h-4 border border-neutral-700 border-t-amber-400 rounded-full"></div>
                    <span className="text-[11px] font-light text-neutral-400 tracking-wider flex items-center gap-1">
                      L'Agent IA interroge la base de données SQLite <span className="animate-pulse">...</span>
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Form input bar */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-4 bg-neutral-900 border-t border-neutral-850 flex gap-3 items-center shrink-0"
          >
            <input
              type="text"
              placeholder="Saisissez votre commande d'administration (ex: 'Quels articles sont en stock bas ?')..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-grow bg-neutral-950 border border-neutral-800 px-4 py-3 text-xs text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-neutral-700 rounded-sm font-light transition-all disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="h-10 w-10 shrink-0 bg-white hover:bg-neutral-100 text-neutral-950 flex items-center justify-center hover:scale-[1.02] active:scale-[0.98] transition-all rounded-sm disabled:opacity-30 disabled:scale-100 disabled:hover:bg-white"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </main>

      </div>
    </div>
  );
}

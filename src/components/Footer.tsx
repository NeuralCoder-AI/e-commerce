import React, { FormEvent } from 'react';
import { Mail, ArrowRight } from 'lucide-react';

export default function Footer() {
  const handleNewsletterSubmit = (e: FormEvent) => {
    e.preventDefault();
    alert("Merci de votre intérêt. La newsletter de la Maison Luxe vous parviendra prochainement.");
  };

  return (
    <footer 
      id="main-storefront-footer"
      className="bg-neutral-50 dark:bg-neutral-950 border-t border-neutral-200/50 dark:border-neutral-900 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-16">
          
          {/* Brand Presentation Column */}
          <div className="md:col-span-1 space-y-4">
            <h3 className="text-sm font-light tracking-[0.25em] text-neutral-900 dark:text-neutral-100 uppercase">
              MAISON <span className="font-semibold">LUXE</span>
            </h3>
            <p className="text-xs font-light text-neutral-400 dark:text-neutral-500 leading-relaxed max-w-xs">
              L'excellence du savoir-faire artisanal et la pureté des lignes. Des pièces intemporelles façonnées au cœur de nos ateliers européens.
            </p>
          </div>

          {/* Sitemap column 1: Services */}
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-800 dark:text-neutral-200 mb-4">
              Services Clients
            </h4>
            <ul className="space-y-2.5 text-xs font-light text-neutral-500 dark:text-neutral-400">
              <li><a href="#help" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Prendre rendez-vous en boutique</a></li>
              <li><a href="#shipping" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Livraisons &amp; Retours offerts</a></li>
              <li><a href="#care" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Entretien de vos pièces d'exception</a></li>
              <li><a href="#faq" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Foire aux questions</a></li>
            </ul>
          </div>

          {/* Sitemap column 2: L'Atelier */}
          <div>
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-800 dark:text-neutral-200 mb-4">
              La Maison
            </h4>
            <ul className="space-y-2.5 text-xs font-light text-neutral-500 dark:text-neutral-400">
              <li><a href="#story" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Notre Histoire</a></li>
              <li><a href="#craft" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Artisanat &amp; Durabilité</a></li>
              <li><a href="#careers" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Carrières</a></li>
              <li><a href="#press" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Espace Presse</a></li>
            </ul>
          </div>

          {/* Newsletter Column */}
          <div className="md:col-span-1 space-y-4">
            <h4 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-800 dark:text-neutral-200">
              La Lettre Maison Luxe
            </h4>
            <p className="text-xs font-light text-neutral-400 dark:text-neutral-500 leading-relaxed">
              Inscrivez-vous pour recevoir nos invitations privées, l'accès anticipé à nos nouvelles collections et l'actualité de nos ateliers.
            </p>
            <form onSubmit={handleNewsletterSubmit} className="relative mt-2">
              <input
                id="footer-newsletter-input"
                type="email"
                required
                placeholder="Votre adresse email"
                className="w-full h-11 bg-transparent border-b border-neutral-300 dark:border-neutral-800 text-xs font-light placeholder-neutral-400 text-neutral-900 dark:text-white focus:outline-none focus:border-neutral-900 dark:focus:border-white transition-colors pr-10"
              />
              <button
                type="submit"
                className="absolute right-0 top-1/2 -translate-y-1/2 p-2 text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition-colors cursor-pointer"
                aria-label="S'abonner"
              >
                <ArrowRight className="w-4 h-4 stroke-[1.5]" />
              </button>
            </form>
          </div>

        </div>

        {/* Lower section */}
        <div className="pt-8 border-t border-neutral-200/60 dark:border-neutral-900/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-[10px] font-light text-neutral-400 dark:text-neutral-500">
          <div>
            &copy; {new Date().getFullYear()} Maison Luxe Haute Couture. Tous droits réservés.
          </div>
          <div className="flex gap-6">
            <a href="#terms" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Conditions Générales de Vente</a>
            <a href="#privacy" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Politique de Confidentialité</a>
            <a href="#cookies" className="hover:text-neutral-900 dark:hover:text-white transition-colors">Gérer les cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

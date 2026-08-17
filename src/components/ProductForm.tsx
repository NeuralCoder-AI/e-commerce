import React, { useState, useEffect } from 'react';
import { useDropzone } from 'react-dropzone';
import { 
  Plus, 
  Sparkles, 
  Trash2, 
  FileUp, 
  SlidersHorizontal, 
  Loader2, 
  Check, 
  AlertCircle, 
  X 
} from 'lucide-react';
import { Product } from '../types';

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  initialData: Product | null;
  onSuccess: (product: Product) => void;
}

// Helper to format Prisma DB model output into expected frontend Product format
const formatDbProductToFrontend = (p: any): Product => {
  const sizes = Array.from(new Set((p.variants || []).map((v: any) => v.size)));
  const colors = Array.from(new Set((p.variants || []).map((v: any) => v.color)));
  const price = (p.variants && p.variants.length > 0) ? Math.min(...p.variants.map((v: any) => v.price)) : 0;
  
  return {
    id: p.id,
    name: p.name,
    price,
    description: p.description,
    images: [
      p.image1 || 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop',
      p.image2 || 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop'
    ],
    sizes: sizes as string[],
    colors: colors as string[],
    category: p.category,
    tags: p.tags ? (typeof p.tags === 'string' ? p.tags.split(',') : p.tags) : [],
    variants: p.variants || []
  };
};

export default function ProductForm({ isOpen, onClose, initialData, onSuccess }: ProductFormProps) {
  // Form states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Manteaux');
  const [description, setDescription] = useState('');
  const [images, setImages] = useState<string[]>([]);
  
  // Variants editor states
  const [formVariants, setFormVariants] = useState<{ size: string; color: string; stock: number; price: number }[]>([]);
  const [vSize, setVSize] = useState('M');
  const [vColor, setVColor] = useState('#1C1917');
  const [vStock, setVStock] = useState('15');
  const [vPrice, setVPrice] = useState('950');

  // Async states
  const [isAiFilling, setIsAiFilling] = useState(false);
  const [aiStep, setAiStep] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  // Feedback states
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Load initialData when editing
  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setName(initialData.name || '');
        setCategory(initialData.category || 'Manteaux');
        setDescription(initialData.description || '');
        setImages(initialData.images || []);
        setFormVariants(initialData.variants || []);
      } else {
        // Default creation states
        setName('');
        setCategory('Manteaux');
        setDescription('');
        setImages([]);
        setFormVariants([{ size: 'M', color: '#1C1917', stock: 15, price: 950 }]);
      }
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [initialData, isOpen]);

  // Handle local file drop
  const onDrop = (acceptedFiles: File[]) => {
    setErrorMsg(null);
    const promises = acceptedFiles.map(file => {
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(new Error(`Impossible de lire le fichier: ${file.name}`));
        reader.readAsDataURL(file);
      });
    });

    Promise.all(promises)
      .then(base64s => {
        setImages(prev => [...prev, ...base64s]);
      })
      .catch(err => {
        console.error("Local upload error:", err);
        setErrorMsg("Une erreur est survenue lors du décodage de vos images.");
      });
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    multiple: true
  });

  const removeImage = (indexToRemove: number) => {
    setImages(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  // Handle AI vision scanning on the first uploaded image
  const handleGeminiVisionAutofill = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);

    if (images.length === 0) {
      setErrorMsg("Veuillez d'abord importer au moins une photo locale pour exécuter l'analyse IA.");
      return;
    }

    setIsAiFilling(true);
    setAiStep("Numérisation de l'image de haute couture...");

    try {
      // First image in the local list
      const base64String = images[0];

      setAiStep("Analyse stylistique par Gemini-3.5-Flash...");
      const res = await fetch('/api/gemini/analyze-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64Image: base64String })
      });

      if (!res.ok) {
        throw new Error("L'API d'analyse d'image a retourné une erreur.");
      }

      const result = await res.json();
      setAiStep("Génération des labels de prestige...");

      // Autofill fields only if they aren't fully populated manually yet
      if (!name) setName(result.title || "Création de Prestige");
      if (!description) setDescription(result.description || "Une pièce d'exception façonnée de manière artisanale.");
      if (category === 'Manteaux') setCategory(result.category || "Manteaux");

      setSuccessMsg("Analyse Gemini réussie ! Descriptions et catégories pré-remplies avec élégance.");
    } catch (error: any) {
      console.error("AI Vision failure captured safely:", error);
      setErrorMsg("L'IA n'a pas pu lire l'image, veuillez remplir manuellement.");
    } finally {
      setIsAiFilling(false);
      setAiStep('');
    }
  };

  // Add a variant item to variants list
  const handleAddVariant = () => {
    const stockVal = parseInt(vStock) || 0;
    const priceVal = parseInt(vPrice) || 0;
    if (!vSize.trim() || !vColor.trim()) return;

    if (formVariants.some(v => v.size.toUpperCase() === vSize.toUpperCase() && v.color.toLowerCase() === vColor.toLowerCase())) {
      setErrorMsg("Cette déclinaison taille / couleur existe déjà pour ce vêtement.");
      return;
    }

    setFormVariants(prev => [...prev, { size: vSize, color: vColor, stock: stockVal, price: priceVal }]);
    setVSize('M');
    setVColor('#1C1917');
    setVStock('15');
    setVPrice('950');
    setErrorMsg(null);
  };

  // Remove variant from list
  const handleRemoveVariant = (idx: number) => {
    setFormVariants(prev => prev.filter((_, i) => i !== idx));
  };

  // Safe Submit Handler with e.preventDefault() and strict Try/Catch
  const handleSubmitProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!name.trim() || !description.trim()) {
      setErrorMsg("Veuillez saisir un nom et une description pour ce vêtement.");
      return;
    }

    if (formVariants.length === 0) {
      setErrorMsg("Veuillez ajouter au moins une variante avec taille, couleur, stock et prix.");
      return;
    }

    setSubmitting(true);

    // Map images to image1 and image2
    const image1 = images[0] || "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop";
    const image2 = images[1] || images[0] || "https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop";

    const payload = {
      name,
      description,
      category,
      image1,
      image2,
      tags: `${category.toLowerCase()},luxe,atelier`,
      variants: formVariants.map(v => ({
        size: v.size,
        color: v.color,
        stock: Number(v.stock),
        price: Number(v.price)
      }))
    };

    try {
      const isEdit = !!initialData;
      const url = isEdit ? `/api/products/${initialData.id}` : '/api/products';
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || "Une erreur s'est produite lors de la synchronisation SQL.");
      }

      const rawProduct = await res.json();
      const formatted = formatDbProductToFrontend(rawProduct);

      setSuccessMsg(isEdit ? `La pièce "${formatted.name}" a été mise à jour !` : `La pièce "${formatted.name}" a été créée !`);
      
      // Call Success callback to update state in parent
      onSuccess(formatted);

      // Gracefully close after showing confirmation
      setTimeout(() => {
        onClose();
      }, 1200);

    } catch (err: any) {
      console.error("Product submission failed safely:", err);
      setErrorMsg(err.message || "Échec de l'enregistrement de la pièce d'atelier.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-neutral-950 border-l border-neutral-800 h-full flex flex-col justify-between overflow-y-auto p-6 md:p-8 animate-in slide-in-from-right duration-200 text-neutral-100">
        
        {/* Header bar */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-4 border-b border-neutral-900">
            <h3 className="text-sm font-semibold uppercase tracking-widest text-white">
              {initialData ? "Modification de Pièce" : "Atelier de Patronage Couture"}
            </h3>
            <button
              onClick={onClose}
              className="p-1 text-neutral-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Feedback banners */}
          {errorMsg && (
            <div className="p-3 bg-red-650 text-white text-xs rounded-sm flex items-start gap-2 border border-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-900/40 text-emerald-400 text-xs rounded-sm flex items-start gap-2 border border-emerald-800">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Drag & Drop Area */}
          <div 
            {...getRootProps()}
            className={`p-6 border border-dashed rounded-sm text-center transition-all cursor-pointer ${
              isDragActive 
                ? 'border-amber-400 bg-amber-500/5' 
                : 'border-neutral-850 hover:border-neutral-700 bg-neutral-900/30'
            }`}
          >
            <input {...getInputProps()} />
            <FileUp className="w-8 h-8 mx-auto text-neutral-500 mb-2 stroke-[1.2]" />
            <p className="text-xs font-light text-neutral-400">
              Glissez-déposez un ou plusieurs visuels ici, ou <span className="underline text-neutral-300 font-medium">parcourez vos fichiers</span>
            </p>
            <p className="text-[9px] text-neutral-600 uppercase tracking-wider mt-1.5">Images locales uniquement</p>
          </div>

          {/* Uploaded Images Previews Grid */}
          {images.length > 0 && (
            <div className="space-y-2">
              <label className="text-[9px] uppercase tracking-wider text-neutral-400 font-medium">Aperçu des photos importées ({images.length})</label>
              <div className="flex flex-wrap gap-3">
                {images.map((img, index) => (
                  <div key={index} className="relative w-16 h-20 bg-neutral-900 border border-neutral-800 rounded-sm overflow-hidden group">
                    <img 
                      src={img} 
                      alt={`Aperçu ${index + 1}`} 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      className="absolute top-1 right-1 p-0.5 bg-black/60 rounded-full text-red-400 hover:text-red-500 hover:scale-105 opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    {index === 0 && (
                      <span className="absolute bottom-0 left-0 right-0 bg-amber-500/90 text-neutral-950 text-[8px] font-bold uppercase tracking-widest text-center py-0.5">
                        PRINCIPALE
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Autofill Launch button */}
          <div className="flex justify-between items-center bg-neutral-900/50 p-3 border border-neutral-850 rounded-sm">
            <span className="text-[10px] text-neutral-400 font-light flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              Prendre la 1ère image locale pour l'analyse IA
            </span>
            <button
              type="button"
              onClick={handleGeminiVisionAutofill}
              disabled={isAiFilling || images.length === 0}
              className="h-8 px-4 bg-amber-500 hover:bg-amber-400 disabled:bg-neutral-800 text-neutral-950 disabled:text-neutral-500 text-[10px] font-semibold uppercase tracking-wider transition-all cursor-pointer rounded-sm flex items-center gap-1.5"
            >
              {isAiFilling ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" /> {aiStep || "Analyse..."}
                </>
              ) : (
                <>
                  <Sparkles className="w-3 h-3" /> Gemini Vision
                </>
              )}
            </button>
          </div>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmitProduct} className="flex-1 py-6 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-neutral-400 block font-medium">Nom luxueux de la pièce *</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Caban Impérial en Cachemire Camel"
                className="w-full h-10 px-3 text-xs tracking-wide bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-light rounded-sm"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] uppercase tracking-wider text-neutral-400 block font-medium">Catégorie *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-10 px-3 text-xs bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-light rounded-sm cursor-pointer"
              >
                <option value="Manteaux">Manteaux</option>
                <option value="Robes">Robes</option>
                <option value="Maille">Maille</option>
                <option value="Vestes">Vestes</option>
                <option value="Cuir">Cuir</option>
                <option value="Pantalons">Pantalons</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase tracking-wider text-neutral-400 block font-medium">Description Majestueuse de Haute Couture *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Ex: Un drap de cachemire au tomber sculptural d'une élégance absolue..."
              rows={3}
              className="w-full p-3 text-xs tracking-wide bg-neutral-900 border border-neutral-800 text-white focus:outline-none focus:ring-1 focus:ring-amber-500 font-light resize-none rounded-sm"
              required
            />
          </div>

          {/* Dynamic variant management */}
          <div className="p-4 bg-neutral-900 border border-neutral-850 rounded-sm space-y-4">
            <h4 className="text-[10px] uppercase tracking-widest font-semibold text-white flex items-center gap-1.5">
              <SlidersHorizontal className="w-4 h-4 text-amber-500" /> Gestion des Déclinaisons (Variantes)
            </h4>
            
            <div className="grid grid-cols-4 gap-2 items-end">
              <div>
                <label className="text-[9px] uppercase text-neutral-500 block mb-1">Taille</label>
                <input 
                  type="text" 
                  value={vSize} 
                  onChange={e => setVSize(e.target.value)} 
                  placeholder="M" 
                  className="w-full h-8 px-2 bg-neutral-950 border border-neutral-800 text-white text-xs rounded-sm focus:outline-none focus:border-amber-500 font-light"
                />
              </div>
              <div>
                <label className="text-[9px] uppercase text-neutral-500 block mb-1">Couleur (Hex)</label>
                <input 
                  type="text" 
                  value={vColor} 
                  onChange={e => setVColor(e.target.value)} 
                  placeholder="#1C1917" 
                  className="w-full h-8 px-2 bg-neutral-950 border border-neutral-800 text-white text-xs rounded-sm focus:outline-none focus:border-amber-500 font-light"
                />
              </div>
              <div>
                <label className="text-[9px] uppercase text-neutral-500 block mb-1">Stock</label>
                <input 
                  type="number" 
                  value={vStock} 
                  onChange={e => setVStock(e.target.value)} 
                  placeholder="15" 
                  className="w-full h-8 px-2 bg-neutral-950 border border-neutral-800 text-white text-xs rounded-sm focus:outline-none focus:border-amber-500 font-light"
                />
              </div>
              <div>
                <label className="text-[9px] uppercase text-neutral-500 block mb-1">Prix (€)</label>
                <input 
                  type="number" 
                  value={vPrice} 
                  onChange={e => setVPrice(e.target.value)} 
                  placeholder="950" 
                  className="w-full h-8 px-2 bg-neutral-950 border border-neutral-800 text-white text-xs rounded-sm focus:outline-none focus:border-amber-500 font-light"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleAddVariant}
              className="w-full h-8 bg-neutral-800 hover:bg-neutral-750 text-white border border-neutral-700 text-[10px] font-semibold uppercase tracking-wider transition-colors rounded-sm cursor-pointer"
            >
              Ajouter cette variante
            </button>

            {/* List of current variants */}
            {formVariants.length > 0 && (
              <div className="divide-y divide-neutral-850 max-h-[140px] overflow-y-auto pr-1">
                {formVariants.map((v, index) => (
                  <div key={index} className="py-2 flex items-center justify-between text-[11px] text-neutral-300">
                    <span className="font-light">
                      Taille : <strong>{v.size}</strong> • Couleur : <span className="inline-block w-2.5 h-2.5 rounded-full align-middle border border-neutral-750" style={{ backgroundColor: v.color }} /> ({v.color})
                    </span>
                    <div className="flex items-center gap-3 font-mono">
                      <span>Stock : {v.stock}</span>
                      <span className="text-amber-400 font-semibold">{v.price} €</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(index)}
                        className="text-red-450 hover:text-red-400 cursor-pointer p-1 rounded-full hover:bg-red-500/10"
                        title="Retirer la déclinaison"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </form>

        {/* Actions bottom */}
        <div className="pt-6 border-t border-neutral-900 flex gap-4">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="w-1/2 h-11 border border-neutral-800 hover:border-neutral-700 text-neutral-300 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer rounded-sm disabled:opacity-50"
          >
            Annuler
          </button>
          
          <button
            type="button"
            onClick={handleSubmitProduct}
            disabled={submitting}
            className="w-1/2 h-11 bg-white hover:bg-neutral-100 text-neutral-950 text-xs font-semibold uppercase tracking-widest transition-colors cursor-pointer rounded-sm disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Enregistrement...
              </>
            ) : initialData ? (
              "Mettre à jour"
            ) : (
              "Ajouter au Catalogue"
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

import { Product } from './types';

export const products: Product[] = [
  {
    id: 'prod_1',
    name: 'Manteau Iconique en Laine & Cachemire',
    price: 1890,
    description: 'Une silhouette intemporelle structurée en drap de laine vierge et cachemire d\'Italie, fermée par une double boutonnière croisée et ceinturée à la taille.',
    images: [
      'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop'
    ],
    sizes: ['34', '36', '38', '40', '42'],
    colors: ['#2B2A29', '#C2A182', '#EAE6DF'], // Charcoal, Camel, Off-White
    category: 'Manteaux',
    tags: ['hiver', 'chaud', 'laine', 'cachemire', 'manteau', 'froid', 'chic', 'automne']
  },
  {
    id: 'prod_2',
    name: 'Robe Flamboyante en Soie de Mûrier',
    price: 2450,
    description: 'Robe longue drapée confectionnée dans un satin de soie de mûrier d\'une fluidité exceptionnelle. Dos nu sculptural et finitions faites main.',
    images: [
      'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=600&auto=format&fit=crop'
    ],
    sizes: ['36', '38', '40'],
    colors: ['#800020', '#0F172A', '#D4AF37'], // Burgundy, Midnight Blue, Gold
    category: 'Robes',
    tags: ['soirée', 'été', 'soie', 'robe', 'fête', 'mariage', 'cocktail', 'chic', 'luxe', 'dos nu']
  },
  {
    id: 'prod_3',
    name: 'Pull Col Roulé en Cachemire Italien',
    price: 850,
    description: 'Tricoté à plat dans une maille de cachemire double fil d\'une douceur incomparable. Col roulé côtelé signature et coupe décontractée élégante.',
    images: [
      'https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=600&auto=format&fit=crop'
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    colors: ['#EAE6DF', '#786C60', '#1E1E1E'], // Ecru, Taupe, Noir
    category: 'Maille',
    tags: ['décontracté', 'hiver', 'maille', 'cachemire', 'pull', 'doux', 'froid', 'automne']
  },
  {
    id: 'prod_4',
    name: 'Veste Blazer Tailleur Croisée',
    price: 1550,
    description: 'Veste de tailleur à boutonnage croisé en crêpe de soie et laine. Épaules structurées, revers en pointe satinés et poches passepoilées.',
    images: [
      'https://images.unsplash.com/photo-1548624149-f9b1859aa7d0?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600&auto=format&fit=crop'
    ],
    sizes: ['34', '36', '38', '40', '42', '44'],
    colors: ['#0A0A0A', '#FFFFFF', '#1D4ED8'], // Noir, Blanc, Bleu Cobalt
    category: 'Vestes',
    tags: ['bureau', 'soirée', 'veste', 'blazer', 'tailleur', 'chic', 'professionnel', 'travail', 'soie', 'laine']
  },
  {
    id: 'prod_5',
    name: 'Blouson Aviateur en Agneau Plongé',
    price: 2100,
    description: 'Une pièce d\'exception en cuir d\'agneau plongé ultra-souple. Col chemise amovible en peau lainée et finitions de bords-côtes en cachemire mélangé.',
    images: [
      'https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?q=80&w=600&auto=format&fit=crop'
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    colors: ['#321E14', '#1C1917'], // Chocolat, Noir Profond
    category: 'Cuir',
    tags: ['cuir', 'blouson', 'aviateur', 'agneau', 'chaud', 'décontracté', 'chic', 'veste']
  },
  {
    id: 'prod_6',
    name: 'Pantalon Large Plissé Haute Couture',
    price: 950,
    description: 'Confectionné en gabardine de laine fluide avec des plis marqués le long de la jambe. Taille haute flatteuse et coupe extra-large moderne.',
    images: [
      'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600&auto=format&fit=crop'
    ],
    sizes: ['34', '36', '38', '40', '42'],
    colors: ['#1C1917', '#E5E7EB', '#6B7280'], // Noir, Gris Clair, Gris Anthracite
    category: 'Pantalons',
    tags: ['décontracté', 'bureau', 'pantalon', 'plissé', 'fluide', 'gabardine', 'laine', 'chic', 'travail']
  }
];

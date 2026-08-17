import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const FRENCH_FIRST_NAMES = [
  'Jean', 'Marie', 'Pierre', 'Thomas', 'Lucas', 'Chloé', 'Emily', 'Juliette', 'Alice', 'Nicolas',
  'Sophie', 'Marc', 'Antoine', 'Léa', 'Manon', 'Louis', 'Arthur', 'Paul', 'Hugo', 'Sarah',
  'Mathieu', 'Charlotte', 'Elise', 'Alexandre', 'Emma', 'Julie', 'Inès', 'Romain', 'Maxime', 'Julien',
  'Guillaume', 'Camille', 'Clara', 'Florian', 'Clément', 'Aurélie', 'Audrey', 'Sébastien', 'Cécile', 'Adèle',
  'Benjamin', 'Vincent', 'Marion', 'Laure', 'Damien', 'Anaïs', 'Thibault', 'Estelle', 'Raphaël', 'Jeanne'
];

const FRENCH_LAST_NAMES = [
  'Dupont', 'Martin', 'Bernard', 'Dubois', 'Petit', 'Michel', 'Durand', 'Moreau', 'Laurent', 'Lefebvre',
  'Girard', 'Roux', 'Vincent', 'Fournier', 'Morel', 'Gerard', 'Andre', 'Mercier', 'Dupuy', 'Blanc',
  'Garnier', 'Faure', 'Rousseau', 'Blanc', 'Guerin', 'Muller', 'Lambert', 'Aubry', 'Fontaine', 'Bonnet',
  'Francois', 'Boyer', 'Leroy', 'Dufour', 'Simon', 'Vidal', 'Barbier', 'Masson', 'Brun', 'Denis',
  'Lemaire', 'Gautier', 'Clerc', 'Robert', 'Renard', 'Colin', 'Royer', 'Perrin', 'Dumont', 'Riviere'
];

const PRODUCT_TEMPLATES = [
  {
    category: 'Manteaux',
    items: [
      { name: 'Manteau Impérial en Cachemire Camel', desc: 'Un drap de cachemire lourd au tomber sculptural d’une élégance absolue.', price: 1950, tags: 'cachemire,manteau,camel,hiver,luxe' },
      { name: 'Trench Structuré en Gabardine de Coton', desc: 'L’imperméable iconique réinterprété avec des finitions en cuir d’agneau.', price: 1450, tags: 'trench,coton,gabardine,pluie,chic' },
      { name: 'Caban Officier en Laine Vierge Marine', desc: 'Une coupe cintrée double boutonnage ornée de boutons dorés gravés.', price: 1650, tags: 'caban,laine,officier,marine,hiver' },
      { name: 'Manteau Long Drapé Ceinturé Anthracite', desc: 'Un col châle enveloppant façonné dans un mélange de alpaga et laine.', price: 1850, tags: 'manteau,laine,alpaga,ceinture,gris' },
      { name: 'Parka Haute Couture Résistante à l’Eau', desc: 'Une allure utilitaire sublime dotée d’une doublure amovible en soie.', price: 1350, tags: 'parka,technique,soie,capuche,luxe' }
    ],
    images: [
      ['https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1608231387042-66d1773070a5?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1542060748-10c28b629f6f?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1548883354-7622d03aca27?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1509319117193-57bab727e09d?q=80&w=600&auto=format&fit=crop']
    ],
    colors: ['#C2A182', '#1C1917', '#EAE6DF', '#2B2A29', '#1E3A8A'],
    sizes: ['34', '36', '38', '40', '42']
  },
  {
    category: 'Robes',
    items: [
      { name: 'Robe Flamboyante en Soie Satinée', desc: 'Robe longue au drapé asymétrique, dos nu vertigineux découpé au laser.', price: 2450, tags: 'robe,soie,satin,rouge,soiree,cocktail' },
      { name: 'Robe du Soir Plissée Or Pâle', desc: 'Un fourreau plissé soleil confectionné dans un lamé de soie étincelant.', price: 2900, tags: 'robe,or,plisse,soiree,luxe,lamé' },
      { name: 'Robe Fourreau en Crêpe de Laine Noire', desc: 'Ligne pure et intemporelle dotée d’un col bateau élégant.', price: 1800, tags: 'robe,noir,classic,laine,chic,bureau' },
      { name: 'Robe Trapèze Imprimée Botanique', desc: 'Façonnée en mousseline de soie vaporeuse aux motifs peints à la main.', price: 1950, tags: 'robe,mousseline,imprime,fleurs,printemps' },
      { name: 'Robe Bustier Sculpturale Blanche', desc: 'Un satin de soie lourd à la structure architecturale d’une pureté absolue.', price: 3200, tags: 'robe,bustier,soie,blanc,mariage,prestige' }
    ],
    images: [
      ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1518049360754-cf7082187747?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1539109136881-3be0616acf4b?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?q=80&w=600&auto=format&fit=crop']
    ],
    colors: ['#800020', '#D4AF37', '#0F172A', '#EAE6DF', '#1C1917'],
    sizes: ['36', '38', '40', '42']
  },
  {
    category: 'Maille',
    items: [
      { name: 'Pull Col Roulé en Cachemire Double Fil', desc: 'Douceur divine d’un cachemire d’exception filé en Italie.', price: 850, tags: 'pull,colroule,cachemire,maille,chaud' },
      { name: 'Cardigan Côtelé en Mohair & Soie', desc: 'Une maille vaporeuse et légère fermée par des boutons en nacre.', price: 750, tags: 'cardigan,mohair,soie,maille,boutons' },
      { name: 'Pull Col V Échancré en Alpaga Royal', desc: 'Un volume oversize décontracté et des manches sculpturales.', price: 920, tags: 'pull,colv,alpaga,oversize,maille' },
      { name: 'Gilet Torsadé en Laine Mérinos Épaisse', desc: 'Inspiré des tricots d’antan, revisité avec une coupe moderne cintrée.', price: 820, tags: 'gilet,laine,merinos,torsades,hiver' },
      { name: 'Col Montant en Cachemire & Soie Écru', desc: 'Une pièce de superposition ultra-fine d’un confort de seconde peau.', price: 680, tags: 'colmontant,cachemire,soie,finesse,ecru' }
    ],
    images: [
      ['https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1434389677669-e08b4cac3105?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=600&auto=format&fit=crop']
    ],
    colors: ['#EAE6DF', '#786C60', '#1E1E1E', '#3F6212', '#701A75'],
    sizes: ['XS', 'S', 'M', 'L', 'XL']
  },
  {
    category: 'Vestes',
    items: [
      { name: 'Veste Blazer Croisée en Laine Froide', desc: 'Une carrure structurée, des boutons en corne et des finitions tailleur.', price: 1550, tags: 'blazer,veste,laine,croise,bureau,chic' },
      { name: 'Smoking Smoking Revers Satin de Soie', desc: 'La veste du soir par excellence d’une rigueur et élégance absolues.', price: 1850, tags: 'smoking,veste,soie,soir,chic,noir' },
      { name: 'Veste Courte Bouclée Style Héritage', desc: 'Tweed de laine bicolore rehaussé de boutons bijoux étincelants.', price: 1380, tags: 'tweed,veste,heritage,boucle,laine' },
      { name: 'Blazer Léger Déstructuré en Lin & Soie', desc: 'Idéal pour la mi-saison avec un tombé fluide et désinvolte.', price: 1150, tags: 'blazer,lin,soie,leger,ete,beige' },
      { name: 'Veste Militaire Ceinturée Gabardine', desc: 'Une silhouette saharienne revisitée dans un sergé de laine précieux.', price: 1480, tags: 'saharienne,veste,laine,ceinture,bureau' }
    ],
    images: [
      ['https://images.unsplash.com/photo-1548624149-f9b1859aa7d0?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1544022613-e87ca75a784a?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1548624149-f9b1859aa7d0?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1594938298603-c8148c4dae35?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=600&auto=format&fit=crop']
    ],
    colors: ['#0A0A0A', '#FFFFFF', '#1D4ED8', '#6B7280', '#D97706'],
    sizes: ['34', '36', '38', '40', '42']
  },
  {
    category: 'Cuir',
    items: [
      { name: 'Blouson Aviateur en Agneau Plongé', desc: 'Cuir souple d’agneau doublé de shearling amovible de première qualité.', price: 2100, tags: 'cuir,aviateur,agneau,chaud,veste' },
      { name: 'Manteau Ceinturé en Cuir Velours Chocolat', desc: 'Un daim somptueux à l’allure bohème chic des années 70.', price: 2600, tags: 'manteau,daim,cuir,ceinture,marron' },
      { name: 'Veste Perfecto Vintage Noir Intense', desc: 'Coupe perfecto intemporelle agrémentée de fermetures argentées brossées.', price: 1950, tags: 'perfecto,cuir,noir,rock,vintage' },
      { name: 'Pantalon Cigarette en Cuir Souple Stretch', desc: 'Une coupe près du corps d’un confort de stretch incomparable.', price: 1450, tags: 'pantalon,cuir,stretch,noir,prestige' },
      { name: 'Jupe Plissée en Agneau Nappa', desc: 'Plis délicats et soyeux façonnés dans une peau fine d’une légèreté divine.', price: 1350, tags: 'jupe,cuir,plisse,agneau,nappa' }
    ],
    images: [
      ['https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1551028530-37b90b44640f?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1548883354-7622d03aca27?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1551028530-37b90b44640f?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1548883354-7622d03aca27?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?q=80&w=600&auto=format&fit=crop']
    ],
    colors: ['#321E14', '#1C1917', '#451A03', '#1F2937', '#7F1D1D'],
    sizes: ['S', 'M', 'L', 'XL']
  },
  {
    category: 'Pantalons',
    items: [
      { name: 'Pantalon Large Plissé Gabardine Laine', desc: 'Une fluidité spectaculaire, plis marqués et taille haute d’une rigueur couture.', price: 950, tags: 'pantalon,plisse,laine,gabardine,bureau,chic' },
      { name: 'Pantalon Cigarette en Crêpe de Soie', desc: 'Ligne élancée et pure, parfait pour être associé à un blazer d’exception.', price: 890, tags: 'pantalon,cigarette,soie,chic,noir' },
      { name: 'Pantalon Droit en Flanelle de Laine', desc: 'Un confort douillet d’une flanelle douce, parfait pour l’hiver.', price: 820, tags: 'pantalon,flanelle,laine,gris,bureau' },
      { name: 'Short Structuré en Tweed de Coton', desc: 'Une coupe taille haute flatteuse aux bords effrangés de haute couture.', price: 780, tags: 'short,tweed,coton,hiver,luxe' },
      { name: 'Jeans Jambes Larges en Coton Organique', desc: 'Un denim lourd japonais indigo brut aux surpiqûres dorées.', price: 650, tags: 'jeans,denim,indigo,large,coton' }
    ],
    images: [
      ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?q=80&w=600&auto=format&fit=crop'],
      ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?q=80&w=600&auto=format&fit=crop', 'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?q=80&w=600&auto=format&fit=crop']
    ],
    colors: ['#1C1917', '#E5E7EB', '#6B7280', '#0F172A', '#1E3A8A'],
    sizes: ['34', '36', '38', '40', '42']
  }
];

async function main() {
  console.log('Clearing database...');
  await prisma.order.deleteMany({});
  await prisma.productVariant.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  console.log('Seeding Users...');
  const users: any[] = [];
  
  // Create User/Admin for current user
  const mainUser = await prisma.user.create({
    data: {
      email: 'oumarouabdoulmagid3@gmail.com',
      name: 'Oumarou Abdoul Magid',
      role: 'Admin'
    }
  });
  users.push(mainUser);

  // Create another admin
  const secondAdmin = await prisma.user.create({
    data: {
      email: 'admin@maisonluxe.com',
      name: 'Directeur Maison Luxe',
      role: 'Admin'
    }
  });
  users.push(secondAdmin);

  // Generate 48 clients
  for (let i = 0; i < 48; i++) {
    const fn = FRENCH_FIRST_NAMES[i % FRENCH_FIRST_NAMES.length];
    const ln = FRENCH_LAST_NAMES[Math.floor(Math.random() * FRENCH_LAST_NAMES.length)];
    const fullName = `${fn} ${ln}`;
    const email = `${fn.toLowerCase()}.${ln.toLowerCase()}.${Math.floor(Math.random() * 900 + 100)}@gmail.com`;
    const user = await prisma.user.create({
      data: {
        email,
        name: fullName,
        role: 'Client',
        createdAt: new Date(Date.now() - Math.floor(Math.random() * 60 * 24 * 60 * 60 * 1000)) // created up to 60 days ago
      }
    });
    users.push(user);
  }

  console.log('Seeding 30 Products and Variants...');
  const createdVariants: any[] = [];

  for (const group of PRODUCT_TEMPLATES) {
    const category = group.category;
    for (let i = 0; i < group.items.length; i++) {
      const item = group.items[i];
      const imgs = group.images[i];
      
      const product = await prisma.product.create({
        data: {
          name: item.name,
          description: item.desc,
          category,
          image1: imgs[0],
          image2: imgs[1],
          tags: item.tags,
          createdAt: new Date(Date.now() - Math.floor(Math.random() * 45 * 24 * 60 * 60 * 1000))
        }
      });

      // Create variants for combinations of 2 colors and 3 sizes
      const selectedColors = group.colors.slice(0, 2);
      const selectedSizes = group.sizes.slice(0, 3);

      for (const color of selectedColors) {
        for (const size of selectedSizes) {
          // Vary price slightly per variant (+- random up to 10%)
          const variantPriceModifier = Math.floor((Math.random() * 20 - 10) * (item.price / 100));
          const variantPrice = Math.round(item.price + variantPriceModifier);
          const stock = Math.floor(Math.random() * 45 + 5); // stock between 5 and 50

          const variant = await prisma.productVariant.create({
            data: {
              productId: product.id,
              size,
              color,
              stock,
              price: variantPrice
            }
          });
          createdVariants.push(variant);
        }
      }
    }
  }

  console.log('Seeding 150 Orders...');
  // Ensure we have some clients
  const clients = users.filter(u => u.role === 'Client');
  
  for (let i = 0; i < 150; i++) {
    // Choose a random client
    const client = clients[Math.floor(Math.random() * clients.length)];
    // Choose a random variant
    const variant = createdVariants[Math.floor(Math.random() * createdVariants.length)];
    const qty = Math.random() < 0.85 ? 1 : Math.random() < 0.95 ? 2 : 3;
    const totalPrice = variant.price * qty;
    
    // Distribute orders over the last 30 days
    const orderDate = new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000));
    // 80% Expédiée, 20% En préparation
    const status = Math.random() < 0.80 ? 'Expédiée' : 'En préparation';

    await prisma.order.create({
      data: {
        userId: client.id,
        variantId: variant.id,
        quantity: qty,
        totalPrice,
        status,
        createdAt: orderDate
      }
    });
  }

  console.log('Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

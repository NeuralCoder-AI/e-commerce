import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type, FunctionDeclaration } from '@google/genai';
import prisma from './src/lib/prisma';

dotenv.config();

const app = express();
const PORT = 3000;

// Body parser with comfortable limit for base64 images
app.use(express.json({ limit: '15mb' }));

// Helper to clean JSON fence blocks if any
function cleanJsonResponse(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith('```')) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  return cleaned.trim();
}

// 1. Healthcheck
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 2. Auth Sync Endpoint
app.post('/api/auth/sync', async (req, res) => {
  try {
    const { email, name } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    let user = await prisma.user.findUnique({
      where: { email }
    });

    if (!user) {
      const isAdmin = email === 'oumarouabdoulmagid3@gmail.com' || email === 'admin@maisonluxe.com';
      user = await prisma.user.create({
        data: {
          email,
          name: name || email.split('@')[0],
          role: isAdmin ? 'Admin' : 'Client'
        }
      });
    }

    res.json(user);
  } catch (err: any) {
    console.error('Auth sync error:', err);
    res.status(500).json({ error: err.message || 'Failed to sync user' });
  }
});

// 3. Products Endpoints (Storefront + Admin CRUD)
app.get('/api/products', async (req, res) => {
  try {
    const dbProducts = await prisma.product.findMany({
      include: { variants: true },
      orderBy: { createdAt: 'desc' }
    });

    const products = dbProducts.map(p => {
      const sizes = Array.from(new Set(p.variants.map(v => v.size)));
      const colors = Array.from(new Set(p.variants.map(v => v.color)));
      // Base display price can be the minimum price of variants, or 0
      const price = p.variants.length > 0 ? Math.min(...p.variants.map(v => v.price)) : 0;
      
      return {
        id: p.id,
        name: p.name,
        price,
        description: p.description,
        images: [p.image1, p.image2],
        sizes,
        colors,
        category: p.category,
        tags: p.tags ? p.tags.split(',') : [],
        variants: p.variants
      };
    });

    res.json(products);
  } catch (err: any) {
    console.error('Error fetching products:', err);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, description, category, image1, image2, tags, variants } = req.body;
    if (!name || !category) {
      return res.status(400).json({ error: 'Name and category are required' });
    }

    const product = await prisma.product.create({
      data: {
        name,
        description: description || '',
        category,
        image1: image1 || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop',
        image2: image2 || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600&auto=format&fit=crop',
        tags: Array.isArray(tags) ? tags.join(',') : (tags || ''),
        variants: {
          create: (variants || []).map((v: any) => ({
            size: v.size,
            color: v.color,
            stock: parseInt(v.stock) || 0,
            price: parseInt(v.price) || 0
          }))
        }
      },
      include: { variants: true }
    });

    res.json(product);
  } catch (err: any) {
    console.error('Error creating product:', err);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, category, image1, image2, tags, variants } = req.body;

    await prisma.$transaction([
      prisma.productVariant.deleteMany({ where: { productId: id } }),
      prisma.product.update({
        where: { id },
        data: {
          name,
          description: description || '',
          category,
          image1: image1 || 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=600&auto=format&fit=crop',
          image2: image2 || 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=600&auto=format&fit=crop',
          tags: Array.isArray(tags) ? tags.join(',') : (tags || '')
        }
      }),
      prisma.productVariant.createMany({
        data: (variants || []).map((v: any) => ({
          productId: id,
          size: v.size,
          color: v.color,
          stock: parseInt(v.stock) || 0,
          price: parseInt(v.price) || 0
        }))
      })
    ]);

    const updated = await prisma.product.findUnique({
      where: { id },
      include: { variants: true }
    });

    res.json(updated);
  } catch (err: any) {
    console.error('Error updating product:', err);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await prisma.product.delete({
      where: { id: req.params.id }
    });
    res.json({ success: true });
  } catch (err: any) {
    console.error('Error deleting product:', err);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// 4. Client Orders (My Orders)
app.get('/api/my-orders', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const dbOrders = await prisma.order.findMany({
      where: { user: { email: String(email) } },
      include: {
        variant: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json(dbOrders);
  } catch (err: any) {
    console.error('Error fetching client orders:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// 5. Admin CRM & Clients
app.get('/api/admin/clients', async (req, res) => {
  try {
    const clients = await prisma.user.findMany({
      where: { role: 'Client' },
      include: { orders: true },
      orderBy: { createdAt: 'desc' }
    });

    const formatted = clients.map(c => {
      const ltv = c.orders.reduce((sum, o) => sum + o.totalPrice, 0);
      return {
        id: c.id,
        name: c.name,
        email: c.email,
        createdAt: c.createdAt,
        ordersCount: c.orders.length,
        ltv
      };
    });

    res.json(formatted);
  } catch (err: any) {
    console.error('CRM clients fetching error:', err);
    res.status(500).json({ error: 'Failed to fetch clients' });
  }
});

app.get('/api/admin/clients/:id/orders', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.params.id },
      include: {
        variant: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (err: any) {
    console.error('Client orders details fetching error:', err);
    res.status(500).json({ error: 'Failed to fetch client orders' });
  }
});

app.get('/api/admin/orders', async (req, res) => {
  try {
    const orders = await prisma.order.findMany({
      include: {
        user: true,
        variant: {
          include: { product: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(orders);
  } catch (err: any) {
    console.error('All orders fetching error:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// 6. Gemini Vision - Product Image Analysis (Upgraded to gemini-3.5-flash)
app.post('/api/gemini/analyze-image', async (req, res) => {
  try {
    const { base64Image } = req.body;
    if (!base64Image) {
      return res.status(400).json({ error: 'base64Image is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not defined. Please configure it in your Secrets panel.' });
    }

    const ai = new GoogleGenAI({ apiKey });

    let mimeType = 'image/jpeg';
    let data = base64Image;

    const matches = base64Image.match(/^data:([a-zA-Z0-9]+\/[a-zA-Z0-9-.+]+);base64,(.*)$/);
    if (matches && matches.length === 3) {
      mimeType = matches[1];
      data = matches[2];
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        {
          inlineData: {
            data,
            mimeType
          }
        },
        "Analyse cette image de vêtement. Retourne UNIQUEMENT un objet JSON strict (sans markdown) avec 3 clés : 'title' (un nom très luxueux), 'description' (une description majestueuse pour une boutique haute couture), et 'category' (doit être l'un de : 'Manteaux', 'Robes', 'Maille', 'Vestes', 'Cuir', 'Pantalons')."
      ],
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response text from Gemini API");
    }

    const cleaned = cleanJsonResponse(responseText);
    const parsed = JSON.parse(cleaned);
    return res.json(parsed);
  } catch (err: any) {
    console.error('Gemini Image Analysis Error:', err);
    return res.status(500).json({ error: err.message || 'Failed to analyze product image' });
  }
});

// 7. Gemini Admin Agentic Command (Standard Parsing fallback)
app.post('/api/gemini/parse-command', async (req, res) => {
  try {
    const { command } = req.body;
    if (!command) {
      return res.status(400).json({ error: 'command is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not defined.' });
    }

    const ai = new GoogleGenAI({ apiKey });

    const prompt = `Tu es un assistant d'administration de boutique de luxe. L'utilisateur veut modifier les prix ou interagir avec l'inventaire. Extrais l'intention de la phrase suivante : '${command}'.
Retourne UNIQUEMENT un objet JSON strict avec les clés suivantes :
- 'action': 'discount' (pour réduction de prix), 'increase' (pour augmentation de prix), ou 'unknown'
- 'target': le nom de la catégorie ciblée traduit exactement en français parmi : 'Manteaux', 'Robes', 'Maille', 'Vestes', 'Cuir', 'Pantalons', ou 'Tous' (si cela s'applique à tout le catalogue).
- 'value': le pourcentage de réduction ou d'augmentation (valeur absolue positive en nombre entier, ex: 20 pour 20%).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const responseText = response.text;
    if (!responseText) {
      throw new Error("No response text from Gemini API");
    }

    const cleaned = cleanJsonResponse(responseText);
    const parsed = JSON.parse(cleaned);
    return res.json(parsed);
  } catch (err: any) {
    console.error('Gemini Command Parsing Error:', err);
    return res.status(500).json({ error: err.message || 'Failed to parse admin command' });
  }
});

// 8. Weekly Insights (AI Dashboard Insights)
app.get('/api/admin/insights', async (req, res) => {
  try {
    const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const orders = await prisma.order.findMany({
      where: { createdAt: { gte: oneWeekAgo } },
      include: { variant: { include: { product: true } } }
    });

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
    const orderCount = orders.length;
    const categoryBreakdown: Record<string, number> = {};
    for (const o of orders) {
      const cat = o.variant?.product?.category || 'Inconnu';
      categoryBreakdown[cat] = (categoryBreakdown[cat] || 0) + o.totalPrice;
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not defined.' });
    }

    const ai = new GoogleGenAI({ apiKey });
    const prompt = `Voici le résumé des ventes hebdomadaires de Maison Luxe, une boutique e-commerce de vêtements haut de gamme :
- Chiffre d'affaires total : ${totalRevenue} €
- Nombre total de commandes : ${orderCount}
- Répartition par catégorie : ${JSON.stringify(categoryBreakdown)}

Génère 3 suggestions stratégiques de luxe ultra-concises (maximum 2 phrases chacune) pour optimiser les ventes, le stock ou l'engagement client cette semaine. Réponds au format JSON strict avec la clé 'insights' contenant un tableau de 3 chaînes de caractères. Pas de markdown.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      }
    });

    const cleaned = cleanJsonResponse(response.text || '{"insights": []}');
    const parsed = JSON.parse(cleaned);
    res.json(parsed);
  } catch (err: any) {
    console.error('Insights Error:', err);
    res.json({ insights: [
      "Optimisez vos stocks de manteaux pour faire face à la demande de mi-saison.",
      "Mettez en avant vos robes en soie lors de vos prochaines campagnes privées.",
      "Envisagez une offre exclusive d'accessoires de luxe pour augmenter le panier moyen."
    ] });
  }
});

// 9. Agent AI Autonomous Endpoint with Function Calling
const getSalesAnalyticsDeclaration: FunctionDeclaration = {
  name: "get_sales_analytics",
  description: "Get sales statistics (total revenue, order count, sales by category) over the last 30 days.",
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

const getInventoryStatusDeclaration: FunctionDeclaration = {
  name: "get_inventory_status",
  description: "Get general stock status and list variants low in stock (stock < 10).",
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

const searchInventoryDeclaration: FunctionDeclaration = {
  name: "search_inventory",
  description: "Search the inventory of products and their variants by a keyword (e.g. 'robe', 'pull', 'manteau', 'rouge', 'm'). Gives variantId, sizes, colors and stock.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "The search query keyword.",
      }
    },
    required: ["query"],
  }
};

const searchOrdersDeclaration: FunctionDeclaration = {
  name: "search_orders",
  description: "Search orders by customer name, customer email, or product name to find order IDs.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "The customer name, email or product name to search.",
      }
    },
    required: ["query"]
  }
};

const updateVariantStockDeclaration: FunctionDeclaration = {
  name: "update_variant_stock",
  description: "Update the stock count of a specific product variant.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      variantId: {
        type: Type.STRING,
        description: "The unique ID of the product variant.",
      },
      newStock: {
        type: Type.INTEGER,
        description: "The new stock count to set (e.g., 50).",
      }
    },
    required: ["variantId", "newStock"],
  },
};

const deleteOrderDeclaration: FunctionDeclaration = {
  name: "delete_order",
  description: "Delete/cancel an order from the database by its ID.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      orderId: {
        type: Type.STRING,
        description: "The unique ID of the order to delete.",
      }
    },
    required: ["orderId"],
  },
};

// Internal Local Action Executors
async function get_sales_analytics() {
  const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const orders = await prisma.order.findMany({
    where: { createdAt: { gte: last30Days } },
    include: { variant: { include: { product: true } } }
  });

  const totalRevenue = orders.reduce((sum, o) => sum + o.totalPrice, 0);
  const totalOrders = orders.length;

  const categoryRevenue: Record<string, number> = {};
  for (const order of orders) {
    const cat = order.variant?.product?.category || "Inconnu";
    categoryRevenue[cat] = (categoryRevenue[cat] || 0) + order.totalPrice;
  }

  return {
    timeframe: "30 derniers jours",
    totalRevenue,
    totalOrders,
    categoryRevenue,
  };
}

async function get_inventory_status() {
  const lowStockVariants = await prisma.productVariant.findMany({
    where: { stock: { lt: 10 } },
    include: { product: true }
  });

  const formattedLowStock = lowStockVariants.map(v => ({
    variantId: v.id,
    productName: v.product?.name,
    category: v.product?.category,
    size: v.size,
    color: v.color,
    stock: v.stock,
    price: v.price
  }));

  const totalVariants = await prisma.productVariant.count();
  const totalStock = await prisma.productVariant.aggregate({ _sum: { stock: true } });

  return {
    totalVariants,
    totalStockSum: totalStock._sum.stock || 0,
    lowStockCount: lowStockVariants.length,
    lowStockItems: formattedLowStock
  };
}

async function search_inventory(query: string) {
  const q = query.toLowerCase();
  const products = await prisma.product.findMany({
    where: {
      OR: [
        { name: { contains: q } },
        { description: { contains: q } },
        { category: { contains: q } }
      ]
    },
    include: { variants: true }
  });

  const matches: any[] = [];
  for (const p of products) {
    for (const v of p.variants) {
      if (v.size.toLowerCase().includes(q) || v.color.toLowerCase().includes(q) || p.name.toLowerCase().includes(q)) {
        matches.push({
          variantId: v.id,
          productName: p.name,
          category: p.category,
          size: v.size,
          color: v.color,
          stock: v.stock,
          price: v.price
        });
      }
    }
  }

  return { query, matches: matches.slice(0, 15) };
}

async function search_orders(query: string) {
  const q = query.toLowerCase();
  const orders = await prisma.order.findMany({
    where: {
      OR: [
        { user: { name: { contains: q } } },
        { user: { email: { contains: q } } },
        { id: { contains: q } }
      ]
    },
    include: {
      user: true,
      variant: { include: { product: true } }
    },
    orderBy: { createdAt: 'desc' }
  });

  const matches = orders.map(o => ({
    orderId: o.id,
    customerName: o.user.name,
    customerEmail: o.user.email,
    productName: o.variant?.product?.name,
    size: o.variant?.size,
    color: o.variant?.color,
    quantity: o.quantity,
    totalPrice: o.totalPrice,
    status: o.status,
    createdAt: o.createdAt
  }));

  return { query, matches: matches.slice(0, 15) };
}

async function update_variant_stock(variantId: string, newStock: number) {
  const updated = await prisma.productVariant.update({
    where: { id: variantId },
    data: { stock: newStock },
    include: { product: true }
  });

  return {
    success: true,
    message: `Stock mis à jour pour ${updated.product.name} (Taille ${updated.size}, Couleur ${updated.color}) : ${updated.stock} unités.`,
    variant: {
      id: updated.id,
      productName: updated.product.name,
      size: updated.size,
      color: updated.color,
      stock: updated.stock
    }
  };
}

async function delete_order(orderId: string) {
  const deleted = await prisma.order.delete({
    where: { id: orderId },
    include: { user: true }
  });

  return {
    success: true,
    message: `Commande ${orderId} de ${deleted.user.name} d'un montant de ${deleted.totalPrice} EUR supprimée avec succès.`
  };
}

app.post('/api/gemini/agent-chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'message is required' });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not defined. Please configure it in your Secrets panel.' });
    }

    const ai = new GoogleGenAI({ apiKey });

    const systemInstruction = `Tu es un Agent IA d'administration autonome et hautement compétent pour la boutique de haute couture Maison Luxe.
Tu as un accès complet et sécurisé à la base de données via des outils spécifiques (Function Calling).
Ne simule jamais d'action et ne fais jamais de fausses promesses. Si tu dois effectuer une action (consulter les ventes, voir les stocks, modifier un stock ou supprimer une commande), utilise TOUJOURS l'outil approprié.

Tu disposes des outils suivants :
1. 'get_sales_analytics' : Données analytiques des 30 derniers jours (CA, nombre de commandes, répartition par catégorie).
2. 'get_inventory_status' : Liste des variantes en rupture ou stock bas (< 10) et statistiques globales du stock.
3. 'search_inventory' : Permet de rechercher des produits et leurs variantes par mot-clé (ex: couleur, nom, taille, catégorie) pour obtenir leur variantId.
4. 'search_orders' : Permet de rechercher des commandes par nom de client, email ou produit pour obtenir leur orderId.
5. 'update_variant_stock' : Permet de modifier le stock d'un produit (requiert variantId et newStock).
6. 'delete_order' : Permet de supprimer une commande (requiert orderId).

Si l'utilisateur te demande de modifier le stock d'un produit ou de supprimer une commande, mais que tu n'as pas l'ID exact :
- Étape 1 : Utilise 'search_inventory' ou 'search_orders' pour trouver l'ID correspondant.
- Étape 2 : Une fois l'ID obtenu, appelle l'outil de modification ('update_variant_stock' ou 'delete_order').
- Étape 3 : Confirme l'action à l'utilisateur de manière polie, luxueuse et majestueuse.`;

    const tools = [
      {
        functionDeclarations: [
          getSalesAnalyticsDeclaration,
          getInventoryStatusDeclaration,
          searchInventoryDeclaration,
          searchOrdersDeclaration,
          updateVariantStockDeclaration,
          deleteOrderDeclaration
        ]
      }
    ];

    // Build chat conversation payload matching modern SDK format
    const chatHistory = (history || []).map((m: any) => ({
      role: m.role,
      parts: [{ text: m.parts?.[0]?.text || m.content || '' }]
    }));

    let currentContents = [
      ...chatHistory,
      { role: 'user', parts: [{ text: message }] }
    ];

    let response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: currentContents,
      config: {
        systemInstruction,
        tools,
        toolConfig: { includeServerSideToolInvocations: true }
      }
    });

    let loopCount = 0;
    // Loop to resolve function calls iteratively if Gemini wants to call them
    while (response.functionCalls && response.functionCalls.length > 0 && loopCount < 5) {
      loopCount++;
      const functionCalls = response.functionCalls;
      const functionResponses = [];

      // Append model's output which requested the tool execution
      const modelContent = response.candidates?.[0]?.content;
      if (modelContent) {
        currentContents.push(modelContent);
      }

      for (const call of functionCalls) {
        const { name, args, id } = call;
        let result: any;
        try {
          if (name === 'get_sales_analytics') {
            result = await get_sales_analytics();
          } else if (name === 'get_inventory_status') {
            result = await get_inventory_status();
          } else if (name === 'search_inventory') {
            result = await search_inventory(args.query as string);
          } else if (name === 'search_orders') {
            result = await search_orders(args.query as string);
          } else if (name === 'update_variant_stock') {
            result = await update_variant_stock(args.variantId as string, Number(args.newStock));
          } else if (name === 'delete_order') {
            result = await delete_order(args.orderId as string);
          } else {
            result = { error: 'Function not found' };
          }
        } catch (err: any) {
          console.error(`Error executing function ${name}:`, err);
          result = { error: err.message || 'Execution error' };
        }

        functionResponses.push({
          response: { name, response: result },
          id
        });
      }

      // Feed function response back into Gemini for synthesis
      response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: [
          ...currentContents,
          {
            role: 'tool',
            parts: functionResponses.map(fr => ({
              functionResponse: fr.response
            }))
          }
        ],
        config: {
          systemInstruction,
          tools,
          toolConfig: { includeServerSideToolInvocations: true }
        }
      });
    }

    res.json({
      text: response.text || "Une action a été effectuée avec succès.",
      history: [
        ...history || [],
        { role: 'user', parts: [{ text: message }] },
        { role: 'model', parts: [{ text: response.text || "Une action a été effectuée avec succès." }] }
      ]
    });
  } catch (err: any) {
    console.error('Agent chat error:', err);
    res.status(500).json({ error: err.message || 'Error occurred in AI agent processing' });
  }
});

// 10. Vite Dev Middleware / Static file production server
async function startViteAndExpress() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startViteAndExpress();

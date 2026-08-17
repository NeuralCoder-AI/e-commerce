/**
 * Simulated Next.js Server Actions for Vite React SPA.
 * Proxies API requests to our secure Node/Express backend endpoints.
 */

export interface AnalyzeResult {
  title: string;
  description: string;
  category: string;
}

export interface ParseCommandResult {
  action: 'discount' | 'increase' | 'unknown';
  target: 'Manteaux' | 'Robes' | 'Maille' | 'Vestes' | 'Cuir' | 'Pantalons' | 'Tous';
  value: number;
}

/**
 * Sends a base64 encoded image to the backend to get a luxurious title, description, and category.
 */
export async function analyzeProductImage(base64Image: string): Promise<AnalyzeResult> {
  const response = await fetch('/api/gemini/analyze-image', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ base64Image }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to analyze product image via Gemini.');
  }

  return response.json();
}

/**
 * Sends a natural language command to backend Gemini to parse inventory actions.
 */
export async function parseAdminCommand(command: string): Promise<ParseCommandResult> {
  const response = await fetch('/api/gemini/parse-command', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ command }),
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(errData.error || 'Failed to parse command via Gemini.');
  }

  return response.json();
}

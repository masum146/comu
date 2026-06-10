/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-initialize Gemini client
let geminiClient: GoogleGenAI | null = null;

function getGemini() {
  if (!geminiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      throw new Error('GEMINI_API_KEY is not defined in the environment secrets.');
    }
    geminiClient = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return geminiClient;
}

// REST API proxy for AI Quick Notes with Gemini
app.post('/api/gemini/notes', async (req, res) => {
  try {
    const { logs, businessName } = req.body;

    if (!logs || !Array.isArray(logs)) {
      res.status(400).json({ error: 'logs array is required' });
      return;
    }

    const ai = getGemini();

    const formattedLogs = logs
      .map(
        (log: any) =>
          `[${log.created_at || 'date'}] [${log.module || 'General'}] ${log.action}: ${log.details}`
      )
      .join('\n');

    const prompt = `You are a professional business strategic analyst and system assistant for a business named "${
      businessName || 'our Enterprise'
    }".
We have a list of recent operations and actions from our system Audit Trail logs.
Based on these logs, please generate 2 to 4 highly-relevant and logical "Suggested Action Items" or "Follow-Up business notes".

Audit Trail Logs:
${formattedLogs || 'No recent logs registered yet.'}

Provide a JSON object containing:
1. "summary": A brief 1-sentence supportive and analytical system summary of current status, e.g., "Operations are stable after reset, but low stock requires quick replenishment orders." Keep it short.
2. "actions": An array of suggested action objects. Each has:
   - "id": a unique string (e.g. "note_1", "note_2")
   - "title": short, crisp title for the recommendation (e.g., "Supplier Re-engagement" or "Audit Outstanding Pending Balances")
   - "description": 1 or 2 concrete sentences explaining what the user should do next and why based on the history.
   - "urgency": "high" | "medium" | "low"
   - "module": the system module name (e.g. "Inventory", "Sales", "Customers", "Expenses", "Suppliers", or "Settings")`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: {
              type: Type.STRING,
              description: 'A 1-sentence executive analytical summary of the logs.',
            },
            actions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  urgency: {
                    type: Type.STRING,
                    description: 'The urgency level: high, medium, or low',
                  },
                  module: { type: Type.STRING },
                },
                required: ['id', 'title', 'description', 'urgency', 'module'],
              },
            },
          },
          required: ['summary', 'actions'],
        },
      },
    });

    const resultText = response.text;
    if (!resultText) {
      throw new Error('Received empty response text from Gemini API');
    }

    const parsedResult = JSON.parse(resultText);
    res.json(parsedResult);
  } catch (error: any) {
    console.error('Gemini notes endpoint failure:', error);
    res.status(500).json({
      error: error.message || 'Failed to generate recommendations with Gemini API',
    });
  }
});

async function startServer() {
  // Serve frontend assets and SPA Fallback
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
    console.log(`Full-stack server booting securely on port ${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Critical server startup failure:', error);
});

import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import { GoogleGenAI } from '@google/genai';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured. Please add it in Settings > Secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getHttpStatusFromError(error: unknown): number {
  if (typeof error === 'object' && error !== null && 'status' in error) {
    const status = Number((error as { status?: unknown }).status);
    if (status >= 400 && status <= 599) return status;
  }
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes('GEMINI_API_KEY is not configured')) return 503;
  if (msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')) return 429;
  if (msg.includes('403') || msg.includes('PERMISSION_DENIED')) return 403;
  if (msg.includes('API_KEY_INVALID')) return 400;
  return 500;
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  // ----------------------------------------------------------------
  // 1. Weekly AI Wellness Brief (Structured JSON)
  // ----------------------------------------------------------------
  app.post('/api/ai/weekly-brief', async (req: Request, res: Response) => {
    try {
      const summary = req.body?.summary;
      if (!summary || typeof summary !== 'object') {
        res.status(400).json({ error: 'Wellness summary data is required.' });
        return;
      }

      const ai = getGeminiClient();
      const serialized = JSON.stringify(summary).slice(0, 6000);

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are Daywell Coach, a calm, grounded wellness analyst. Review the user\'s real wellness tracking summary and provide encouraging, practical, evidence-informed observations. Never diagnose medical conditions or prescribe treatments. Keep copy concise, specific, and human—reference actual numbers from the data. Do not invent metrics that are missing.',
        input: `Analyze this personal wellness summary and create a brief weekly coaching report:\n${serialized}`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              headline: {
                type: 'string',
                description: 'One concise sentence summarizing the user\'s recent momentum.',
              },
              strengths: {
                type: 'array',
                items: { type: 'string' },
                description: '2 to 3 concrete positive patterns grounded in the numbers.',
              },
              focusAreas: {
                type: 'array',
                items: { type: 'string' },
                description: '2 specific, realistic areas to improve next week.',
              },
              tomorrowPlan: {
                type: 'array',
                items: { type: 'string' },
                description: '3 short, actionable steps for tomorrow.',
              },
            },
            required: ['headline', 'strengths', 'focusAreas', 'tomorrowPlan'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'No coaching brief was returned by the model.' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      console.error('AI weekly-brief error:', error);
      const status = getHttpStatusFromError(error);
      res.status(status).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to generate weekly brief right now.',
      });
    }
  });

  // ----------------------------------------------------------------
  // 2. Smart Meal Macro Estimator (Structured JSON)
  // ----------------------------------------------------------------
  app.post('/api/ai/estimate-meal', async (req: Request, res: Response) => {
    try {
      const description = sanitizeText(req.body?.description, 300);
      if (!description) {
        res.status(400).json({ error: 'Please enter a meal description.' });
        return;
      }

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a careful nutrition estimator. Given a plain-English meal description, estimate typical calories, protein (g), carbohydrates (g), and fat (g) for a standard single serving unless the user specifies quantities. Return clean whole numbers and a short assumption note.',
        input: `Estimate nutrition for this meal: "${description}"`,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              name: {
                type: 'string',
                description: 'Clean concise meal title (max 80 chars).',
              },
              mealType: {
                type: 'string',
                enum: ['breakfast', 'lunch', 'dinner', 'snack'],
                description: 'Best matching meal category.',
              },
              calories: { type: 'integer', description: 'Estimated kcal.' },
              proteinG: { type: 'integer', description: 'Estimated protein in grams.' },
              carbsG: { type: 'integer', description: 'Estimated carbohydrates in grams.' },
              fatG: { type: 'integer', description: 'Estimated fat in grams.' },
              note: {
                type: 'string',
                description: 'Brief portion assumption (e.g., "Assumes 1 medium avocado").',
              },
            },
            required: ['name', 'mealType', 'calories', 'proteinG', 'carbsG', 'fatG', 'note'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'No nutrition estimate was returned by the model.' });
        return;
      }

      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (error) {
      console.error('AI estimate-meal error:', error);
      const status = getHttpStatusFromError(error);
      res.status(status).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to estimate meal nutrition right now.',
      });
    }
  });

  // ----------------------------------------------------------------
  // 2b. Food Photo Macro Scanner (Multimodal Structured JSON)
  // ----------------------------------------------------------------
  app.post('/api/ai/scan-meal', async (req: Request, res: Response) => {
    try {
      const imageBase64 = typeof req.body?.imageBase64 === 'string' ? req.body.imageBase64 : '';
      const mimeTypeRaw = typeof req.body?.mimeType === 'string' ? req.body.mimeType : '';
      const allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];

      if (!imageBase64 || !allowedMimes.includes(mimeTypeRaw)) {
        res.status(400).json({ error: 'Please upload a valid JPEG, PNG, or WebP meal photo.' });
        return;
      }
      if (imageBase64.length > 6_000_000) {
        res.status(413).json({ error: 'Image is too large. Please upload a smaller photo.' });
        return;
      }

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are a careful nutrition estimator. Inspect the meal photo and estimate typical calories, protein (g), carbohydrates (g), and fat (g) for the visible portion. Return clean whole numbers and a short assumption note mentioning what foods you recognized.',
        input: [
          {
            type: 'image',
            mime_type: mimeTypeRaw,
            data: imageBase64,
          },
          {
            type: 'text',
            text: 'Identify this meal and estimate calories, protein, carbs, and fat for the visible serving.',
          },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Short meal title based on visible foods.' },
              mealType: {
                type: 'string',
                enum: ['breakfast', 'lunch', 'dinner', 'snack'],
              },
              calories: { type: 'integer' },
              proteinG: { type: 'integer' },
              carbsG: { type: 'integer' },
              fatG: { type: 'integer' },
              note: {
                type: 'string',
                description: 'Brief summary of recognized items and portion assumptions.',
              },
            },
            required: ['name', 'mealType', 'calories', 'proteinG', 'carbsG', 'fatG', 'note'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: 'No nutrition estimate was returned for this photo.' });
        return;
      }

      res.json(JSON.parse(raw));
    } catch (error) {
      console.error('AI scan-meal error:', error);
      const status = getHttpStatusFromError(error);
      res.status(status).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to analyze this meal photo right now.',
      });
    }
  });

  // ----------------------------------------------------------------
  // 3. Wellness Coach Q&A (Stateless Multi-turn Context Replay)
  // ----------------------------------------------------------------
  app.post('/api/ai/coach-chat', async (req: Request, res: Response) => {
    try {
      const question = sanitizeText(req.body?.question, 800);
      if (!question) {
        res.status(400).json({ error: 'Please enter a question.' });
        return;
      }

      const context = req.body?.context ? JSON.stringify(req.body.context).slice(0, 4000) : '{}';
      const historyInput = Array.isArray(req.body?.history) ? req.body.history.slice(-8) : [];

      const safeHistory = historyInput
        .filter(
          (item: unknown): item is { role: 'user' | 'assistant'; text: string } =>
            typeof item === 'object' &&
            item !== null &&
            ('role' in item && (item.role === 'user' || item.role === 'assistant')) &&
            ('text' in item && typeof item.text === 'string')
        )
        .map((item: { role: 'user' | 'assistant'; text: string }) => ({
          role: item.role === 'user' ? 'User' : 'Coach',
          text: item.text.slice(0, 1200),
        }));

      const transcript =
        safeHistory.length > 0
          ? `\nRecent conversation:\n${safeHistory.map((m: { role: string; text: string }) => `${m.role}: ${m.text}`).join('\n')}\n`
          : '';

      const ai = getGeminiClient();
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        store: false,
        system_instruction:
          'You are Daywell Coach, a calm, practical wellness guide. Use the user\'s Daywell snapshot when relevant, give clear everyday recommendations in 2–4 short paragraphs or a compact bullet list, and avoid medical diagnosis or clinical claims. Always include a gentle reminder to check with a clinician for medical concerns if symptoms or health conditions are asked about.',
        input: `User Daywell snapshot:\n${context}${transcript}\nUser question: ${question}`,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        res.status(502).json({ error: 'No response was returned by the coach.' });
        return;
      }

      res.json({ reply });
    } catch (error) {
      console.error('AI coach-chat error:', error);
      const status = getHttpStatusFromError(error);
      res.status(status).json({
        error:
          error instanceof Error
            ? error.message
            : 'Unable to reach Daywell Coach right now.',
      });
    }
  });

  // ----------------------------------------------------------------
  // Vite middleware in dev / Static dist in production
  // ----------------------------------------------------------------
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Daywell server running on http://localhost:${PORT}`);
  });
}

void startServer();

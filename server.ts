import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const GEMINI_MODEL = 'gemini-4-hydrogen';

const COURSE_LANGUAGE_NAMES: Record<string, string> = {
  'en-mastery': 'English (Global Standard)',
  'en-spoken': 'English (Natural Conversational)',
  es: 'Spanish (Español)',
  ar: 'Arabic (Modern Standard / Everyday Polite Arabic)',
  ja: 'Japanese (Polite Desu/Masu 日本語)',
  ko: 'Korean (Polite 해요체 한국어)',
  de: 'German (Deutsch)',
  fr: 'French (Français)',
};

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

function getTargetLanguageName(courseId: string): string {
  return COURSE_LANGUAGE_NAMES[courseId] || 'English';
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true, service: 'LingoSprout API' });
  });

  /**
   * POST /api/roleplay
   * Conversational AI Voice Roleplay turn powered by Gemini.
   */
  app.post('/api/roleplay', async (req: Request, res: Response) => {
    const {
      courseId,
      scenarioTitle,
      scenarioContext,
      history,
      userMessage,
      nativeLang,
    } = req.body ?? {};

    if (
      typeof courseId !== 'string' ||
      typeof scenarioTitle !== 'string' ||
      typeof userMessage !== 'string'
    ) {
      res.status(400).json({ error: 'Invalid roleplay request payload.' });
      return;
    }

    const trimmedMsg = userMessage.trim();
    if (!trimmedMsg || trimmedMsg.length > 500) {
      res
        .status(400)
        .json({ error: 'Message must be between 1 and 500 characters.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Live AI Voice Roleplay requires GEMINI_API_KEY to be configured in AI Studio Secrets.',
      });
      return;
    }

    const targetLang = getTargetLanguageName(courseId);
    const feedbackLang = nativeLang === 'bn' ? 'Bengali (বাংলা)' : 'English';
    const safeHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .filter(
            (h): h is { role: string; text: string } =>
              Boolean(h) &&
              typeof h.role === 'string' &&
              typeof h.text === 'string'
          )
          .map((h) => `${h.role === 'user' ? 'Learner' : 'Partner'}: ${h.text.slice(0, 300)}`)
          .join('\n')
      : '';

    const systemInstruction = [
      `You are an encouraging, natural conversational partner in a real-life language roleplay scenario: "${scenarioTitle}".`,
      typeof scenarioContext === 'string' && scenarioContext
        ? `Scenario setting: ${scenarioContext}.`
        : '',
      `The learner is practicing ${targetLang} (CEFR A1–B1). Their instruction language is ${feedbackLang}.`,
      `Respond naturally in ${targetLang} using 1 to 2 clear, realistic sentences appropriate for the scenario.`,
      `Also provide a clear translation in ${feedbackLang}, optional romanized pronunciation/transliteration if the target language uses non-Latin script (Arabic, Japanese, Korean; otherwise empty string), brief constructive grammar/phrasing coaching in ${feedbackLang} based on what the learner just wrote (or praise if natural), and 3 short next-reply suggestions in ${targetLang} that keep the conversation moving.`,
      `Keep content strictly educational and family-friendly.`,
    ]
      .filter(Boolean)
      .join('\n');

    const prompt = safeHistory
      ? `Conversation so far:\n${safeHistory}\n\nLearner's new message: "${trimmedMsg}"\nRespond as the roleplay partner.`
      : `Learner's message: "${trimmedMsg}"\nRespond as the roleplay partner.`;

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: prompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyTarget: {
                type: Type.STRING,
                description: 'Natural reply in the target language.',
              },
              replyTranslation: {
                type: Type.STRING,
                description: 'Translation in the learner instruction language.',
              },
              replyTransliteration: {
                type: Type.STRING,
                description:
                  'Romanized pronunciation for non-Latin scripts, or empty string.',
              },
              grammarFeedback: {
                type: Type.STRING,
                description:
                  'Brief, supportive tip or correction on the learner message in the instruction language.',
              },
              nextPromptSuggestions: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description:
                  '3 short natural responses in the target language the learner could say next.',
              },
            },
            required: [
              'replyTarget',
              'replyTranslation',
              'grammarFeedback',
              'nextPromptSuggestions',
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'Empty response received from AI model.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to generate roleplay reply.';
      res.status(502).json({ error: message });
    }
  });

  /**
   * POST /api/grammar-xray
   * Word-by-word grammatical anatomy breakdown via Gemini.
   */
  app.post('/api/grammar-xray', async (req: Request, res: Response) => {
    const { courseId, phrase, nativeLang } = req.body ?? {};

    if (typeof courseId !== 'string' || typeof phrase !== 'string') {
      res.status(400).json({ error: 'Invalid Grammar X-Ray payload.' });
      return;
    }

    const trimmedPhrase = phrase.trim();
    if (!trimmedPhrase || trimmedPhrase.length > 240) {
      res
        .status(400)
        .json({ error: 'Phrase must be between 1 and 240 characters.' });
      return;
    }

    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Custom Grammar X-Ray analysis requires GEMINI_API_KEY to be configured in AI Studio Secrets.',
      });
      return;
    }

    const targetLang = getTargetLanguageName(courseId);
    const explainLang = nativeLang === 'bn' ? 'Bengali (বাংলা)' : 'English';

    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: `Analyze this ${targetLang} phrase word-by-word for a language learner whose instruction language is ${explainLang}: "${trimmedPhrase}"`,
        config: {
          systemInstruction: [
            `You are a world-class linguistics tutor for LingoSprout's Grammar X-Ray.`,
            `Break down the given ${targetLang} phrase into meaningful grammatical tokens (3 to 12 tokens).`,
            `Each token must have role chosen strictly from: "subject", "verb", "object", "particle", "modifier", "polite".`,
            `Provide concise, learner-friendly glosses and explanations in ${explainLang}.`,
          ].join('\n'),
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              transliteration: {
                type: Type.STRING,
                description:
                  'Romanization if non-Latin script, otherwise empty string.',
              },
              literalMeaning: {
                type: Type.STRING,
                description: `Word-by-word literal translation in ${explainLang}.`,
              },
              naturalMeaning: {
                type: Type.STRING,
                description: `Natural idiomatic translation in ${explainLang}.`,
              },
              usageTip: {
                type: Type.STRING,
                description: `One concise grammar rule takeaway in ${explainLang}.`,
              },
              tokens: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    text: { type: Type.STRING },
                    romanized: { type: Type.STRING },
                    gloss: { type: Type.STRING },
                    role: {
                      type: Type.STRING,
                      description:
                        'One of: subject, verb, object, particle, modifier, polite',
                    },
                    rule: { type: Type.STRING },
                  },
                  required: ['text', 'gloss', 'role', 'rule'],
                },
              },
            },
            required: [
              'literalMeaning',
              'naturalMeaning',
              'usageTip',
              'tokens',
            ],
          },
        },
      });

      const rawText = response.text;
      if (!rawText) {
        res.status(502).json({ error: 'Empty Grammar X-Ray response.' });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to analyze grammar.';
      res.status(502).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LingoSprout server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});

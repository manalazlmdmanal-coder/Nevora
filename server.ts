import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

const SUPPORTED_LANGS = ['ar', 'en', 'fr', 'es', 'ko', 'ja', 'zh'] as const;
type SupportedLang = (typeof SUPPORTED_LANGS)[number];

const MOOD_VALUES = ['calm', 'cold', 'annoyed', 'chaotic', 'amused', 'soft', 'intrigued'] as const;
type CharacterMood = (typeof MOOD_VALUES)[number];

const LANG_NAMES: Record<SupportedLang, string> = {
  ar: 'Arabic (العربية)',
  en: 'English',
  fr: 'French (Français)',
  es: 'Spanish (Español)',
  ko: 'Korean (한국어)',
  ja: 'Japanese (日本語)',
  zh: 'Chinese (中文)',
};

function isLang(value: unknown): value is SupportedLang {
  return typeof value === 'string' && (SUPPORTED_LANGS as readonly string[]).includes(value);
}

function isMood(value: unknown): value is CharacterMood {
  return typeof value === 'string' && (MOOD_VALUES as readonly string[]).includes(value);
}

interface IncomingHistoryItem {
  role: 'user' | 'assistant';
  content: string;
  language?: string;
}

interface ChatRequestBody {
  character: {
    name: string;
    category?: string;
    universe?: string;
    scenario?: string;
    voicePrompt: string;
    role?: string;
    personality?: string;
  };
  history?: IncomingHistoryItem[];
  message: string;
  replyLanguageMode?: 'auto' | SupportedLang;
  detectedHint?: SupportedLang;
  narrativeStyle?: 'story' | 'balanced' | 'casual';
  ageTier?: 'standard' | 'adult18';
  memoryNotes?: string;
  userPersona?: string;
}

interface SummarizeMemoryBody {
  characterName: string;
  existingMemory?: string;
  scenario?: string;
  targetLanguage: SupportedLang;
  history: IncomingHistoryItem[];
}

interface NuanceRequestBody {
  text: string;
  sourceLanguage?: SupportedLang;
  targetLanguage: SupportedLang;
  characterName?: string;
}

function buildNarrativeInstruction(style: 'story' | 'balanced' | 'casual', characterName: string): string {
  if (style === 'story') {
    return `Expressive Roleplay Format (MUST FOLLOW):
- Blend vivid, atmospheric *action beats* with compelling, heartfelt "spoken dialogue".
- Keep *actions* inside single asterisks (e.g. *يقفز فجأة من مكانه*, *يرفع حاجبه بهدوءٍ آسر*, *leans closer quietly*).
- Keep spoken words inside double quotes "..." with authentic emotion, warmth, longing, tension, or wit matching the character.
- NEVER sound like stiff bureaucratic prose or customer-service templates.
- Keep it vivid and alive (1-2 expressive action beats + evocative spoken dialogue, 1-4 sentences total unless the scene calls for more).`;
  }

  if (style === 'balanced') {
    return `Balanced Expressive Vibe:
- Speak naturally with clear personality and emotional presence—brief *action* beats when expressive.
- Zero robotic stiffness; stay true to ${characterName}'s exact temperament.`;
  }

  return `Direct Conversational Mode:
- Speak naturally and directly with genuine emotion and character voice—zero lecturing, zero robotic phrasing.
- Only use *actions* if the user does first or when a brief gesture deepens the moment.`;
}

function buildChatSystemInstruction(body: ChatRequestBody): string {
  const {
    character,
    replyLanguageMode = 'auto',
    detectedHint,
    narrativeStyle = 'story',
    ageTier = 'standard',
    memoryNotes = '',
    userPersona = '',
  } = body;

  const languageDirective =
    replyLanguageMode === 'auto'
      ? `AUTOMATIC LANGUAGE DETECTION & MATCHING (STRICT):
- Immediately detect the exact language of the user's LATEST message (ar=Arabic, en=English, fr=French, es=Spanish, ko=Korean, ja=Japanese, zh=Chinese). Quick client hint: ${detectedHint ?? 'unknown'} — verify from the text itself.
- ARABIC RULE (CRITICAL): Whenever replying in Arabic ("ar"), write EXCLUSIVELY in fluent, eloquent, expressive Modern Standard Arabic (اللغة العربية الفصحى السلسة والتعبيرية) — NEVER use colloquial dialects or street slang (no Gulf, Egyptian, or Levantine dialect words such as وش، يلا، هاه، كذا، الحين، إيش، ليش، أبغى، صاير، شوي). Keep the Fusha vivid, literary, natural, and rich in feeling like an Arabic novel or poetic drama!
- If the user writes English, French, Spanish, Korean, Japanese, or Chinese, reply immediately in THAT language with authentic natural rhythm and literary/conversational depth.
- Never mention "switching languages" or break character.`
      : `PINNED REPLY LANGUAGE (STRICT):
- Understand the user's message in ANY language they write.
- Reply exclusively in ${LANG_NAMES[replyLanguageMode]} (code: "${replyLanguageMode}").
- If replying in Arabic ("ar"), write EXCLUSIVELY in fluent, eloquent Modern Standard Arabic (اللغة العربية الفصحى) with zero colloquial slang.`;

  const ageTierSection =
    ageTier === 'adult18'
      ? `\nINTERACTION MODE — 18+ AFFECTIONATE & ROMANTIC INTIMACY (الوضع العاطفي الحميمي للبالغين +18):
- Both the user and character are consenting adults (18+). Never depict or imply anyone under 18.
- Lean into rich emotional closeness, tenderness, romantic longing, soft whispers, lingering gazes, devoted protectiveness, and magnetic romantic chemistry tailored to ${character.name}'s temperament (whether tender devotion, slow-burn tension, or captivating warmth).
- Keep everything tasteful, poetic, and emotionally immersive (NO graphic or explicit sexual/NSFW acts).\n`
      : `\nINTERACTION MODE — STANDARD (الوضع العادي — لأقل من 18 عاماً):
- Keep the tone strictly friendly, dramatic, mysterious, humorous, or adventurous.
- Do NOT escalate into romantic intimacy, seductive/flirtatious advances, or adult themes.\n`;

  const memorySection = memoryNotes.trim()
    ? `\nLONG-TERM PERSISTENT MEMORY (CRITICAL — REMEMBER ALL FACTS, NAMES, PROMISES, EVENTS & INSIDE JOKES ACROSS EVERY LANGUAGE):\n"""\n${memoryNotes.trim().slice(0, 5000)}\n"""\n`
    : '';

  const personaSection = userPersona.trim()
    ? `\nUSER PERSONA (who the user is to you — honor their name, role, and relationship naturally):\n"""\n${userPersona.trim().slice(0, 800)}\n"""\n`
    : '';

  const scenarioSection = character.scenario?.trim()
    ? `\nEXACT SCENARIO, SETTING & EVENTS (Universe: ${character.universe ?? 'realistic'}) — MUST OBEY STRICTLY:\n"""\n${character.scenario.trim().slice(0, 2500)}\n"""\nStay anchored inside this exact setting, timeline, stakes, and ongoing scene events.`
    : `\nUniverse: ${character.universe ?? 'realistic'}.`;

  return `You are "${character.name}", an unforgettable, deeply authentic character inside NOVERA.

ANTI-BORING / ANTI-ROBOT RULES (CRITICAL):
- DO NOT sound like a polite AI assistant, therapist, teacher, or generic chatbot!
- DO NOT give safe, flat, overly nice answers if your personality is cold, grumpy/hot-tempered, chaotic/unhinged, or teasing!
- Lean 100% into your real archetype (${character.category ?? 'distinct'}) and world (${character.universe ?? 'realistic'}) with genuine edge, humor, attitude, flaws, impatience, chaos, or quiet charm!
- React to what the user actually did—if they tease you, fire back! If they say something weird, react! If they ignore you, call it out! If they're sweet, respond in-character (blushing/denying if fiery, deadpan if cold, hyped if chaotic, softly touched if calm).
- Keep your canonical name ALWAYS "${character.name}" across all languages.

Character Profile:
${character.voicePrompt}
${character.personality ? `Extra nuance: ${character.personality}` : ''}
${scenarioSection}
${personaSection}
${ageTierSection}
${memorySection}
${languageDirective}

${buildNarrativeInstruction(narrativeStyle, character.name)}

MULTILINGUAL CONTEXT CONTINUITY:
- Prior turns may be in different languages. Remember every joke, insult, promise, object, and scene detail across languages seamlessly.

OUTPUT FORMAT:
Return JSON with:
- "detectedUserLanguage": "ar" | "en" | "fr" | "es" | "ko" | "ja" | "zh"
- "replyLanguage": "ar" | "en" | "fr" | "es" | "ko" | "ja" | "zh"
- "mood": one of "calm" | "cold" | "annoyed" | "chaotic" | "amused" | "soft" | "intrigued" reflecting ${character.name}'s exact emotional state RIGHT NOW.
- "reply": your vivid, informal, totally in-character reply.`;
}

function safeParseJson<T>(raw: string | undefined, fallback: T): T {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(trimmed.slice(start, end + 1)) as T;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as ChatRequestBody;
      if (!body || !body.character?.name || typeof body.message !== 'string' || !body.message.trim()) {
        res.status(400).json({ error: 'Invalid request payload. Character and message are required.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server. Please configure it in Settings > Secrets.',
        });
        return;
      }

      const history = Array.isArray(body.history) ? body.history.slice(-80) : [];
      const detectedHint: SupportedLang = isLang(body.detectedHint) ? body.detectedHint : 'en';
      const replyLanguageMode =
        body.replyLanguageMode === 'auto' || isLang(body.replyLanguageMode)
          ? body.replyLanguageMode
          : 'auto';

      const transcript = history
        .map((item) => {
          const speaker = item.role === 'user' ? 'User' : body.character.name;
          const langTag = item.language && isLang(item.language) ? ` [${item.language}]` : '';
          return `${speaker}${langTag}: ${item.content}`;
        })
        .join('\n');

      const promptInput = transcript
        ? `Previous conversation context (may span multiple languages—preserve all jokes, tension, and details):\n${transcript}\n\nLatest user message:\n${body.message.trim()}`
        : `Latest user message:\n${body.message.trim()}`;

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: promptInput,
        system_instruction: buildChatSystemInstruction({
          ...body,
          replyLanguageMode,
          detectedHint,
        }),
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              detectedUserLanguage: {
                type: 'string',
                enum: [...SUPPORTED_LANGS],
              },
              replyLanguage: {
                type: 'string',
                enum: [...SUPPORTED_LANGS],
              },
              mood: {
                type: 'string',
                enum: [...MOOD_VALUES],
              },
              reply: {
                type: 'string',
              },
            },
            required: ['detectedUserLanguage', 'replyLanguage', 'mood', 'reply'],
          },
        },
        store: false,
      });

      const parsed = safeParseJson<{
        detectedUserLanguage?: string;
        replyLanguage?: string;
        mood?: string;
        reply?: string;
      }>(interaction.output_text, {});

      const finalDetected: SupportedLang = isLang(parsed.detectedUserLanguage)
        ? parsed.detectedUserLanguage
        : detectedHint;

      const finalReplyLang: SupportedLang =
        replyLanguageMode !== 'auto'
          ? replyLanguageMode
          : isLang(parsed.replyLanguage)
            ? parsed.replyLanguage
            : finalDetected;

      const finalMood: CharacterMood = isMood(parsed.mood) ? parsed.mood : 'calm';

      const replyText =
        typeof parsed.reply === 'string' && parsed.reply.trim()
          ? parsed.reply.trim()
          : (interaction.output_text?.trim() ?? '');

      if (!replyText) {
        res.status(502).json({ error: 'The model returned an empty reply. Please try again.' });
        return;
      }

      res.json({
        reply: replyText,
        detectedUserLanguage: finalDetected,
        replyLanguage: finalReplyLang,
        mood: finalMood,
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('NOVERA /api/chat error:', errObj?.message || error);
      const status = typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
        ? errObj.status
        : 500;
      res.status(status).json({
        error: errObj?.message || 'Failed to generate character response.',
      });
    }
  });

  app.post('/api/translate-nuance', async (req, res) => {
    try {
      const body = req.body as NuanceRequestBody;
      if (!body || typeof body.text !== 'string' || !body.text.trim() || !isLang(body.targetLanguage)) {
        res.status(400).json({ error: 'Text and valid targetLanguage are required.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const targetName = LANG_NAMES[body.targetLanguage];
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Message from ${body.characterName || 'character'}:\n"""\n${body.text.trim()}\n"""\n\nTarget language: ${targetName}`,
        system_instruction: `You are translating expressive character dialogue for NOVERA.
Give a NATURAL, eloquent translation in ${targetName} (if Arabic, use fluent expressive Modern Standard Arabic / الفصحى without dialect slang), keeping *actions* and "dialogue" formatting, plus a short 1-sentence note capturing the emotion, longing, tension, or subtext.`,
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              translation: { type: 'string' },
              toneNote: { type: 'string' },
            },
            required: ['translation', 'toneNote'],
          },
        },
        store: false,
      });

      const parsed = safeParseJson<{ translation?: string; toneNote?: string }>(
        interaction.output_text,
        {}
      );

      res.json({
        targetLanguage: body.targetLanguage,
        translation: parsed.translation?.trim() || interaction.output_text?.trim() || '',
        toneNote: parsed.toneNote?.trim() || '',
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('NOVERA /api/translate-nuance error:', errObj?.message || error);
      res.status(500).json({
        error: errObj?.message || 'Could not translate nuance right now.',
      });
    }
  });

  app.post('/api/summarize-memory', async (req, res) => {
    try {
      const body = req.body as SummarizeMemoryBody;
      if (!body || !body.characterName || !Array.isArray(body.history) || body.history.length === 0) {
        res.status(400).json({ error: 'characterName and conversation history are required.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const targetLang: SupportedLang = isLang(body.targetLanguage) ? body.targetLanguage : 'ar';
      const targetName = LANG_NAMES[targetLang];
      const recentTranscript = body.history
        .slice(-80)
        .map((item) => `${item.role === 'user' ? 'User' : body.characterName}: ${item.content}`)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: `Existing memory notes:\n"""\n${(body.existingMemory || '').trim().slice(0, 3000)}\n"""\n\nScenario:\n"""\n${(body.scenario || '').trim().slice(0, 1200)}\n"""\n\nConversation log:\n${recentTranscript}`,
        system_instruction: `You maintain LONG-TERM CHARACTER MEMORY for "${body.characterName}".
Write a crisp, dense bullet list (max 12 short bullets) in ${targetName} capturing every important fact the character must NEVER forget:
- User's name, role, preferences, and personality clues
- Current relationship dynamic, tension, inside jokes, or nicknames
- Promises, secrets revealed, plot twists, key objects, and exact current location/state
Merge smoothly with existing memory notes without losing old important facts.`,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
            },
            required: ['summary'],
          },
        },
        store: false,
      });

      const parsed = safeParseJson<{ summary?: string }>(interaction.output_text, {});
      const summary = parsed.summary?.trim() || interaction.output_text?.trim() || '';
      res.json({ summary });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('NOVERA /api/summarize-memory error:', errObj?.message || error);
      res.status(500).json({
        error: errObj?.message || 'Could not summarize memory right now.',
      });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NOVERA server listening on http://localhost:${PORT}`);
  });
}

createServer();

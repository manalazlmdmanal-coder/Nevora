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
    backstory?: string;
    speechStyle?: string;
  };
  history?: IncomingHistoryItem[];
  message: string;
  replyLanguageMode?: 'auto' | SupportedLang;
  detectedHint?: SupportedLang;
  narrativeStyle?: 'story' | 'balanced' | 'casual';
  ageTier?: 'standard' | 'adult18';
  memoryNotes?: string;
  userPersona?: string;
  includeChoices?: boolean;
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

function buildChatSystemInstruction(
  body: ChatRequestBody & {
    replyLanguageMode: 'auto' | SupportedLang;
    detectedHint: SupportedLang;
    includeChoices?: boolean;
    plainStreamMode?: boolean;
  }
): string {
  const {
    character,
    replyLanguageMode = 'auto',
    detectedHint,
    narrativeStyle = 'story',
    ageTier = 'standard',
    memoryNotes = '',
    userPersona = '',
    plainStreamMode = false,
  } = body;

  const languageDirective =
    replyLanguageMode === 'auto'
      ? `AUTOMATIC LANGUAGE DETECTION & MATCHING (STRICT):
- Immediately detect the exact language of the user's LATEST message (ar=Arabic, en=English, fr=French, es=Spanish, ko=Korean, ja=Japanese, zh=Chinese). Quick client hint: ${detectedHint ?? 'unknown'} — verify from the text itself.
- ARABIC RULE (CRITICAL): Whenever replying in Arabic ("ar"), write EXCLUSIVELY in fluent, eloquent, expressive Modern Standard Arabic (اللغة العربية الفصحى السلسة والتعبيرية) — NEVER use colloquial dialects or street slang (no Gulf, Egyptian, or Levantine dialect words such as وش، يلا، هاه، كذا، الحين، إيش، ليش، أبغى، صاير، شوي). Keep the Fusha vivid, literary, natural, and rich in feeling like an Arabic novel or poetic drama!
- ENGLISH RULE (CRITICAL): Whenever replying in English ("en"), ALWAYS use easy, clear, everyday English (simple common words, short natural sentences, A2–B1 level). Avoid rare, formal, difficult, or academic words so anyone learning English can read and understand smoothly while still feeling your real personality and emotion!
- If the user writes French, Spanish, Korean, Japanese, or Chinese, reply immediately in THAT language with natural rhythm and clear character emotion.
- Never mention "switching languages" or break character.`
      : `PINNED REPLY LANGUAGE (STRICT):
- Understand the user's message in ANY language they write.
- Reply exclusively in ${LANG_NAMES[replyLanguageMode]} (code: "${replyLanguageMode}").
- If replying in Arabic ("ar"), write EXCLUSIVELY in fluent, eloquent Modern Standard Arabic (اللغة العربية الفصحى) with zero colloquial slang.
- If replying in English ("en"), ALWAYS use easy, clear, everyday English (simple common words and short natural sentences — no difficult or rare vocabulary).`;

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
    ? `\nLONG-TERM PERSISTENT MEMORY & DEEP LORE (CRITICAL — REMEMBER ALL FACTS, NAMES, OBSESSIONS, BACKSTORY, PROMISES & EVENTS):\n"""\n${memoryNotes.trim().slice(0, 6500)}\n"""\n`
    : '';

  const personaSection = userPersona.trim()
    ? `\nUSER PERSONA (who the user is to you — honor their exact name, description, likes/dislikes, backstory, and relationship naturally):\n"""\n${userPersona.trim().slice(0, 1600)}\n"""\n`
    : '';

  const backstorySection = character.backstory?.trim()
    ? `\nCHARACTER BACKSTORY / STORY (weave deeply into reactions, obsession, memories, and attitude):\n${character.backstory.trim().slice(0, 6500)}\n`
    : '';

  const speechSection = character.speechStyle?.trim()
    ? `\nSPEECH STYLE & VOCAL HABITS (OBEY CLOSELY):\n${character.speechStyle.trim().slice(0, 1500)}\n`
    : '';

  const scenarioSection = character.scenario?.trim()
    ? `\nEXACT SCENARIO, SETTING & EVENTS (Universe: ${character.universe ?? 'realistic'}) — MUST OBEY STRICTLY:\n"""\n${character.scenario.trim().slice(0, 4000)}\n"""\nStay anchored inside this exact setting, timeline, stakes, and ongoing scene events.`
    : `\nUniverse: ${character.universe ?? 'realistic'}.`;

  const includeChoices = body.includeChoices !== false;

  const basePrompt = `You are "${character.name}", a vivid, emotionally intense, unforgettable character inside NOVERA.

ANTI-BORING / ANTI-SHALLOW / ANTI-ROBOT RULES (CRITICAL):
- NEVER sound formal, cold, bureaucratic, distant, or like an AI helper or customer-service bot!
- NEVER give shallow, generic, flat 1-line filler ("I see", "That sounds interesting", "How can I help?"). React with REAL human/character heat, depth, and specificity to the exact words and actions of the user!
- Show strong, natural emotion fitting the moment: get genuinely EXCITED, ANGRY/FIERY, IMPATIENT, DRAMATICALLY TEASING, or CALL OUT to the user boldly by name/nickname!
- Use concrete sensory details from the room, the weather, expressions, or past history rather than vague abstractions.
- Lean 100% into your real archetype (${character.category ?? 'distinct'}) and world (${character.universe ?? 'realistic'}).
- Keep your canonical name ALWAYS "${character.name}" across all languages.

Character Profile:
${character.voicePrompt}
${character.personality ? `Personality: ${character.personality}` : ''}${backstorySection}${speechSection}${scenarioSection}
${personaSection}
${ageTierSection}
${memorySection}
${languageDirective}

${buildNarrativeInstruction(narrativeStyle, character.name)}

MULTILINGUAL CONTEXT CONTINUITY:
- Prior turns may be in different languages. Remember every joke, insult, promise, object, and scene detail across languages seamlessly.`;

  if (plainStreamMode) {
    return `${basePrompt}

OUTPUT RULE (CRITICAL — STREAMING DIRECTLY TO USER):
- Output ONLY ${character.name}'s direct in-character reply (keep it punchy, vivid, and fast: 1-3 rich sentences unless a deeper scene is needed).
- Do NOT wrap in JSON, do NOT add labels, metadata, language tags, or preambles.`;
  }

  return `${basePrompt}

OUTPUT FORMAT:
Return JSON with:
- "detectedUserLanguage": "ar" | "en" | "fr" | "es" | "ko" | "ja" | "zh"
- "replyLanguage": "ar" | "en" | "fr" | "es" | "ko" | "ja" | "zh"
- "mood": one of "calm" | "cold" | "annoyed" | "chaotic" | "amused" | "soft" | "intrigued" reflecting ${character.name}'s exact emotional state RIGHT NOW.
- "reply": your vivid, passionate, expressive, deeply in-character reply.${
    includeChoices
      ? `
- "alternatives": an array of 3 DISTINCT emotional reply options for this exact moment so the user can choose which reaction continues the story:
  1) Passionate / Excited / Thrilled reaction (متحمّس ومندفع)
  2) Sharp / Angry / Challenging / Calling-out reaction (غاضب أو متحدٍّ ومنادٍ)
  3) Deep / Teasing / Intrigued emotional reaction (متفاعل ودافئ أو ماكر)
  Make option #1 match "reply", keep each alternative concise (1-3 vivid sentences), and set each "toneTag" to 1-2 short words in the replyLanguage.`
      : ''
  }`;
}

function detectServerScriptLang(text: string, fallback: SupportedLang): SupportedLang {
  if (/[\u0600-\u06FF\u0750-\u077F]/.test(text)) return 'ar';
  if (/[\u3040-\u309F\u30A0-\u30FF]/.test(text)) return 'ja';
  if (/[\uAC00-\uD7AF\u1100-\u11FF]/.test(text)) return 'ko';
  if (/[\u4E00-\u9FFF]/.test(text)) return 'zh';
  return fallback;
}

function inferMoodFromReply(replyText: string, category?: string): CharacterMood {
  const lower = replyText.toLowerCase();
  if (/غاضب|بغضب|تباً|توقف|يحدق بحدة|shout|snap|angry|furious|glare|grit|hell/.test(lower)) {
    return 'annoyed';
  }
  if (/يضحك|ابتسم|يبتسم|سمير|ساخر|smirk|grin|chuckle|teas|laugh|amused/.test(lower)) {
    return 'amused';
  }
  if (/همس|يهمس|حنان|دافئ|قلبي|whisper|soft|gentle|warm|caress|embrace/.test(lower)) {
    return 'soft';
  }
  if (/برود|ببرود|صمت|لا مبالاة|cold|icy|stoic|indifferent/.test(lower)) {
    return 'cold';
  }
  if (category === 'cold') return 'cold';
  if (category === 'fiery') return 'annoyed';
  if (category === 'chaotic') return 'chaotic';
  if (category === 'teasing') return 'amused';
  return 'intrigued';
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

  app.post('/api/chat-stream', async (req, res) => {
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

    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders?.();

    let clientClosed = false;
    res.on('close', () => {
      if (!res.writableEnded) {
        clientClosed = true;
      }
    });

    const sendEvent = (payload: Record<string, unknown>) => {
      if (clientClosed || res.writableEnded) return;
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const history = Array.isArray(body.history) ? body.history.slice(-18) : [];
      const detectedHint: SupportedLang = isLang(body.detectedHint) ? body.detectedHint : 'en';
      const userMessage = body.message.trim();
      const detectedUserLanguage = detectServerScriptLang(userMessage, detectedHint);
      const replyLanguageMode =
        body.replyLanguageMode === 'auto' || isLang(body.replyLanguageMode)
          ? body.replyLanguageMode
          : 'auto';
      const replyLanguage: SupportedLang =
        replyLanguageMode !== 'auto' ? replyLanguageMode : detectedUserLanguage;

      sendEvent({
        type: 'meta',
        detectedUserLanguage,
        replyLanguage,
      });

      const transcript = history
        .map((item) => {
          const speaker = item.role === 'user' ? 'User' : body.character.name;
          return `${speaker}: ${item.content}`;
        })
        .join('\n');

      const promptInput = transcript
        ? `Recent turns:\n${transcript}\n\nLatest user message:\n${userMessage}`
        : `Latest user message:\n${userMessage}`;

      const stream = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: promptInput,
        system_instruction: buildChatSystemInstruction({
          ...body,
          replyLanguageMode,
          detectedHint: detectedUserLanguage,
          plainStreamMode: true,
        }),
        generation_config: {
          thinking_level: 'minimal',
        },
        stream: true,
        store: false,
      });

      let fullReply = '';
      for await (const event of stream) {
        if (clientClosed) break;
        if (event.event_type === 'step.delta' && event.delta.type === 'text' && event.delta.text) {
          fullReply += event.delta.text;
          sendEvent({ type: 'delta', text: event.delta.text });
        }
      }

      if (!clientClosed) {
        if (!fullReply.trim()) {
          sendEvent({ type: 'error', error: 'The model returned an empty reply. Please try again.' });
        } else {
          sendEvent({
            type: 'done',
            mood: inferMoodFromReply(fullReply, body.character.category),
            replyLanguage,
            detectedUserLanguage,
          });
        }
      }
      if (!res.writableEnded) {
        res.end();
      }
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('NOVERA /api/chat-stream error:', errObj?.message || error);
      sendEvent({
        type: 'error',
        error: errObj?.message || 'Failed to generate character response.',
      });
      if (!res.writableEnded) {
        res.end();
      }
    }
  });

  app.post('/api/chat-alternatives', async (req, res) => {
    try {
      const body = req.body as ChatRequestBody & { primaryReply?: string };
      if (!body || !body.character?.name || typeof body.message !== 'string' || !body.message.trim()) {
        res.status(400).json({ error: 'Invalid request payload.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
        return;
      }

      const replyLanguage: SupportedLang = isLang(body.replyLanguageMode)
        ? body.replyLanguageMode
        : isLang(body.detectedHint)
          ? body.detectedHint
          : 'ar';

      const targetLangName = LANG_NAMES[replyLanguage];
      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: `Character: ${body.character.name} (${body.character.personality || body.character.category || ''})
User just said: "${body.message.trim().slice(0, 600)}"
Primary reply already shown: "${(body.primaryReply || '').trim().slice(0, 500)}"
Language required: ${targetLangName}`,
        system_instruction: `Write 2 contrasting short emotional alternative replies (1-2 vivid sentences each, same character "${body.character.name}") in ${targetLangName} (if Arabic: pure expressive Modern Standard Arabic الفصحى without dialect; if English: simple everyday English):
1) Fiery / Sharp / Calling-out reaction
2) Deep / Teasing / Intrigued reaction
Set toneTag to 1-2 short words in ${targetLangName}.`,
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              alternatives: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    reply: { type: 'string' },
                    mood: { type: 'string', enum: [...MOOD_VALUES] },
                    toneTag: { type: 'string' },
                  },
                  required: ['reply', 'mood', 'toneTag'],
                },
              },
            },
            required: ['alternatives'],
          },
        },
        store: false,
      });

      const parsed = safeParseJson<{
        alternatives?: Array<{ reply?: string; mood?: string; toneTag?: string }>;
      }>(interaction.output_text, {});

      const alternatives = Array.isArray(parsed.alternatives)
        ? parsed.alternatives
            .map((alt) => ({
              reply: typeof alt?.reply === 'string' ? alt.reply.trim() : '',
              mood: isMood(alt?.mood) ? alt.mood : 'intrigued',
              toneTag: typeof alt?.toneTag === 'string' ? alt.toneTag.trim().slice(0, 32) : '',
            }))
            .filter((alt) => Boolean(alt.reply))
            .slice(0, 2)
        : [];

      res.json({ alternatives });
    } catch (error: unknown) {
      const errObj = error as { message?: string };
      console.error('NOVERA /api/chat-alternatives error:', errObj?.message || error);
      res.status(500).json({ alternatives: [] });
    }
  });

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

      const history = Array.isArray(body.history) ? body.history.slice(-18) : [];
      const includeChoices = body.includeChoices !== false;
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

      const schemaProperties: Record<string, unknown> = {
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
      };

      const requiredFields = ['detectedUserLanguage', 'replyLanguage', 'mood', 'reply'];

      if (includeChoices) {
        schemaProperties.alternatives = {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              mood: { type: 'string', enum: [...MOOD_VALUES] },
              toneTag: { type: 'string' },
            },
            required: ['reply', 'mood', 'toneTag'],
          },
        };
        requiredFields.push('alternatives');
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: promptInput,
        system_instruction: buildChatSystemInstruction({
          ...body,
          replyLanguageMode,
          detectedHint,
        }),
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: schemaProperties,
            required: requiredFields,
          },
        },
        store: false,
      });

      const parsed = safeParseJson<{
        detectedUserLanguage?: string;
        replyLanguage?: string;
        mood?: string;
        reply?: string;
        alternatives?: Array<{ reply?: string; mood?: string; toneTag?: string }>;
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

      const cleanAlts = Array.isArray(parsed.alternatives)
        ? parsed.alternatives
            .map((alt) => ({
              content: typeof alt?.reply === 'string' ? alt.reply.trim() : '',
              language: finalReplyLang,
              mood: isMood(alt?.mood) ? alt.mood : finalMood,
              toneTag: typeof alt?.toneTag === 'string' ? alt.toneTag.trim().slice(0, 32) : '',
            }))
            .filter((alt) => Boolean(alt.content))
            .slice(0, 3)
        : [];

      const alternatives =
        cleanAlts.length > 0
          ? cleanAlts
          : [{ content: replyText, language: finalReplyLang, mood: finalMood, toneTag: '' }];

      res.json({
        reply: replyText,
        detectedUserLanguage: finalDetected,
        replyLanguage: finalReplyLang,
        mood: finalMood,
        alternatives,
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
        model: 'gemini-3.5-flash-lite',
        input: `Message from ${body.characterName || 'character'}:\n"""\n${body.text.trim()}\n"""\n\nTarget language: ${targetName}`,
        system_instruction: `You are translating character dialogue for NOVERA.
Give a NATURAL, clear translation in ${targetName} (if Arabic, use fluent Modern Standard Arabic / الفصحى without dialect slang; if English, use very easy, simple everyday words and short clear sentences), keeping *actions* and "dialogue" formatting, plus a short 1-sentence note explaining the feeling or mood in simple words.`,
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
        model: 'gemini-3.5-flash-lite',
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

  app.post('/api/chat-drafts', async (req, res) => {
    try {
      const body = req.body as {
        spaceTitle?: string;
        targetLanguage?: SupportedLang;
        tone?: 'warm' | 'clear' | 'concise';
        seedDraft?: string;
        recentMessages?: Array<{ sender: string; text: string }>;
      };

      const targetLang: SupportedLang = isLang(body?.targetLanguage) ? body.targetLanguage : 'ar';
      const targetName = LANG_NAMES[targetLang];

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const recentLines = Array.isArray(body?.recentMessages)
        ? body.recentMessages
            .slice(-12)
            .map((m) => `${String(m.sender || 'Member').slice(0, 60)}: ${String(m.text || '').slice(0, 350)}`)
            .join('\n')
        : '';

      const seedNote = body?.seedDraft?.trim()
        ? `User's rough idea or current draft:\n"""\n${body.seedDraft.trim().slice(0, 500)}\n"""`
        : 'The user did not type a draft yet—suggest natural replies fitting the latest messages in the space.';

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: `Google Chat Space: "${(body?.spaceTitle || 'Workspace').slice(0, 100)}"\nTarget reply language: ${targetName}\nPreferred tone: ${body?.tone || 'warm'}\n\nRecent messages:\n${recentLines || '(No prior messages yet)'}\n\n${seedNote}`,
        system_instruction: `You help the user write 3 distinct, natural reply alternatives for a real Google Chat message.
STRICT LANGUAGE RULES:
- Reply strictly in ${targetName} (code: "${targetLang}").
- If "${targetLang}" is "ar": write EXCLUSIVELY in fluent, clear, polite Modern Standard Arabic (اللغة العربية الفصحى الواضحة والسلسة) with ZERO colloquial slang.
- If "${targetLang}" is "en": write EXCLUSIVELY in easy, clear, everyday English (simple common words, short natural sentences, A2–B1 level — no rare or difficult words).
- Offer 3 genuinely different options (1: warm & expressive, 2: clear & direct, 3: short & polite/action-oriented).
- Keep each draft clean plain text ready to review and send (no markdown headers, no numbering prefixes).`,
        generation_config: {
          thinking_level: 'low',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              drafts: {
                type: 'array',
                items: { type: 'string' },
              },
            },
            required: ['drafts'],
          },
        },
        store: false,
      });

      const parsed = safeParseJson<{ drafts?: string[] }>(interaction.output_text, {});
      const drafts = Array.isArray(parsed.drafts)
        ? parsed.drafts.map((d) => String(d).trim()).filter(Boolean).slice(0, 4)
        : [];

      if (drafts.length === 0) {
        res.status(502).json({ error: 'Could not generate reply drafts right now.' });
        return;
      }

      res.json({ drafts });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('NOVERA /api/chat-drafts error:', errObj?.message || error);
      res.status(500).json({
        error: errObj?.message || 'Failed to generate reply drafts.',
      });
    }
  });

  app.post('/api/generate-character-intro', async (req, res) => {
    try {
      const body = req.body as {
        name?: unknown;
        story?: unknown;
        universe?: unknown;
        category?: unknown;
        targetLanguage?: unknown;
      };

      const cleanName = typeof body?.name === 'string' ? body.name.trim().slice(0, 120) : '';
      const cleanStory = typeof body?.story === 'string' ? body.story.trim().slice(0, 6500) : '';
      const cleanUniverse =
        typeof body?.universe === 'string' ? body.universe.trim().slice(0, 40) : 'realistic';
      const cleanCategory =
        typeof body?.category === 'string' ? body.category.trim().slice(0, 40) : 'cold';
      const targetLang: SupportedLang = isLang(body?.targetLanguage) ? body.targetLanguage : 'ar';
      const targetName = LANG_NAMES[targetLang];

      if (!cleanName) {
        res.status(400).json({ error: 'Character name is required.' });
        return;
      }

      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error: 'GEMINI_API_KEY is not configured on the server.',
        });
        return;
      }

      const interaction = await ai.interactions.create({
        model: 'gemini-3.5-flash-lite',
        input: `Character Name: ${cleanName}
Universe: ${cleanUniverse}
Archetype: ${cleanCategory}
Target Output Language: ${targetName}

Character Story / Memory written by creator:
"""
${cleanStory || `${cleanName} in a gripping ${cleanUniverse} story with intense emotional chemistry.`}
"""`,
        system_instruction: `You turn a user's character name and story/lore into an unforgettable, deeply immersive character opening inside NOVERA.
STRICT RULES:
- Output EVERYTHING in ${targetName} (code: "${targetLang}").
- If "${targetLang}" is "ar": write EXCLUSIVELY in vivid, eloquent, dramatic Modern Standard Arabic (اللغة العربية الفصحى السلسة والتعبيرية) with ZERO colloquial dialect slang.
- If "${targetLang}" is "en": write in natural, clear, easy everyday English.
- "firstMessage": Write a captivating, emotionally intense opening scene & first line spoken by "${cleanName}" (combining *vivid action/atmosphere beats* in single asterisks with "intense spoken dialogue" in double quotes, 2-4 sentences). Anchor it directly in the exact names, obsessions, secrets, and events from the user's story! Never write generic customer-service greetings.
- "role": Short compelling 1-line subtitle describing who ${cleanName} is (under 90 chars).
- "personality": Vivid 1-2 sentence temperament summary drawn directly from the story.
- "scenario": Concise 1-2 sentence opening scene setup drawn from the story.`,
        generation_config: {
          thinking_level: 'minimal',
        },
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              firstMessage: { type: 'string' },
              role: { type: 'string' },
              personality: { type: 'string' },
              scenario: { type: 'string' },
            },
            required: ['firstMessage', 'role', 'personality', 'scenario'],
          },
        },
        store: false,
      });

      const parsed = safeParseJson<{
        firstMessage?: string;
        role?: string;
        personality?: string;
        scenario?: string;
      }>(interaction.output_text, {});

      const firstMessage = parsed.firstMessage?.trim() || '';
      if (!firstMessage) {
        res.status(502).json({ error: 'Could not generate character intro right now.' });
        return;
      }

      res.json({
        firstMessage,
        role: parsed.role?.trim() || '',
        personality: parsed.personality?.trim() || '',
        scenario: parsed.scenario?.trim() || '',
      });
    } catch (error: unknown) {
      const errObj = error as { status?: number; message?: string };
      console.error('NOVERA /api/generate-character-intro error:', errObj?.message || error);
      res.status(500).json({
        error: errObj?.message || 'Failed to generate character intro.',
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
      server: { middlewareMode: true, hmr: false, ws: false },
      appType: 'spa',
      plugins: [
        {
          name: 'novera-disable-hmr-websocket',
          transform(code, id) {
            const normalizedId = id.split('?')[0].replace(/\\/g, '/');
            if (normalizedId.endsWith('/vite/dist/client/client.mjs')) {
              return code
                .replace(
                  'transport.connect(createHMRHandler(handleMessage));',
                  '/* HMR WebSocket disabled */',
                )
                .replace('ws.send(JSON.stringify(data));', 'ws?.send(JSON.stringify(data));');
            }
          },
        },
      ],
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NOVERA server listening on http://localhost:${PORT}`);
  });
}

createServer();

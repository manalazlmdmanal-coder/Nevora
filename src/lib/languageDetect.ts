import type {
  DetectionResult,
  LanguageMetadata,
  SupportedLanguage,
  TextDirection,
} from '../types/novera';

export const SUPPORTED_LANGUAGES: LanguageMetadata[] = [
  { code: 'ar', nativeName: 'العربية', shortLabel: 'AR', dir: 'rtl', locale: 'ar-SA' },
  { code: 'en', nativeName: 'English', shortLabel: 'EN', dir: 'ltr', locale: 'en-US' },
  { code: 'fr', nativeName: 'Français', shortLabel: 'FR', dir: 'ltr', locale: 'fr-FR' },
  { code: 'es', nativeName: 'Español', shortLabel: 'ES', dir: 'ltr', locale: 'es-ES' },
  { code: 'ko', nativeName: '한국어', shortLabel: 'KO', dir: 'ltr', locale: 'ko-KR' },
  { code: 'ja', nativeName: '日本語', shortLabel: 'JA', dir: 'ltr', locale: 'ja-JP' },
  { code: 'zh', nativeName: '中文', shortLabel: 'ZH', dir: 'ltr', locale: 'zh-CN' },
];

export const LANGUAGE_MAP: Record<SupportedLanguage, LanguageMetadata> = SUPPORTED_LANGUAGES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<SupportedLanguage, LanguageMetadata>
);

export function getLanguageMeta(code: SupportedLanguage): LanguageMetadata {
  return LANGUAGE_MAP[code] ?? LANGUAGE_MAP.en;
}

export function getDirectionForLanguage(code: SupportedLanguage): TextDirection {
  return code === 'ar' ? 'rtl' : 'ltr';
}

export function isSupportedLanguage(value: unknown): value is SupportedLanguage {
  return (
    typeof value === 'string' &&
    (value === 'ar' ||
      value === 'en' ||
      value === 'fr' ||
      value === 'es' ||
      value === 'ko' ||
      value === 'ja' ||
      value === 'zh')
  );
}

const FRENCH_STOPWORDS = new Set([
  'je', 'tu', 'il', 'elle', 'nous', 'vous', 'ils', 'elles', 'le', 'la', 'les', 'un', 'une',
  'des', 'du', 'de', 'et', 'est', 'sont', 'suis', 'pas', 'ne', 'plus', 'que', 'qui', 'quoi',
  'dans', 'pour', 'sur', 'avec', 'sans', 'mais', 'donc', 'ou', 'où', 'car', 'comme', 'tout',
  'cette', 'cet', 'ces', 'mon', 'ton', 'son', 'ma', 'ta', 'sa', 'mes', 'tes', 'ses', 'bonjour',
  'bonsoir', 'salut', 'merci', 'oui', 'non', 'comment', 'pourquoi', 'parce', 'quand', 'voudrais',
  'peux', 'puis', 'avez', 'avoir', 'être', 'fait', 'faire', 'bien', 'très', 'aussi', 'encore',
  'vraiment', 'parler', 'histoire', 'langue', 'temps', 'jour', 'nuit', 'petit', 'grande', 'chez',
  'aux', 'ce', 'se', 'au', 'là', 'c', 'j', 'l', 'd', 'n', 'qu', 'aujourd', 'hui', 'demain',
]);

const SPANISH_STOPWORDS = new Set([
  'yo', 'tú', 'él', 'ella', 'nosotros', 'vosotros', 'ellos', 'ellas', 'el', 'la', 'los', 'las',
  'un', 'una', 'unos', 'unas', 'del', 'de', 'y', 'o', 'es', 'son', 'estoy', 'está', 'están',
  'soy', 'eres', 'no', 'sí', 'que', 'qué', 'quien', 'quién', 'cómo', 'como', 'dónde', 'donde',
  'cuándo', 'cuando', 'por', 'para', 'con', 'sin', 'sobre', 'pero', 'porque', 'aunque', 'muy',
  'más', 'menos', 'todo', 'todos', 'esta', 'este', 'estos', 'estas', 'mi', 'tu', 'su', 'mis',
  'tus', 'sus', 'hola', 'buenos', 'buenas', 'gracias', 'quiero', 'puedo', 'tengo', 'hacer',
  'hablar', 'también', 'siempre', 'nunca', 'ahora', 'hoy', 'mañana', 'ayer', 'historia', 'idioma',
  'vida', 'tiempo', 'día', 'noche', 'bien', 'mal', 'casa', 'aquí', 'allí', 'algo', 'nada', 'mí',
  'me', 'te', 'se', 'nos', 'al', 'en', 'entre', 'desde', 'hasta', 'hacia', 'cuéntame', 'dime',
]);

const ENGLISH_STOPWORDS = new Set([
  'the', 'be', 'to', 'of', 'and', 'a', 'in', 'that', 'have', 'i', 'it', 'for', 'not', 'on',
  'with', 'he', 'as', 'you', 'do', 'at', 'this', 'but', 'his', 'by', 'from', 'they', 'we', 'say',
  'her', 'she', 'or', 'an', 'will', 'my', 'one', 'all', 'would', 'there', 'their', 'what', 'so',
  'up', 'out', 'if', 'about', 'who', 'get', 'which', 'go', 'me', 'when', 'make', 'can', 'like',
  'time', 'just', 'him', 'know', 'take', 'into', 'your', 'good', 'some', 'could', 'them', 'see',
  'other', 'than', 'then', 'now', 'only', 'come', 'its', 'over', 'think', 'also', 'back', 'after',
  'use', 'two', 'how', 'our', 'first', 'well', 'way', 'even', 'new', 'want', 'because', 'any',
  'hello', 'hi', 'hey', 'thanks', 'thank', 'please', 'yes', 'yeah', 'story', 'tell', 'talk',
  'morning', 'evening', 'tonight', 'today', 'yesterday', 'tomorrow', 'feeling', 'remember', 'are',
  'is', 'was', 'were', 'am', 'been', 'being', 'does', 'did', 'has', 'had', 'should', 'really',
]);

const FRENCH_CHARS_REGEX = /[àâæçéèêëîïôœùûüÿ]/gi;
const SPANISH_CHARS_REGEX = /[áéíñóúü¿¡]/gi;

/**
 * Fast, deterministic client-side language detector used for:
 * 1) Real-time composer direction & live detection preview as the user types.
 * 2) Per-message script direction (RTL vs LTR) independent of app UI direction.
 * 3) Immediate fallback hints forwarded to the server Gemini interaction.
 */
export function detectTextLanguage(
  rawText: string,
  fallback: SupportedLanguage = 'en'
): DetectionResult {
  const text = rawText.trim();
  if (!text) {
    return {
      code: fallback,
      dir: getDirectionForLanguage(fallback),
      confidence: 'low',
      isMixed: false,
    };
  }

  let arCount = 0;
  let koCount = 0;
  let kanaCount = 0;
  let hanCount = 0;
  let latinCount = 0;

  for (const char of text) {
    const code = char.codePointAt(0);
    if (!code) continue;

    if (
      (code >= 0x0600 && code <= 0x06ff) ||
      (code >= 0x0750 && code <= 0x077f) ||
      (code >= 0x08a0 && code <= 0x08ff) ||
      (code >= 0xfb50 && code <= 0xfdff) ||
      (code >= 0xfe70 && code <= 0xfeff)
    ) {
      arCount += 1;
    } else if (
      (code >= 0xac00 && code <= 0xd7af) ||
      (code >= 0x1100 && code <= 0x11ff) ||
      (code >= 0x3130 && code <= 0x318f)
    ) {
      koCount += 1;
    } else if (
      (code >= 0x3040 && code <= 0x309f) ||
      (code >= 0x30a0 && code <= 0x30ff) ||
      (code >= 0x31f0 && code <= 0x31ff)
    ) {
      kanaCount += 1;
    } else if (
      (code >= 0x4e00 && code <= 0x9fff) ||
      (code >= 0x3400 && code <= 0x4dbf)
    ) {
      hanCount += 1;
    } else if (
      (code >= 0x0041 && code <= 0x005a) ||
      (code >= 0x0061 && code <= 0x007a) ||
      (code >= 0x00c0 && code <= 0x024f)
    ) {
      latinCount += 1;
    }
  }

  // Japanese uses Kana + Han together
  const jaCount = kanaCount > 0 ? kanaCount * 2 + hanCount : 0;
  const zhCount = kanaCount === 0 ? hanCount : 0;

  const rawScores: Array<{ code: SupportedLanguage; count: number }> = [
    { code: 'ar', count: arCount },
    { code: 'ko', count: koCount },
    { code: 'ja', count: jaCount },
    { code: 'zh', count: zhCount },
    { code: 'en', count: latinCount }, // resolved below among en/fr/es
  ];
  const scores = rawScores.sort((a, b) => b.count - a.count);

  const totalLetters = arCount + koCount + kanaCount + hanCount + latinCount;
  if (totalLetters === 0) {
    return {
      code: fallback,
      dir: getDirectionForLanguage(fallback),
      confidence: 'low',
      isMixed: false,
    };
  }

  const top = scores[0];
  const second = scores[1];
  const isMixed = second && second.count >= 2 && second.count / totalLetters >= 0.18;

  if (top.code !== 'en' && top.count > 0) {
    const ratio = top.count / totalLetters;
    return {
      code: top.code,
      dir: getDirectionForLanguage(top.code),
      confidence: top.count >= 3 || ratio > 0.65 ? 'high' : 'medium',
      isMixed: Boolean(isMixed),
      secondaryCode: isMixed ? second.code : undefined,
    };
  }

  // Distinguish Latin-script languages: French, Spanish, English
  const lower = text.toLowerCase();
  const tokens = lower.match(/[a-zà-ÿñ']+|\b\w+\b/gi) ?? [];
  const words = tokens
    .flatMap((t) => t.split("'"))
    .filter((w) => w.length > 0);

  let frScore = (text.match(FRENCH_CHARS_REGEX)?.length ?? 0) * 1.4;
  let esScore = (text.match(SPANISH_CHARS_REGEX)?.length ?? 0) * 1.6;
  let enScore = 0;

  // Strong unique markers
  if (/[¿¡ñ]/i.test(text)) esScore += 4;
  if (/[œæçèêëîïôùû]/i.test(text)) frScore += 3.5;
  if (/\b(c'est|j'ai|qu'est|d'un|d'une|l'art|n'est|m'appelle|j'aimerais|s'il)\b/i.test(lower)) {
    frScore += 4;
  }
  if (/\b(i'm|don't|can't|won't|it's|that's|you're|we're|i'd|i've|what's)\b/i.test(lower)) {
    enScore += 4;
  }

  for (const w of words) {
    if (FRENCH_STOPWORDS.has(w)) frScore += 1.5;
    if (SPANISH_STOPWORDS.has(w)) esScore += 1.5;
    if (ENGLISH_STOPWORDS.has(w)) enScore += 1.4;
  }

  const rawLatinRanked: Array<{ code: SupportedLanguage; score: number }> = [
    { code: 'fr', score: frScore },
    { code: 'es', score: esScore },
    { code: 'en', score: enScore },
  ];
  const latinRanked = rawLatinRanked.sort((a, b) => b.score - a.score);

  const winner = latinRanked[0];
  const runnerUp = latinRanked[1];

  if (winner.score === 0) {
    const chosen: SupportedLanguage =
      fallback === 'fr' || fallback === 'es' || fallback === 'en' ? fallback : 'en';
    return {
      code: chosen,
      dir: 'ltr',
      confidence: 'low',
      isMixed: Boolean(isMixed),
      secondaryCode: isMixed ? second?.code : undefined,
    };
  }

  const margin = winner.score - runnerUp.score;
  const confidence: 'high' | 'medium' | 'low' =
    margin >= 3 ? 'high' : margin >= 1.2 ? 'medium' : 'low';

  return {
    code: winner.code,
    dir: 'ltr',
    confidence,
    isMixed: Boolean(isMixed),
    secondaryCode: isMixed ? second?.code : undefined,
  };
}

/**
 * Computes script direction directly for rendering mixed-direction paragraphs.
 */
export function getTextDirection(text: string, fallback: TextDirection = 'ltr'): TextDirection {
  const result = detectTextLanguage(text, fallback === 'rtl' ? 'ar' : 'en');
  if (result.confidence === 'low' && text.trim().length < 2) {
    return fallback;
  }
  return result.dir;
}

export function formatMessageTime(isoDate: string, locale: string): string {
  try {
    const date = new Date(isoDate);
    return new Intl.DateTimeFormat(locale, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '';
  }
}

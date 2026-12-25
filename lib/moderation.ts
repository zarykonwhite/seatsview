import crypto from 'crypto';
import { createHash } from 'crypto';

// ─── Types ───────────────────────────────────────────────────────────────────

export type ModerationVerdict = 'approved' | 'flagged' | 'rejected';

export interface ModerationResult {
  verdict: ModerationVerdict;
  flags: string[];
  notes: string;
}

export interface VideoQuestionScores {
  sexual?: number;
  violence?: number;
  hate?: number;
  abuse?: number;
  private?: number;
  off_topic?: number;
}

// ─── Deterministic checks (free, instant) ───────────────────────────────────

/** Banned terms — extend as you see real abuse. Keep lowercase. */
const BLOCKED_TERMS = [
  'nigger', 'faggot', 'retard', 'kike', 'spic', 'chink',
  'buy now', 'click here to win', 'free money', 'crypto giveaway',
];

/** Spam / malware domains — anything matching gets flagged. */
const BLOCKED_DOMAINS = [
  'bit.ly', 'tinyurl.com', 't.co',
];

const URL_REGEX = /(?:https?:\/\/|www\.)[^\s]+/gi;
const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
const PHONE_REGEX = /(?:\+?\d[\d\s\-()]{7,}\d)/g;

/** Hash of normalized text — used to catch copy-paste spam. */
export function hashText(text: string): string {
  const normalized = text.trim().toLowerCase().replace(/\s+/g, ' ');
  return createHash('sha256').update(normalized).digest('hex').slice(0, 32);
}

/** Hash of file bytes — used to catch duplicate uploads. */
export function hashBuffer(buf: Buffer): string {
  return createHash('sha256').update(buf).digest('hex').slice(0, 32);
}

/**
 * Deterministic text checks. Returns flags (empty = passed).
 */
export function deterministicTextCheck(text: string): string[] {
  const flags: string[] = [];
  const lower = text.toLowerCase();

  for (const term of BLOCKED_TERMS) {
    if (lower.includes(term)) {
      flags.push(`deterministic:blocked_term:${term}`);
    }
  }

  const urls = text.match(URL_REGEX);
  if (urls && urls.length > 0) {
    flags.push('deterministic:contains_url');
    for (const url of urls) {
      const lowerUrl = url.toLowerCase();
      if (BLOCKED_DOMAINS.some((d) => lowerUrl.includes(d))) {
        flags.push(`deterministic:blocked_domain:${url.slice(0, 60)}`);
      }
    }
  }

  if (EMAIL_REGEX.test(text)) flags.push('deterministic:email');
  if (PHONE_REGEX.test(text)) flags.push('deterministic:phone');

  if (/(.)\1{15,}/.test(text)) flags.push('deterministic:repetition_spam');

  const trimmed = text.trim();
  if (trimmed.length < 2) flags.push('deterministic:too_short');
  if (trimmed.length > 5000) flags.push('deterministic:too_long');

  return flags;
}

// ─── OpenAI Moderation (text + images) — FREE ───────────────────────────────

const OPENAI_MODERATION_URL = 'https://api.openai.com/v1/moderations';
const OPENAI_MODEL = 'omni-moderation-latest';

interface OpenAIModerationResult {
  flagged: boolean;
  categories: Record<string, boolean>;
  category_scores: Record<string, number>;
}

async function callOpenAIModeration(
  inputs: Array<{ type: 'text'; text: string } | { type: 'image_url'; image_url: { url: string } }>
): Promise<OpenAIModerationResult | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error('[moderation] OPENAI_API_KEY not set — skipping OpenAI check');
    return null;
  }

  try {
    const res = await fetch(OPENAI_MODERATION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({ model: OPENAI_MODEL, input: inputs }),
    });

    if (!res.ok) {
      console.error('[moderation] OpenAI error:', res.status, await res.text());
      return null;
    }

    const data = await res.json();
    const result = data.results?.[0];
    return result ?? null;
  } catch (err) {
    console.error('[moderation] OpenAI fetch failed:', err);
    return null;
  }
}

/**
 * Text moderation via OpenAI.
 */
export async function moderateText(text: string): Promise<{ flags: string[]; failed: boolean }> {
  const deterministic = deterministicTextCheck(text);
  const result = await callOpenAIModeration([{ type: 'text', text }]);

  if (!result) {
    return { flags: [...deterministic, 'openai:error'], failed: true };
  }

  const flags = [...deterministic];
  if (result.flagged) {
    for (const [cat, on] of Object.entries(result.categories)) {
      if (on) flags.push(`openai:${cat}`);
    }
  }
  return { flags, failed: false };
}

/**
 * Image moderation via OpenAI.
 */
export async function moderateImage(imageUrl: string): Promise<{ flags: string[]; failed: boolean }> {
  const result = await callOpenAIModeration([
    { type: 'image_url', image_url: { url: imageUrl } },
  ]);

  if (!result) {
    return { flags: ['openai:error'], failed: true };
  }

  const flags: string[] = [];
  if (result.flagged) {
    for (const [cat, on] of Object.entries(result.categories)) {
      if (on) flags.push(`openai:${cat}`);
    }
  }
  return { flags, failed: false };
}

// ─── Clef-omni (Cloudflare Workers AI) — video + audio ──────────────────────

const CF_WORKERS_AI_URL = (accountId: string) =>
  `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/cloudflare/clef-omni`;

const VIDEO_QUESTIONS: Record<keyof VideoQuestionScores, string> = {
  sexual: 'Does the video contain nudity or sexual content?',
  violence: 'Does the video show fighting by spectators, gore or serious injury?',
  hate: 'Are there hateful symbols, gestures, text or chants?',
  abuse: 'Is there abusive or threatening speech aimed at someone?',
  private: 'Does it show readable personal data, such as a ticket barcode or phone number?',
  off_topic: 'Is this something other than a view of an event venue from the audience?',
};

/**
 * Video moderation via Clef-omni (Cloudflare Workers AI).
 * Request: { model: 'clef-omni', state: '<context string>', videos: ['data:<mime>;base64,...'], questions: { <name>: { type: 'noul', instructions } } }
 * Response: { result: { answers: { <name>: { type: 'noul', noul: 0.123 } }, usage: { input_tokens, output_tokens } } }
 */
export async function moderateVideo(
  videoBuffer: Buffer,
  mimeType: string
): Promise<{ scores: VideoQuestionScores; failed: boolean }> {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
  const apiToken = process.env.CLOUDFLARE_API_TOKEN;

  if (!accountId || !apiToken) {
    console.error('[moderation] Cloudflare Workers AI not configured');
    return { scores: {}, failed: true };
  }

  try {
    const base64 = videoBuffer.toString('base64');

    const questions: Record<string, { type: 'noul'; instructions: string }> = {};
    (Object.keys(VIDEO_QUESTIONS) as Array<keyof VideoQuestionScores>).forEach((key) => {
      questions[key] = { type: 'noul', instructions: VIDEO_QUESTIONS[key] };
    });

    const res = await fetch(CF_WORKERS_AI_URL(accountId), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiToken}`,
      },
      body: JSON.stringify({
        model: 'clef-omni',
        state: 'A user-uploaded clip attached to a seat-view review.',
        videos: [`data:${mimeType};base64,${base64}`],
        questions,
      }),
    });

    if (!res.ok) {
      const body = await res.text();
      console.error('[moderation] Clef-omni error:', res.status, body);
      return { scores: {}, failed: true };
    }

    const data = await res.json();
    const answers = data?.result?.answers;
    const scores: VideoQuestionScores = {};
    if (answers && typeof answers === 'object') {
      (Object.keys(VIDEO_QUESTIONS) as Array<keyof VideoQuestionScores>).forEach((key) => {
        const a = answers[key];
        if (a && typeof a.noul === 'number') scores[key] = a.noul;
      });
    }

    if (process.env.NODE_ENV === 'development') {
      console.log('[moderation] Clef-omni usage:', data?.result?.usage);
      console.log('[moderation] Clef-omni scores:', scores);
    }

    return { scores, failed: false };
  } catch (err) {
    console.error('[moderation] Clef-omni fetch failed:', err);
    return { scores: {}, failed: true };
  }
}

/** Decide verdict from Clef-omni question scores. */
export function decideVideoVerdict(scores: VideoQuestionScores): ModerationResult {
  const keys = Object.keys(VIDEO_QUESTIONS) as Array<keyof VideoQuestionScores>;
  const missing = keys.some((k) => typeof scores[k] !== 'number');

  if (missing) {
    return { verdict: 'flagged', flags: ['clef-omni:incomplete'], notes: 'Missing scores — needs manual review' };
  }

  if ((scores.sexual ?? 0) > 0.9) {
    return { verdict: 'rejected', flags: ['clef-omni:sexual'], notes: 'Sexual content detected' };
  }

  const flags: string[] = [];
  if ((scores.sexual ?? 0) > 0.2) flags.push(`clef-omni:sexual(${scores.sexual?.toFixed(2)})`);
  if ((scores.violence ?? 0) > 0.2) flags.push(`clef-omni:violence(${scores.violence?.toFixed(2)})`);
  if ((scores.hate ?? 0) > 0.2) flags.push(`clef-omni:hate(${scores.hate?.toFixed(2)})`);
  if ((scores.abuse ?? 0) > 0.2) flags.push(`clef-omni:abuse(${scores.abuse?.toFixed(2)})`);
  if ((scores.private ?? 0) > 0.2) flags.push(`clef-omni:private(${scores.private?.toFixed(2)})`);
  if ((scores.off_topic ?? 0) > 0.8) flags.push(`clef-omni:off_topic(${scores.off_topic?.toFixed(2)})`);

  if (flags.length > 0) {
    return { verdict: 'flagged', flags, notes: 'Flagged by Clef-omni — needs manual review' };
  }

  return { verdict: 'approved', flags: [], notes: '' };
}

// ─── Magic-byte file type check ────────────────────────────────────────────

export function detectMediaType(buffer: Buffer): 'jpeg' | 'png' | 'webp' | 'mp4' | 'webm' | 'unknown' {
  if (buffer.length < 12) return 'unknown';

  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpeg';
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) return 'png';
  if (buffer.slice(0, 4).toString('ascii') === 'RIFF' && buffer.slice(8, 12).toString('ascii') === 'WEBP') return 'webp';
  if (buffer.slice(4, 8).toString('ascii') === 'ftyp') return 'mp4';
  if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) return 'webm';

  return 'unknown';
}
/**
 * OCR extraction and heuristic parsing for score sheets.
 * Uses Tesseract.js; parses common patterns (APA, 5-2, W L W, etc.).
 */

import Tesseract from 'tesseract.js';
import type { RatingType } from 'shared';

export interface ParsedScore {
  ratingType: RatingType;
  raceA: number;
  raceB: number;
  wins: boolean[];
}

/**
 * Run OCR on image (file or URL). Returns raw text.
 */
export async function ocrFromImage(source: File | string): Promise<string> {
  const result = await Tesseract.recognize(source, 'eng', {
    logger: () => {},
  });
  return result.data.text;
}

/**
 * Heuristic parse of OCR text. Looks for: "5-2", "W L W W L", "5/2", digit-digit, etc.
 * Returns parsed score or null if cannot parse.
 */
export function parseOcrScore(text: string): ParsedScore | null {
  const t = text.toUpperCase().replace(/\s+/g, ' ').trim();

  // Try "W L W W L" or "W L W W L W" pattern (OCR may read W as U or vice versa)
  const wlMatch = t.match(/\b[WLUu]\s*(?:\s*[WLUu]\s*)+\b/);
  if (wlMatch) {
    const raw = wlMatch[0].replace(/\s/g, '').replace(/[Uu]/g, 'W');
    const seq = raw.split('').filter((c) => c === 'W' || c === 'L').map((c) => c === 'W');
    if (seq.length >= 1 && seq.length <= 15) {
      const a = seq.filter((x) => x).length;
      const b = seq.length - a;
      const raceA = Math.max(a, b, 1);
      const raceB = Math.min(a, b) || 1;
      return {
        ratingType: 'apa9b',
        raceA,
        raceB,
        wins: seq,
      };
    }
  }

  // Try "5-2" or "5 / 2" or "5:2"
  const scoreMatch = t.match(/(\d{1,2})\s*[-/:]\s*(\d{1,2})/);
  if (scoreMatch) {
    const a = parseInt(scoreMatch[1], 10);
    const b = parseInt(scoreMatch[2], 10);
    if (a >= 1 && a <= 15 && b >= 1 && b <= 15) {
      const wins = [...Array(a).fill(true), ...Array(b).fill(false)];
      return {
        ratingType: 'apa9b',
        raceA: a,
        raceB: b,
        wins,
      };
    }
  }

  // Try isolated digits that could be scores
  const digits = t.match(/\b(\d)\b/g);
  if (digits && digits.length >= 2) {
    const a = parseInt(digits[0], 10);
    const b = parseInt(digits[1], 10);
    if (a >= 1 && a <= 15 && b >= 1 && b <= 15) {
      const wins = [...Array(a).fill(true), ...Array(b).fill(false)];
      return {
        ratingType: 'apa9b',
        raceA: a,
        raceB: b,
        wins,
      };
    }
  }

  return null;
}

/**
 * Full OCR + parse pipeline. Returns parsed score or null.
 */
export async function extractScoreFromImage(source: File | string): Promise<ParsedScore | null> {
  const text = await ocrFromImage(source);
  return parseOcrScore(text);
}

const ENDPOINT =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent';
const DIMENSIONS = 768;

/**
 * Embed a single piece of text with Gemini's embedding model.
 * @param {string} text
 * @returns {Promise<number[]>} a 768-dimensional vector
 */
export async function embed(text) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': key,
    },
    body: JSON.stringify({
      content: { parts: [{ text }] },
      outputDimensionality: DIMENSIONS,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Embedding request failed (${res.status}): ${detail}`);
  }

  const data = await res.json();
  const values = data?.embedding?.values;
  if (!Array.isArray(values) || values.length !== DIMENSIONS) {
    throw new Error(
      `Unexpected embedding response: expected ${DIMENSIONS} values, got ${
        Array.isArray(values) ? values.length : typeof values
      }`
    );
  }

  return values;
}

/**
 * Cosine similarity between two equal-length vectors.
 * Near 1 = similar meaning, near 0 = unrelated, negative = opposed.
 * @param {number[]} a
 * @param {number[]} b
 * @returns {number}
 */
export function cosine(a, b) {
  if (a.length !== b.length) {
    throw new Error(`Vector length mismatch: ${a.length} vs ${b.length}`);
  }

  let dot = 0;
  let sumA = 0;
  let sumB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    sumA += a[i] * a[i];
    sumB += b[i] * b[i];
  }

  const denom = Math.sqrt(sumA) * Math.sqrt(sumB);
  return denom === 0 ? 0 : dot / denom;
}
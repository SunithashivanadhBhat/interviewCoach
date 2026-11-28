
const MODEL = process.env.GROQ_MODEL;

export async function chat(messages) {
  const key = process.env.GROQ_API_KEY;
  if (!key) {
    throw new Error('GROQ_API_KEY is not set');
  }

  const res = await fetch(process.env.GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({ model: MODEL, messages }),
  });

  if (res.status === 429) {
    const retryAfter = res.headers.get('retry-after');
    throw new Error(
      'Groq rate limit hit (429)' +
        (retryAfter ? `; retry after ${retryAfter}s` : '')
    );
  }

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Groq API error ${res.status}: ${text}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}
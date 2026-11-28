import 'dotenv/config';
import { chat } from '../src/llm.js';
import { embed, cosine } from '../src/embedings.js';

// 1) Chat: ask one question and print the answer.
const question = 'What is RAG in one sentence?';
const answer = await chat([{ role: 'user', content: question }]);
console.log(`Q: ${question}`);
console.log(`A: ${answer}\n`);

// 2) Embeddings: two sentences with the same meaning, one unrelated.
const sentences = {
  a: 'How do I build a REST API with Node.js?',
  b: 'Steps for creating backend services using Express.',
  c: 'My favorite way to bake sourdough bread at home.',
};

const [va, vb, vc] = await Promise.all([
  embed(sentences.a),
  embed(sentences.b),
  embed(sentences.c),
]);

console.log('Sentences:');
for (const [k, s] of Object.entries(sentences)) console.log(`  ${k}: ${s}`);

console.log('\nCosine similarity:');
console.log(`  a vs b (same meaning): ${cosine(va, vb).toFixed(4)}`);
console.log(`  a vs c (unrelated):    ${cosine(va, vc).toFixed(4)}`);
console.log(`  b vs c (unrelated):    ${cosine(vb, vc).toFixed(4)}`);
import 'dotenv/config';
import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { chat } from './llm.js';

const port = Number(process.env.PORT) || 3001;
const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:3000';

const maxBodyBytes = 1_000_000;

function sendJson(response, statusCode, data) {
  response.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

async function readJson(request) {
  let body = '';

  for await (const chunk of request) {
    body += chunk;
    if (Buffer.byteLength(body) > maxBodyBytes) {
      const error = new Error('Request body is too large');
      error.statusCode = 413;
      throw error;
    }
  }

  try {
    return JSON.parse(body);
  } catch {
    const error = new Error('Request body must be valid JSON');
    error.statusCode = 400;
    throw error;
  }
}

export async function handleRequest(request, response, route = request.url) {
  if (request.headers.origin === frontendOrigin) {
    response.setHeader('Access-Control-Allow-Origin', frontendOrigin);
    response.setHeader('Vary', 'Origin');

    if (request.method === 'OPTIONS') {
      response.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      response.setHeader('Access-Control-Allow-Headers', 'Content-Type');
      response.writeHead(204);
      response.end();
      return;
    }
  }

  if (request.method === 'GET' && route === '/api/health') {
    sendJson(response, 200, { status: 'ok' });
    return;
  }

  if (request.method === 'POST' && route === '/api/chat') {
    try {
      const data = await readJson(request);
      if (!data || typeof data !== 'object' || Array.isArray(data)) {
        sendJson(response, 400, { error: 'Request body must be a JSON object' });
        return;
      }

      if (typeof data.message !== 'string' || !data.message.trim()) {
        sendJson(response, 400, { error: 'A non-empty message is required' });
        return;
      }

      const answer = await chat([{ role: 'user', content: data.message.trim() }]);
      sendJson(response, 200, { answer, sources: [] });
    } catch (error) {
      const statusCode = error.statusCode || 502;
      sendJson(response, statusCode, { error: error.message });
    }
    return;
  }

  sendJson(response, 404, { error: 'Not found' });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const server = createServer(handleRequest);
  server.listen(port, () => {
    console.log(`Interview Coach backend listening on http://localhost:${port}`);
  });
}

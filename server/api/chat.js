import { handleRequest } from '../src/main.js';

export default function chat(request, response) {
  return handleRequest(request, response, '/api/chat');
}

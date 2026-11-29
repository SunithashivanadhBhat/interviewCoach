import { handleRequest } from '../src/main.js';

export default function health(request, response) {
  return handleRequest(request, response, '/api/health');
}

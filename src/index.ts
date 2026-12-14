import { createServer } from 'node:http';
import { Orchestrator } from './core/orchestrator.js';

const orchestrator = new Orchestrator();
const port = Number(process.env.PORT ?? 3000);

const server = createServer(async (request, response) => {
  response.setHeader('content-type', 'application/json');
  if (request.method === 'GET' && request.url === '/health') {
    response.end(JSON.stringify(orchestrator.health()));
    return;
  }
  if (request.method === 'POST' && request.url === '/missions') {
    let body = '';
    for await (const chunk of request) body += chunk;
    const input = JSON.parse(body || '{}') as { objective?: string; requestedBy?: string };
    if (!input.objective) { response.statusCode = 400; response.end(JSON.stringify({ error: 'objective is required' })); return; }
    const mission = await orchestrator.run(input.objective, input.requestedBy);
    response.statusCode = mission.sensitive ? 202 : 201;
    response.end(JSON.stringify(mission));
    return;
  }
  response.statusCode = 404;
  response.end(JSON.stringify({ error: 'not found' }));
});

server.listen(port, () => console.log(`MIRO AI listening on :${port}`));

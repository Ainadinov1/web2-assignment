const handlers = require('./handlers');
const { sendError } = require('./utils');

function methodNotAllowed(res, allow) {
  sendError(res, 405, 'Method not allowed', undefined, { Allow: allow });
}

async function route(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const { pathname } = url;
  const method = req.method;

  if (pathname === '/') {
    if (method === 'GET') return handlers.info(req, res);
    return methodNotAllowed(res, 'GET');
  }
  if (pathname === '/api/tasks') {
    if (method === 'GET') return handlers.list(req, res, url);
    if (method === 'POST') return handlers.create(req, res);
    return methodNotAllowed(res, 'GET, POST');
  }
  const match = pathname.match(/^\/api\/tasks\/([^/]+)$/);
  if (match) {
    const id = match[1];
    if (method === 'GET') return handlers.getOne(req, res, id);
    if (method === 'PUT') return handlers.update(req, res, id, false);
    if (method === 'PATCH') return handlers.update(req, res, id, true);
    if (method === 'DELETE') return handlers.remove(req, res, id);
    return methodNotAllowed(res, 'GET, PUT, PATCH, DELETE');
  }
  sendError(res, 404, 'Route not found');
}

module.exports = { route };

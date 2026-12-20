function sendJson(res, status, body, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    ...headers
  });
  res.end(status === 204 ? undefined : JSON.stringify(body));
}

function sendError(res, status, message, details, headers = {}) {
  const error = { status, message };
  if (details !== undefined) error.details = details;
  sendJson(res, status, { error }, headers);
}

async function parseBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return { error: 'Invalid JSON' };
  }
  if (body === null || typeof body !== 'object' || Array.isArray(body)) {
    return { error: 'Body must be a JSON object' };
  }
  return { body };
}

module.exports = { sendJson, sendError, parseBody };

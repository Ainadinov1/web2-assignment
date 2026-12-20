const { randomUUID } = require('crypto');
const { readAll, mutate } = require('./storage');
const { validateTask } = require('./validate');
const { sendJson, sendError, parseBody } = require('./utils');

function info(req, res) {
  sendJson(res, 200, {
    fullName: 'Adilet Ainadinov',
    group: 'SE-2537',
    variant: 0,
    resource: 'Tasks',
    endpoints: [
      'GET /',
      'GET /api/tasks',
      'GET /api/tasks/:id',
      'POST /api/tasks',
      'PUT /api/tasks/:id',
      'PATCH /api/tasks/:id',
      'DELETE /api/tasks/:id'
    ]
  });
}

async function list(req, res, url) {
  let tasks = await readAll();
  if (url.searchParams.has('status')) {
    const status = url.searchParams.get('status').toLowerCase();
    tasks = tasks.filter(task => task.status.toLowerCase() === status);
  }
  sendJson(res, 200, { count: tasks.length, data: tasks });
}

async function getOne(req, res, id) {
  const tasks = await readAll();
  const task = tasks.find(item => item.id === id);
  if (!task) return sendError(res, 404, 'Task not found');
  sendJson(res, 200, { data: task });
}

async function readTask(req, partial = false) {
  const parsed = await parseBody(req);
  if (parsed.error) return { error: parsed.error };
  const { errors, data } = validateTask(parsed.body, partial);
  if (errors.length) return { error: 'Validation failed', details: errors };
  return { data };
}

async function create(req, res) {
  const input = await readTask(req);
  if (input.error) return sendError(res, 400, input.error, input.details);
  const now = new Date().toISOString();
  const task = { id: randomUUID(), ...input.data, createdAt: now, updatedAt: now };
  await mutate(tasks => {
    tasks.push(task);
    return { changed: true };
  });
  sendJson(res, 201, { data: task }, { Location: '/api/tasks/' + task.id });
}

async function update(req, res, id, partial) {
  const result = await mutate(async tasks => {
    const index = tasks.findIndex(task => task.id === id);
    if (index === -1) return { status: 404, error: 'Task not found' };
    const input = await readTask(req, partial);
    if (input.error) return { status: 400, ...input };
    const previous = tasks[index];
    const task = {
      ...(partial ? previous : {}),
      ...input.data,
      id: previous.id,
      createdAt: previous.createdAt,
      updatedAt: new Date().toISOString()
    };
    tasks[index] = task;
    return { changed: true, task };
  });
  if (result.error) return sendError(res, result.status, result.error, result.details);
  sendJson(res, 200, { data: result.task });
}

async function remove(req, res, id) {
  const result = await mutate(tasks => {
    const index = tasks.findIndex(task => task.id === id);
    if (index === -1) return { changed: false };
    tasks.splice(index, 1);
    return { changed: true };
  });
  if (!result.changed) return sendError(res, 404, 'Task not found');
  sendJson(res, 204);
}

module.exports = { info, list, getOne, create, update, remove };

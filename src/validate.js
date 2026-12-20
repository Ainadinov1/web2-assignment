const statuses = ['todo', 'in-progress', 'done'];
const fields = ['title', 'description', 'status', 'dueDate'];
const required = ['title', 'status'];

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }
  const date = new Date(value + 'T00:00:00.000Z');
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

function validateTask(body, partial = false) {
  const errors = [];
  const data = {};
  for (const field of fields) {
    if (!Object.hasOwn(body, field)) {
      if (!partial && required.includes(field)) {
        errors.push(field + ' is required');
      }
      continue;
    }
    const value = body[field];
    if (field === 'title' &&
      (typeof value !== 'string' || value.trim().length === 0 || value.length > 100)) {
      errors.push('title must be a string of 1–100 characters');
    } else if (field === 'description' && typeof value !== 'string') {
      errors.push('description must be a string');
    } else if (field === 'status' && !statuses.includes(value)) {
      errors.push('status must be one of: todo, in-progress, done');
    } else if (field === 'dueDate' && !isValidDate(value)) {
      errors.push('dueDate must be a valid date in YYYY-MM-DD format');
    } else {
      data[field] = value;
    }
  }
  return { errors, data };
}

module.exports = { validateTask };

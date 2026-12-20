const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const dataFile = path.join(__dirname, '..', 'data', 'tasks.json');

async function readAll() {
  try {
    const content = await fs.readFile(dataFile, 'utf8');
    const records = JSON.parse(content);
    if (!Array.isArray(records)) throw new Error('Invalid data file');
    return records;
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    try {
      await fs.writeFile(dataFile, '[]', { flag: 'wx' });
      return [];
    } catch (createError) {
      if (createError.code !== 'EEXIST') throw createError;
      return readAll();
    }
  }
}

async function writeAll(records) {
  // Rename a complete temporary file so readers never see a partial JSON file.
  const temp = dataFile + '.' + randomUUID() + '.tmp';
  try {
    await fs.writeFile(temp, JSON.stringify(records, null, 2) + '\n');
    await fs.rename(temp, dataFile);
  } finally {
    await fs.rm(temp, { force: true });
  }
}

// Serialize read-modify-write operations to prevent lost updates.
let pending = Promise.resolve();
function mutate(change) {
  const operation = pending.then(async () => {
    const records = await readAll();
    const result = await change(records);
    if (result.changed) await writeAll(records);
    return result;
  });
  pending = operation.catch(() => {});
  return operation;
}

module.exports = { readAll, mutate };

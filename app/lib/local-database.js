import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { randomBytes } from 'node:crypto';
import path from 'node:path';

const file = path.join(process.cwd(), '.data', 'clinic-db.json');
const empty = { bookings: [], gallery: [], services: [], settings: [], customers: [], orders: [] };

let cache;
let queue = Promise.resolve();

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function comparable(value) {
  if (value && typeof value === 'object' && typeof value.toHexString === 'function') return value.toHexString();
  return value;
}

function matches(doc, query = {}) {
  return Object.entries(query).every(([key, expected]) => {
    if (expected && typeof expected === 'object' && !Array.isArray(expected) && '$exists' in expected) {
      return expected.$exists ? Object.hasOwn(doc, key) : !Object.hasOwn(doc, key);
    }
    return comparable(doc[key]) === comparable(expected);
  });
}

async function load() {
  try {
    cache = { ...empty, ...JSON.parse(await readFile(file, 'utf8')) };
  } catch {
    cache = clone(empty);
  }
  for (const name of Object.keys(empty)) {
    if (!Array.isArray(cache[name])) cache[name] = [];
  }
  return cache;
}

async function save() {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(cache, null, 2));
}

function withLock(work) {
  const run = queue.then(work, work);
  queue = run.then(() => {}, () => {});
  return run;
}

class Cursor {
  constructor(docs) {
    this.docs = docs;
  }
  sort(spec = {}) {
    const [[key, direction] = []] = Object.entries(spec);
    if (!key) return this;
    this.docs = [...this.docs].sort((left, right) => {
      const a = left[key] ?? '';
      const b = right[key] ?? '';
      return a === b ? 0 : (a > b ? 1 : -1) * (direction < 0 ? -1 : 1);
    });
    return this;
  }
  skip(count = 0) {
    this.docs = this.docs.slice(count);
    return this;
  }
  limit(count = this.docs.length) {
    this.docs = this.docs.slice(0, count);
    return this;
  }
  project(spec = {}) {
    const keys = Object.keys(spec).filter(key => spec[key]);
    this.docs = this.docs.map(doc => Object.fromEntries(keys.map(key => [key, doc[key]])));
    return this;
  }
  async toArray() {
    return clone(this.docs);
  }
}

class Collection {
  constructor(name) {
    this.name = name;
  }
  async docs() {
    const data = await load();
    return data[this.name] || (data[this.name] = []);
  }
  find(query = {}) {
    const cursor = new Cursor([]);
    cursor.ready = this.docs().then(docs => {
      cursor.docs = docs.filter(doc => matches(doc, query));
      return cursor;
    });
    const wrap = method => (...args) => {
      cursor.ready = cursor.ready.then(() => {
        Cursor.prototype[method].call(cursor, ...args);
        return cursor;
      });
      return cursor;
    };
    cursor.sort = wrap('sort');
    cursor.skip = wrap('skip');
    cursor.limit = wrap('limit');
    cursor.project = wrap('project');
    cursor.toArray = () => cursor.ready.then(() => Cursor.prototype.toArray.call(cursor));
    return cursor;
  }
  async findOne(query = {}) {
    return (await this.find(query).limit(1).toArray())[0] || null;
  }
  async countDocuments(query = {}) {
    return (await this.docs()).filter(doc => matches(doc, query)).length;
  }
  async insertOne(doc) {
    return withLock(async () => {
      const docs = await this.docs();
      const record = clone(doc);
      if (record._id == null) record._id = randomBytes(12).toString('hex');
      if (docs.some(item => item._id === record._id)) {
        const error = new Error('duplicate');
        error.code = 11000;
        throw error;
      }
      docs.push(record);
      await save();
      return { insertedId: record._id };
    });
  }
  async updateOne(query, update, options = {}) {
    return withLock(async () => {
      const docs = await this.docs();
      let doc = docs.find(item => matches(item, query));
      if (!doc && options.upsert) {
        doc = { _id: query._id, ...(update.$setOnInsert || {}) };
        docs.push(doc);
      }
      if (!doc) return { matchedCount: 0, modifiedCount: 0 };
      Object.assign(doc, update.$set || {});
      await save();
      return { matchedCount: 1, modifiedCount: 1 };
    });
  }
  async deleteOne(query = {}) {
    return withLock(async () => {
      const docs = await this.docs();
      const index = docs.findIndex(item => matches(item, query));
      if (index < 0) return { deletedCount: 0 };
      docs.splice(index, 1);
      await save();
      return { deletedCount: 1 };
    });
  }
}

export function localDatabase() {
  return {
    collection(name) {
      return new Collection(name);
    },
  };
}

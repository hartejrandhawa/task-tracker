// Integration tests for the /api/tasks routes.
//
// These use Node's BUILT-IN test runner (node:test) and the global fetch()
// that ships with Node 18+, so there are no extra dependencies like Jest or
// Supertest. They hit a real MongoDB, but a separate "task-tracker-test"
// database that gets dropped at the end, so your dev data is never touched.
//
// Run with: npm test
require('dotenv').config();
const { test, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const mongoose = require('mongoose');
const app = require('../app');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/task-tracker';

let server;
let baseUrl;

// Small helper so each test reads like the HTTP call it makes.
async function api(method, path = '', body) {
  const res = await fetch(`${baseUrl}/api/tasks${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined
  });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

before(async () => {
  // dbName overrides whatever database is in the URI, which works for both
  // local Mongo and Atlas connection strings.
  await mongoose.connect(MONGO_URI, { dbName: 'task-tracker-test' });
  // Port 0 = "let the OS pick any free port", so tests never clash with
  // a dev server already running on 3000.
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

beforeEach(async () => {
  await mongoose.connection.db.collection('tasks').deleteMany({});
});

after(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  await new Promise((resolve) => server.close(resolve));
});

test('POST creates a task with trimmed fields', async () => {
  const res = await api('POST', '', { title: '  Buy milk  ', description: ' 2% ' });
  assert.equal(res.status, 201);
  assert.equal(res.body.title, 'Buy milk');
  assert.equal(res.body.description, '2%');
  assert.equal(res.body.completed, false);
  assert.ok(res.body._id);
});

test('POST rejects a missing or blank title', async () => {
  assert.equal((await api('POST', '', {})).status, 400);
  assert.equal((await api('POST', '', { title: '   ' })).status, 400);
});

test('POST rejects a title over the length limit', async () => {
  const res = await api('POST', '', { title: 'x'.repeat(201) });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /200 characters/);
});

test('GET returns tasks newest first', async () => {
  await api('POST', '', { title: 'first' });
  await new Promise((r) => setTimeout(r, 10)); // ensure distinct createdAt
  await api('POST', '', { title: 'second' });
  const res = await api('GET');
  assert.equal(res.status, 200);
  assert.deepEqual(res.body.map((t) => t.title), ['second', 'first']);
});

test('GET /:id returns 400 for a malformed id and 404 for a missing one', async () => {
  assert.equal((await api('GET', '/not-an-id')).status, 400);
  const missing = new mongoose.Types.ObjectId().toString();
  assert.equal((await api('GET', `/${missing}`)).status, 404);
});

test('PATCH toggles completed and renames', async () => {
  const { body: task } = await api('POST', '', { title: 'Old' });
  const res = await api('PATCH', `/${task._id}`, { completed: true, title: 'New' });
  assert.equal(res.status, 200);
  assert.equal(res.body.completed, true);
  assert.equal(res.body.title, 'New');
});

test('PATCH ignores fields that are not editable', async () => {
  const { body: task } = await api('POST', '', { title: 'Safe' });
  const res = await api('PATCH', `/${task._id}`, {
    createdAt: '1999-01-01T00:00:00.000Z',
    hacked: true
  });
  assert.equal(res.status, 200);
  assert.equal(res.body.createdAt, task.createdAt);
  assert.equal(res.body.hacked, undefined);
});

test('PATCH rejects an empty title', async () => {
  const { body: task } = await api('POST', '', { title: 'Keep me' });
  assert.equal((await api('PATCH', `/${task._id}`, { title: '  ' })).status, 400);
});

test('PATCH rejects a value of the wrong type with 400', async () => {
  const { body: task } = await api('POST', '', { title: 'Typed' });
  const res = await api('PATCH', `/${task._id}`, { completed: 'banana' });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /completed/);
});

test('DELETE /:id removes a task, then 404s', async () => {
  const { body: task } = await api('POST', '', { title: 'Temp' });
  assert.equal((await api('DELETE', `/${task._id}`)).status, 204);
  assert.equal((await api('DELETE', `/${task._id}`)).status, 404);
});

test('DELETE ?completed=true clears only completed tasks', async () => {
  const { body: a } = await api('POST', '', { title: 'done' });
  await api('POST', '', { title: 'not done' });
  await api('PATCH', `/${a._id}`, { completed: true });

  const res = await api('DELETE', '?completed=true');
  assert.equal(res.status, 200);
  assert.equal(res.body.deleted, 1);

  const remaining = await api('GET');
  assert.deepEqual(remaining.body.map((t) => t.title), ['not done']);
});

test('DELETE without ?completed=true does not wipe the collection', async () => {
  await api('POST', '', { title: 'survivor' });
  assert.equal((await api('DELETE')).status, 400);
  assert.equal((await api('GET')).body.length, 1);
});

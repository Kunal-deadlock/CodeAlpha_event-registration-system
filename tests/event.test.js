jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  const Schema = actualMongoose.Schema;

  const events = [];

  const makeObjectId = () => Array(24).fill(0).map(() => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

  const makeEvent = (data) => ({
    _id: makeObjectId(),
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
    toJSON: function () { return this; },
    toObject: function () { return this; },
  });

  const Event = {
    find: jest.fn(async () => events.map((e) => makeEvent(e))),
    findById: jest.fn(async (id) => {
      const event = events.find((e) => e._id === id);
      return event ? makeEvent(event) : null;
    }),
    create: jest.fn(async (data) => {
      const event = makeEvent(data);
      events.push(event);
      return event;
    }),
    findByIdAndUpdate: jest.fn(async (id, updates, options) => {
      const idx = events.findIndex((e) => e._id === id);
      if (idx === -1) return null;
      events[idx] = { ...events[idx], ...updates, updatedAt: new Date() };
      return makeEvent(events[idx]);
    }),
    findByIdAndDelete: jest.fn(async (id) => {
      const idx = events.findIndex((e) => e._id === id);
      if (idx === -1) return null;
      return events.splice(idx, 1)[0];
    }),
    __testEvents: events,
  };

  return {
    ...actualMongoose,
    Schema,
    Types: actualMongoose.Types,
    model: jest.fn((name) => {
      if (name === 'Event') return Event;
      if (name === 'User') {
        const users = [];
        const makeUser = (data) => ({
          _id: 'mock-user-id-' + Date.now(),
          ...data,
          toJSON: function () { return this; },
          toObject: function () { return this; },
        });
        return {
          findOne: jest.fn(async (q) => users.find((u) => u.email === q.email) || null),
          create: jest.fn(async (d) => { const u = makeUser(d); users.push(u); return u; }),
        };
      }
      return {};
    }),
    connect: jest.fn(async () => ({ connection: { host: 'mock' } })),
  };
});

jest.mock('../middleware/authMiddleware', () => (req, res, next) => {
  req.user = { id: 'mock-user-id-123', email: 'test@example.com', role: 'user' };
  next();
});

const request = require('supertest');
const mongoose = require('mongoose');
const app = require('../server');

beforeEach(() => {
  const Event = mongoose.model('Event');
  Event.__testEvents.length = 0;
});

describe('Events - CRUD', () => {
  it('creates an event (authenticated)', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({
        title: 'Tech Conference',
        description: 'A tech conference',
        date: '2027-01-15T10:00:00Z',
        location: 'Online',
        capacity: 100,
        price: 50,
      });
    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Tech Conference');
  });

  it('lists all events', async () => {
    const Event = mongoose.model('Event');
    await Event.create({
      title: 'Event 1',
      description: 'Desc 1',
      date: '2027-01-15T10:00:00Z',
      location: 'Online',
      capacity: 50,
    });

    const res = await request(app).get('/api/events');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
  });

  it('gets event by id', async () => {
    const Event = mongoose.model('Event');
    const event = await Event.create({
      title: 'Test Event',
      description: 'Desc',
      date: '2027-01-15T10:00:00Z',
      location: 'Online',
      capacity: 50,
    });

    const res = await request(app).get(`/api/events/${event._id}`);
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('Test Event');
  });

  it('returns 404 for non-existent event', async () => {
    const res = await request(app).get('/api/events/000000000000000000000000');
    expect(res.status).toBe(404);
  });

  it('updates an event (authenticated, owner)', async () => {
    const Event = mongoose.model('Event');
    const event = await Event.create({
      title: 'Old Title',
      description: 'Desc',
      date: '2027-01-15T10:00:00Z',
      location: 'Online',
      capacity: 50,
      createdBy: 'mock-user-id-123',
    });

    const res = await request(app)
      .put(`/api/events/${event._id}`)
      .send({ title: 'New Title' });
    expect(res.status).toBe(200);
    expect(res.body.title).toBe('New Title');
  });

  it('deletes an event (authenticated, owner)', async () => {
    const Event = mongoose.model('Event');
    const event = await Event.create({
      title: 'To Delete',
      description: 'Desc',
      date: '2027-01-15T10:00:00Z',
      location: 'Online',
      capacity: 50,
      createdBy: 'mock-user-id-123',
    });

    const res = await request(app).delete(`/api/events/${event._id}`);
    expect(res.status).toBe(204);
  });

  it('rejects missing required fields on create', async () => {
    const res = await request(app)
      .post('/api/events')
      .send({ title: 'Incomplete' });
    expect(res.status).toBe(400);
  });
});

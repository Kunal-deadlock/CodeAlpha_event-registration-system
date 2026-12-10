jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  const Schema = actualMongoose.Schema;

  const registrations = [];
  const events = [];

  const makeObjectId = () => Array(24).fill(0).map(() => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');

  const makeRegistration = (data) => ({
    _id: makeObjectId(),
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
    save: jest.fn(async function () { return this; }),
    toJSON: function () { return this; },
    toObject: function () { return this; },
  });

  const makeEvent = (data) => ({
    _id: makeObjectId(),
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
    toJSON: function () { return this; },
    toObject: function () { return this; },
  });

  const Registration = {
    findOne: jest.fn(async (query) => {
      return registrations.find((r) =>
        r.user === query.user && r.event === query.event && r.status === query.status
      ) || null;
    }),
    countDocuments: jest.fn(async (query) => {
      return registrations.filter((r) =>
        r.event === query.event && r.status === query.status
      ).length;
    }),
    create: jest.fn(async (data) => {
      const reg = makeRegistration(data);
      registrations.push(reg);
      return reg;
    }),
    find: jest.fn((query) => {
      const filtered = registrations
        .filter((r) => r.user === query.user && r.status === query.status)
        .map((r) => makeRegistration(r));
      return {
        populate: jest.fn().mockResolvedValue(filtered),
        exec: jest.fn().mockResolvedValue(filtered),
        then: jest.fn((resolve) => resolve(filtered)),
      };
    }),
    findById: jest.fn(async (id) => {
      const reg = registrations.find((r) => r._id === id);
      return reg ? makeRegistration(reg) : null;
    }),
    __testRegistrations: registrations,
  };

  const Event = {
    findById: jest.fn(async (id) => {
      const event = events.find((e) => e._id === id);
      return event ? makeEvent(event) : null;
    }),
    __testEvents: events,
  };

  return {
    ...actualMongoose,
    Schema,
    Types: actualMongoose.Types,
    model: jest.fn((name) => {
      if (name === 'Registration') return Registration;
      if (name === 'Event') return Event;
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

let testEventId;

beforeEach(() => {
  const Registration = mongoose.model('Registration');
  const Event = mongoose.model('Event');
  Registration.__testRegistrations.length = 0;
  Event.__testEvents.length = 0;

  // Create a test event with capacity
  const event = { title: 'Test Event', description: 'Desc', date: '2027-01-15T10:00:00Z', location: 'Online', capacity: 5 };
  testEventId = makeObjectId();
  event._id = testEventId;
  Event.__testEvents.push(event);
});

function makeObjectId() {
  return Array(24).fill(0).map(() => '0123456789abcdef'[Math.floor(Math.random() * 16)]).join('');
}

describe('Registrations', () => {
  it('registers a user for an event', async () => {
    const res = await request(app)
      .post('/api/registrations')
      .send({ eventId: testEventId });
    expect(res.status).toBe(201);
    expect(res.body.event).toBe(testEventId);
    expect(res.body.status).toBe('registered');
  });

  it('prevents double registration for same event', async () => {
    // First registration
    await request(app)
      .post('/api/registrations')
      .send({ eventId: testEventId });

    // Duplicate
    const res = await request(app)
      .post('/api/registrations')
      .send({ eventId: testEventId });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Already registered for this event');
  });

  it('gets user own registrations', async () => {
    await request(app)
      .post('/api/registrations')
      .send({ eventId: testEventId });

    const res = await request(app).get('/api/registrations/me');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBe(1);
  });

  it('cancels a registration', async () => {
    const regRes = await request(app)
      .post('/api/registrations')
      .send({ eventId: testEventId });

    const res = await request(app).delete(`/api/registrations/${regRes.body._id}`);
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('cancelled');
  });

  it('returns 404 for registering non-existent event', async () => {
    const fakeId = makeObjectId();
    const res = await request(app)
      .post('/api/registrations')
      .send({ eventId: fakeId });
    expect(res.status).toBe(404);
  });

  it('returns 404 for cancelling non-existent registration', async () => {
    const fakeId = makeObjectId();
    const res = await request(app).delete(`/api/registrations/${fakeId}`);
    expect(res.status).toBe(404);
  });
});

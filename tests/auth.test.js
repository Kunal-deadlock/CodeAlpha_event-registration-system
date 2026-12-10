jest.mock('mongoose', () => {
  const actualMongoose = jest.requireActual('mongoose');
  const Schema = actualMongoose.Schema;

  const users = [];

  const makeUser = (data) => ({
    _id: 'mock-id-' + Date.now(),
    ...data,
    createdAt: new Date(),
    updatedAt: new Date(),
    comparePassword: async function (candidate) {
      return candidate === data.password;
    },
    toJSON: function () {
      const { password, ...rest } = this;
      return rest;
    },
    toObject: function () {
      return this;
    },
  });

  const User = {
    findOne: jest.fn(async (query) => {
      return users.find((u) => u.email === query.email) || null;
    }),
    create: jest.fn(async (data) => {
      const user = makeUser(data);
      users.push(user);
      return user;
    }),
    deleteMany: jest.fn(async () => {
      users.length = 0;
    }),
    __testUsers: users,
  };

  return {
    ...actualMongoose,
    Schema,
    model: jest.fn(() => User),
    connect: jest.fn(async () => ({ connection: { host: 'mock' } })),
  };
});

const request = require('supertest');
const mongoose = require('mongoose');
const User = require('../models/User');
const app = require('../server');

beforeEach(() => {
  User.__testUsers.length = 0;
  jest.clearAllMocks();
});

describe('Auth - register', () => {
  it('registers a new user and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe('test@example.com');
    expect(res.body.user.password).toBeUndefined();
    expect(User.create).toHaveBeenCalled();
  });

  it('rejects duplicate email registration', async () => {
    // First registration
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });

    // Duplicate
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });
    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Email already registered');
  });

  it('rejects missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User' });
    expect(res.status).toBe(400);
  });
});

describe('Auth - login', () => {
  beforeEach(async () => {
    await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: 'test@example.com', password: 'password123' });
  });

  it('logs in with correct credentials and returns a token', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
  });

  it('rejects wrong password', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com', password: 'wrongpassword' });
    expect(res.status).toBe(401);
  });

  it('rejects missing fields', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test@example.com' });
    expect(res.status).toBe(400);
  });
});

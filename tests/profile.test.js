'use strict';

const request = require('supertest');
const express = require('express');
const profileRoutes = require('../routes/profile'); 
const Profile = require('../models/Profile');

let app;

beforeAll(async () => {
  app = express();
  app.set('view engine', 'ejs');
  app.use(express.json());
  app.use('/api', profileRoutes());
});

describe('Profile Routes (Part 1)', () => {
  it('should create a new profile via POST', async () => {
    const newProfile = {
      name: 'Test User',
      description: 'Test Description',
      mbti: 'INTJ',
      enneagram: '5w6',
      variant: 'sp/sx',
      tritype: 583,
      socionics: 'ILI',
      sloan: 'RCOEI',
      psyche: 'VLFE',
      image: 'https://example.com/test.jpg',
    };

    const response = await request(app)
      .post('/api/profiles')
      .send(newProfile)
      .expect(201);

    expect(response.body.message).toBe('Profile created');
    expect(response.body.id).toBeDefined();

    const savedProfile = await Profile.findById(response.body.id);
    expect(savedProfile.name).toBe(newProfile.name);
  });

  it('should get and render a profile by ID via GET', async () => {
    const profile = new Profile({
      name: 'A Martinez',
      description: 'Adolph Larrue Martinez III.',
      mbti: 'ISFJ',
      enneagram: '9w3',
      variant: 'sp/so',
      tritype: 725,
      socionics: 'SEE',
      sloan: 'RCOEN',
      psyche: 'FEVL',
      image: 'https://soulverse.boo.world/images/1.png',
    });
    await profile.save();

    const response = await request(app)
      .get(`/api/profiles/${profile._id}`)
      .expect(200);

    expect(response.text).toContain('<h2 class="name">A Martinez');
    expect(response.text).toContain('ISFJ');
  });

  it('should return 404 for non-existent profile', async () => {
    await request(app)
      .get('/api/profiles/000000000000000000000000')
      .expect(404);
  });
});
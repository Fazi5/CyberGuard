import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import request from 'supertest';
import { App } from 'supertest/types';

process.env.DB_PATH = ':memory:';
process.env.JWT_SECRET = 'test-only';
process.env.ALLOW_PRIVATE_TARGETS = 'true';
import { AppModule } from './../src/app.module';
import { configureApp } from './../src/app.setup';

describe('CyberGuard API', () => {
  let app: INestApplication<App>;
  let site: Server;
  let token: string;
  const user = { username: 'analyst1', password: 'correct-horse' };
  const threat = { name: 'Test', type: 'phishing', severity: 'high', source: 'mail' };
  const api = () => request(app.getHttpServer());
  const auth = (call: request.Test) => call.set('Authorization', `Bearer ${token}`);

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    configureApp(app);
    await app.init();
    site = createServer((_, res) => res.end('hello')).listen(0, '127.0.0.1');

    await api().post('/auth/register').send(user).expect(201);
    token = (await api().post('/auth/login').send(user).expect(201)).body.access_token;
  });

  afterAll(async () => {
    site.close();
    await app.close();
  });

  it('needs a login', async () => {
    await api().get('/threats').expect(401);
    await api().post('/auth/login').send({ ...user, password: 'wrong' }).expect(401);
  });

  it('checks new accounts', async () => {
    await api().post('/auth/register').send(user).expect(409);
    await api().post('/auth/register').send({ username: 'someone', password: 'short' }).expect(400);
  });

  it('creates, updates and deletes a threat', async () => {
    const created = await auth(api().post('/threats')).send({ ...threat, id: 999 }).expect(201);
    expect(created.body.id).not.toBe(999);

    const path = `/threats/${created.body.id}`;
    const updated = await auth(api().patch(path)).send({ status: 'resolved' }).expect(200);
    expect(updated.body).toMatchObject({ ...threat, status: 'resolved' });

    await auth(api().delete(path)).expect(200);
    await auth(api().get(path)).expect(404);
    await auth(api().patch(path)).send({ status: 'active' }).expect(404);
  });

  it('refuses unknown values', async () => {
    await auth(api().post('/threats')).send({ ...threat, severity: 'huge' }).expect(400);
    await auth(api().post('/incidents')).send({ title: 'No category' }).expect(400);
    await auth(api().get('/threats/abc')).expect(400);
  });

  it('runs a real website check', async () => {
    const target = `http://127.0.0.1:${(site.address() as AddressInfo).port}`;
    const scan = await auth(api().post('/scans')).send({ target, scanType: 'website' }).expect(201);
    expect(scan.body.results.simulated).toBe(false);
    expect(scan.body.results.findings).toContain('[HIGH] Site does not use HTTPS');
  });

  it('marks demo scans', async () => {
    const scan = await auth(api().post('/scans')).send({ target: 'x', scanType: 'port' }).expect(201);
    expect(scan.body.results.simulated).toBe(true);
  });

  it('limits login attempts', async () => {
    const codes: number[] = [];
    for (let i = 0; i < 12; i++) {
      codes.push((await api().post('/auth/login').send({ ...user, password: 'wrong' })).status);
    }
    expect(codes.at(-1)).toBe(429);
  });
});

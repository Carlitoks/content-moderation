import request from 'supertest';
import app, { server } from '../src/app';
import logger from '../src/logger';

// Mock the logger to prevent console output during tests
jest.mock('../src/logger', () => ({
  info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
}));

describe('Content Moderation API', () => {
  beforeEach(() => {
    // Clear mock calls before each test
    (logger.info as jest.Mock).mockClear();
    (logger.warn as jest.Mock).mockClear();
  });

  afterAll(done => {
    server.close(done);
  });

  it('should approve clean content', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'This is a clean message.' });

    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ message: 'Content is clean and approved.' });
    expect(logger.info).toHaveBeenCalledWith('Content moderated successfully: "This is a clean message."');
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it('should reject content with a blacklisted word', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'This message contains badword1.' });

    expect(res.statusCode).toEqual(403);
    expect(res.body).toEqual({ message: 'Content contains prohibited elements.', prohibitedElements: ['badword1'] });
    expect(logger.warn).toHaveBeenCalledWith('Moderation triggered: Found problematic elements [badword1] in text: "This message contains badword1."');
    expect(logger.info).not.toHaveBeenCalled();
  });

  it('should reject content with multiple blacklisted words', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'This message contains hate and threat.' });

    expect(res.statusCode).toEqual(403);
    expect(res.body).toEqual({ message: 'Content contains prohibited elements.', prohibitedElements: ['hate', 'threat'] });
    expect(logger.warn).toHaveBeenCalledWith('Moderation triggered: Found problematic elements [hate, threat] in text: "This message contains hate and threat."');
  });

  it('should reject content with a phone number', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'Call me at 123-456-7890.' });

    expect(res.statusCode).toEqual(403);
    expect(res.body).toEqual({ message: 'Content contains prohibited elements.', prohibitedElements: ['Phone Number: "123-456-7890"'] });
    expect(logger.warn).toHaveBeenCalledWith('Moderation triggered: Found problematic elements [Phone Number: "123-456-7890"] in text: "Call me at 123-456-7890."');
  });

  it('should reject content with an email address', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'My email is test@example.com.' });

    expect(res.statusCode).toEqual(403);
    expect(res.body).toEqual({ message: 'Content contains prohibited elements.', prohibitedElements: ['Email Address: "test@example.com"'] });
    expect(logger.warn).toHaveBeenCalledWith('Moderation triggered: Found problematic elements [Email Address: "test@example.com"] in text: "My email is test@example.com."');
  });

  it('should reject content with a credit card number', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'My card is 1234-5678-9012-3456.' });

    expect(res.statusCode).toEqual(403);
    expect(res.body).toEqual({ message: 'Content contains prohibited elements.', prohibitedElements: ['Credit Card Number: "1234-5678-9012-3456"' ] });
    expect(logger.warn).toHaveBeenCalledWith('Moderation triggered: Found problematic elements [Credit Card Number: "1234-5678-9012-3456"] in text: "My card is 1234-5678-9012-3456."');
  });

  it('should reject content with a threatening phrase', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'I will harm you.' });

    expect(res.statusCode).toEqual(403);
    expect(res.body).toEqual({ message: 'Content contains prohibited elements.', prohibitedElements: ['Threatening Phrase: "I will harm you"' ] });
    expect(logger.warn).toHaveBeenCalledWith('Moderation triggered: Found problematic elements [Threatening Phrase: "I will harm you"] in text: "I will harm you."');
  });

  it('should reject content with a racial slur (case-insensitive)', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'This is an N-word.' });

    expect(res.statusCode).toEqual(403);
    expect(res.body).toEqual({ message: 'Content contains prohibited elements.', prohibitedElements: ['Racial Slur: "N-word"' ] });
    expect(logger.warn).toHaveBeenCalledWith('Moderation triggered: Found problematic elements [Racial Slur: "N-word"] in text: "This is an N-word."');
  });

  it('should return 400 if text content is missing', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({});

    expect(res.statusCode).toEqual(400);
    expect(res.body).toEqual({ message: 'Text content is required for moderation.' });
    expect(logger.warn).not.toHaveBeenCalled();
    expect(logger.info).not.toHaveBeenCalled();
  });

  it('should handle case insensitivity for blacklisted words', async () => {
    const res = await request(app)
      .post('/moderate')
      .send({ text: 'This message contains BadWord1.' });

    expect(res.statusCode).toEqual(403);
    expect(res.body).toEqual({ message: 'Content contains prohibited elements.', prohibitedElements: ['badword1'] });
    expect(logger.warn).toHaveBeenCalledWith('Moderation triggered: Found problematic elements [badword1] in text: "This message contains BadWord1."');
  });

  it('should return 200 for health check', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toEqual(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
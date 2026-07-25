import request from 'supertest';
import { app } from '../index';
import { prisma } from '../lib/prisma';

describe('POST /candidates', () => {
  const createdEmails: string[] = [];

  afterAll(async () => {
    if (createdEmails.length > 0) {
      await prisma.candidate.deleteMany({ where: { email: { in: createdEmails } } });
    }
    await prisma.$disconnect();
  });

  function uniqueEmail(prefix: string): string {
    const email = `${prefix}.${Date.now()}.${Math.floor(Math.random() * 1000000)}@example.com`;
    createdEmails.push(email);
    return email;
  }

  it('creates a candidate with education, work experience and resume (happy path)', async () => {
    const email = uniqueEmail('ada');

    const response = await request(app)
      .post('/candidates')
      .field('firstName', 'Ada')
      .field('lastName', 'Lovelace')
      .field('email', email)
      .field('phone', '+34 600 123 456')
      .field('address', 'Calle Falsa 123')
      .field(
        'education',
        JSON.stringify([
          { institution: 'MIT', title: 'BSc Computer Science', startDate: '2018-09-01', endDate: '2022-06-01' },
        ]),
      )
      .field(
        'workExperience',
        JSON.stringify([
          { company: 'Acme Corp', position: 'Backend Engineer', description: 'Built APIs', startDate: '2022-07-01' },
        ]),
      )
      .attach('resume', Buffer.from('%PDF-1.4 fake resume content'), {
        filename: 'cv.pdf',
        contentType: 'application/pdf',
      });

    expect(response.status).toBe(201);
    expect(response.body.email).toBe(email);
    expect(response.body.education).toHaveLength(1);
    expect(response.body.workExperience).toHaveLength(1);
    expect(response.body.resumes).toHaveLength(1);
    expect(response.body.resumes[0].fileName).toBe('cv.pdf');
    expect(response.body.resumes[0].filePath).not.toMatch(/\.\./);
  });

  it('creates a candidate without a resume or education/experience sections', async () => {
    const email = uniqueEmail('minimal');

    const response = await request(app)
      .post('/candidates')
      .field('firstName', 'Minimal')
      .field('lastName', 'Candidate')
      .field('email', email);

    expect(response.status).toBe(201);
    expect(response.body.education).toEqual([]);
    expect(response.body.workExperience).toEqual([]);
    expect(response.body.resumes).toEqual([]);
  });

  it('rejects missing required fields with 400 and details per field', async () => {
    const response = await request(app)
      .post('/candidates')
      .field('firstName', '')
      .field('lastName', 'Doe')
      .field('email', '');

    expect(response.status).toBe(400);
    expect(response.body.details).toHaveProperty('firstName');
    expect(response.body.details).toHaveProperty('email');
  });

  it('rejects an invalid email format', async () => {
    const response = await request(app)
      .post('/candidates')
      .field('firstName', 'Jane')
      .field('lastName', 'Doe')
      .field('email', 'not-an-email');

    expect(response.status).toBe(400);
    expect(response.body.details).toHaveProperty('email');
  });

  it('rejects an invalid phone format', async () => {
    const response = await request(app)
      .post('/candidates')
      .field('firstName', 'Jane')
      .field('lastName', 'Doe')
      .field('email', uniqueEmail('badphone'))
      .field('phone', 'abc');

    expect(response.status).toBe(400);
    expect(response.body.details).toHaveProperty('phone');
  });

  it('returns 409 when the email already exists', async () => {
    const email = uniqueEmail('dup');
    const buildRequest = () =>
      request(app).post('/candidates').field('firstName', 'Dup').field('lastName', 'User').field('email', email);

    const first = await buildRequest();
    expect(first.status).toBe(201);

    const second = await buildRequest();
    expect(second.status).toBe(409);
  });

  it('rejects a resume file that is not PDF/DOCX', async () => {
    const email = uniqueEmail('badfile');

    const response = await request(app)
      .post('/candidates')
      .field('firstName', 'Bad')
      .field('lastName', 'File')
      .field('email', email)
      .attach('resume', Buffer.from('just some text'), { filename: 'cv.txt', contentType: 'text/plain' });

    expect(response.status).toBe(400);

    const candidate = await prisma.candidate.findUnique({ where: { email } });
    expect(candidate).toBeNull();
  });

  it('rejects a resume file larger than the 1MB limit', async () => {
    const email = uniqueEmail('bigfile');
    const oversizedBuffer = Buffer.alloc(1024 * 1024 + 1024, 'a');

    const response = await request(app)
      .post('/candidates')
      .field('firstName', 'Big')
      .field('lastName', 'File')
      .field('email', email)
      .attach('resume', oversizedBuffer, { filename: 'cv.pdf', contentType: 'application/pdf' });

    expect(response.status).toBe(400);

    const candidate = await prisma.candidate.findUnique({ where: { email } });
    expect(candidate).toBeNull();
  });

  it('returns 500 with a generic message when the database fails unexpectedly', async () => {
    const email = uniqueEmail('dberror');
    const spy = jest.spyOn(prisma, '$transaction').mockRejectedValueOnce(new Error('connection lost'));

    const response = await request(app)
      .post('/candidates')
      .field('firstName', 'DB')
      .field('lastName', 'Error')
      .field('email', email);

    expect(response.status).toBe(500);
    expect(response.body.error).toBe('Internal server error');
    expect(JSON.stringify(response.body)).not.toMatch(/connection lost/);

    spy.mockRestore();
  });
});

import { describe, it, expect, beforeAll } from 'vitest';

process.env.JWT_SECRET = 'test-secret';
process.env.DB_PATH = ':memory:';
process.env.UPLOAD_DIR = '/tmp/test-uploads';

let register;
let create, list, getById;

beforeAll(async () => {
  const auth = await import('../../src/services/authService.js');
  register = auth.register;
  const ideas = await import('../../src/services/ideaService.js');
  create = ideas.create;
  list = ideas.list;
  getById = ideas.getById;
});

describe('create', () => {
  it('inserts idea with status Submitted', async () => {
    const { user } = await register('Eve', 'eve@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'Test Idea',
      description: 'A description that is long enough',
      category: 'Technology',
    });
    expect(idea.status).toBe('Submitted');
    expect(idea.title).toBe('Test Idea');
  });

  it('throws on invalid category', async () => {
    const { user } = await register('Frank', 'frank@test.com', 'password123');
    await expect(
      create(user.id, { title: 'Bad', description: 'Long enough description here', category: 'Invalid' })
    ).rejects.toThrow();
  });
});

describe('list', () => {
  it('hides submitter_name from employees', async () => {
    const ideas = await list('employee');
    ideas.forEach((i) => expect(i.submitterName).toBeUndefined());
  });

  it('shows submitter_name for admins', async () => {
    const ideas = await list('admin');
    if (ideas.length > 0) {
      expect('submitterName' in ideas[0]).toBe(true);
    }
  });
});

describe('getById', () => {
  it('returns null for non-existent idea', async () => {
    const result = await getById(99999, 'employee');
    expect(result).toBeNull();
  });
});

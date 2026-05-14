import { describe, it, expect, beforeAll } from 'vitest';

process.env.JWT_SECRET = 'test-secret';
process.env.DB_PATH = ':memory:';
process.env.UPLOAD_DIR = '/tmp/test-uploads';

let register;
let create, list, getById, listBySubmitter, getStats;

beforeAll(async () => {
  const auth = await import('../../src/services/authService.js');
  register = auth.register;
  const ideas = await import('../../src/services/ideaService.js');
  create = ideas.create;
  list = ideas.list;
  getById = ideas.getById;
  listBySubmitter = ideas.listBySubmitter;
  getStats = ideas.getStats;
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

describe('listBySubmitter', () => {
  it('returns only ideas belonging to the given submitter', async () => {
    const { user: alice } = await register('Alice', 'alice@test.com', 'password123');
    const { user: bob } = await register('Bob', 'bob@test.com', 'password123');
    await create(alice.id, { title: 'Alice Idea', description: 'Long enough description here', category: 'Technology' });
    await create(bob.id, { title: 'Bob Idea', description: 'Long enough description here', category: 'Process' });

    const aliceIdeas = await listBySubmitter(alice.id);
    expect(aliceIdeas.every((i) => i.title === 'Alice Idea')).toBe(true);
    expect(aliceIdeas.some((i) => i.title === 'Bob Idea')).toBe(false);
  });

  it('returns empty array when submitter has no ideas', async () => {
    const { user: carol } = await register('Carol', 'carol@test.com', 'password123');
    const result = await listBySubmitter(carol.id);
    expect(result).toEqual([]);
  });
});

describe('getStats', () => {
  it('returns an object with all four status keys', async () => {
    const stats = await getStats();
    expect(stats).toHaveProperty('Submitted');
    expect(stats).toHaveProperty('Under Review');
    expect(stats).toHaveProperty('Accepted');
    expect(stats).toHaveProperty('Rejected');
  });

  it('all counts are non-negative integers', async () => {
    const stats = await getStats();
    for (const count of Object.values(stats)) {
      expect(count).toBeGreaterThanOrEqual(0);
      expect(Number.isInteger(count)).toBe(true);
    }
  });
});

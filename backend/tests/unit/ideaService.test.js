import { describe, it, expect, beforeAll } from 'vitest';

process.env.JWT_SECRET = 'test-secret';
process.env.DB_PATH = ':memory:';
process.env.UPLOAD_DIR = '/tmp/test-uploads';

let register;
let create, list, getById, listBySubmitter, getStats, castVote, retractVote;

beforeAll(async () => {
  const auth = await import('../../src/services/authService.js');
  register = auth.register;
  const ideas = await import('../../src/services/ideaService.js');
  create = ideas.create;
  list = ideas.list;
  getById = ideas.getById;
  listBySubmitter = ideas.listBySubmitter;
  getStats = ideas.getStats;
  castVote = ideas.castVote;
  retractVote = ideas.retractVote;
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

  it('hides submitter_name from admins (universal anonymity)', async () => {
    const ideas = await list('admin');
    ideas.forEach((i) => expect(i.submitterName).toBeUndefined());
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

describe('list — vote fields', () => {
  it('includes voteScore=0 and userVote=null when no votes exist', async () => {
    const { user } = await register('VoteUser1', 'voteuser1@test.com', 'password123');
    await create(user.id, {
      title: 'Vote Test Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const ideas = await list('employee', user.id);
    const target = ideas.find((i) => i.title === 'Vote Test Idea');
    expect(target).toBeDefined();
    expect(target.voteScore).toBe(0);
    expect(target.userVote).toBeNull();
  });
});

describe('getById — vote fields', () => {
  it('includes voteScore=0 and userVote=null when no votes exist', async () => {
    const { user } = await register('VoteUser2', 'voteuser2@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'VoteById Idea',
      description: 'Description long enough for test',
      category: 'Process',
    });
    const result = await getById(idea.id, 'employee', user.id);
    expect(result.voteScore).toBe(0);
    expect(result.userVote).toBeNull();
  });
});

describe('castVote', () => {
  it('upvote increases voteScore by 1', async () => {
    const { user } = await register('Voter3', 'voter3@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'CastVote Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const result = await castVote(user.id, idea.id, 'up');
    expect(result.voteScore).toBe(1);
    expect(result.userVote).toBe('up');
  });

  it('downvote decreases voteScore by 1', async () => {
    const { user } = await register('Voter4', 'voter4@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'CastVote Down Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const result = await castVote(user.id, idea.id, 'down');
    expect(result.voteScore).toBe(-1);
    expect(result.userVote).toBe('down');
  });

  it('calling with same direction again is idempotent', async () => {
    const { user } = await register('Voter5', 'voter5@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'Idempotent Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    await castVote(user.id, idea.id, 'up');
    const result = await castVote(user.id, idea.id, 'up');
    expect(result.voteScore).toBe(1);
  });

  it('switching direction shifts score by 2', async () => {
    const { user } = await register('Voter6', 'voter6@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'Switch Vote Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    await castVote(user.id, idea.id, 'up');
    const result = await castVote(user.id, idea.id, 'down');
    expect(result.voteScore).toBe(-1);
    expect(result.userVote).toBe('down');
  });

  it('throws 404 for non-existent idea', async () => {
    const { user } = await register('Voter7', 'voter7@test.com', 'password123');
    await expect(castVote(user.id, 99999, 'up')).rejects.toMatchObject({ status: 404 });
  });
});

describe('retractVote', () => {
  it('removes upvote and returns voteScore 0', async () => {
    const { user } = await register('Retractor1', 'retractor1@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'Retract Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    await castVote(user.id, idea.id, 'up');
    const result = await retractVote(user.id, idea.id);
    expect(result.voteScore).toBe(0);
    expect(result.userVote).toBeNull();
  });

  it('removes downvote and returns voteScore 0', async () => {
    const { user } = await register('Retractor2', 'retractor2@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'Retract Down Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    await castVote(user.id, idea.id, 'down');
    const result = await retractVote(user.id, idea.id);
    expect(result.voteScore).toBe(0);
    expect(result.userVote).toBeNull();
  });

  it('is a no-op when no vote exists', async () => {
    const { user } = await register('Retractor3', 'retractor3@test.com', 'password123');
    const idea = await create(user.id, {
      title: 'No Vote Retract Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const result = await retractVote(user.id, idea.id);
    expect(result.voteScore).toBe(0);
    expect(result.userVote).toBeNull();
  });
});

describe('list — isOwn field', () => {
  it('sets isOwn=true for the submitter', async () => {
    const { user } = await register('OwnUser1', 'ownuser1@test.com', 'password123');
    await create(user.id, {
      title: 'Own Idea Test',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const ideas = await list('employee', user.id);
    const own = ideas.find((i) => i.title === 'Own Idea Test');
    expect(own).toBeDefined();
    expect(own.isOwn).toBe(true);
  });

  it('sets isOwn=false for another user', async () => {
    const { user: poster } = await register('OwnPoster1', 'ownposter1@test.com', 'password123');
    const { user: viewer } = await register('OwnViewer1', 'ownviewer1@test.com', 'password123');
    await create(poster.id, {
      title: 'Not My Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const ideas = await list('employee', viewer.id);
    const other = ideas.find((i) => i.title === 'Not My Idea');
    expect(other).toBeDefined();
    expect(other.isOwn).toBe(false);
  });

  it('sets isOwn=false when callerId is null', async () => {
    const { user } = await register('OwnNull1', 'ownnull1@test.com', 'password123');
    await create(user.id, {
      title: 'Null Caller Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const ideas = await list('employee', null);
    const idea = ideas.find((i) => i.title === 'Null Caller Idea');
    expect(idea).toBeDefined();
    expect(idea.isOwn).toBe(false);
  });
});

describe('getById — isOwn field', () => {
  it('sets isOwn=true for the submitter', async () => {
    const { user } = await register('OwnById1', 'ownbyid1@test.com', 'password123');
    const created = await create(user.id, {
      title: 'Own ById Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const result = await getById(created.id, 'employee', user.id);
    expect(result.isOwn).toBe(true);
  });

  it('sets isOwn=false for a different user', async () => {
    const { user: poster } = await register('OwnByIdPoster', 'ownbyidposter@test.com', 'password123');
    const { user: viewer } = await register('OwnByIdViewer', 'ownbyidviewer@test.com', 'password123');
    const created = await create(poster.id, {
      title: 'NotOwn ById Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const result = await getById(created.id, 'employee', viewer.id);
    expect(result.isOwn).toBe(false);
  });
});

describe('listBySubmitter — isOwn field', () => {
  it('always sets isOwn=true since all results belong to the submitter', async () => {
    const { user } = await register('OwnProfile1', 'ownprofile1@test.com', 'password123');
    await create(user.id, {
      title: 'Profile isOwn Idea',
      description: 'Description long enough for test',
      category: 'Technology',
    });
    const ideas = await listBySubmitter(user.id);
    expect(ideas.length).toBeGreaterThan(0);
    ideas.forEach((i) => expect(i.isOwn).toBe(true));
  });
});

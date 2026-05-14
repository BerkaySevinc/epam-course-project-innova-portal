import db from '../db/database.js';

const VALID_CATEGORIES = ['Technology', 'Process', 'People', 'Customer Experience', 'Other'];
const VALID_STATUSES = ['Submitted', 'Under Review', 'Accepted', 'Rejected'];

const TRANSITIONS = {
  Submitted: ['Under Review'],
  'Under Review': ['Accepted', 'Rejected'],
  Accepted: [],
  Rejected: [],
};

function makeError(message, status) {
  return Object.assign(new Error(message), { status });
}

function mapRow(row, callerRole) {
  if (!row) return null;
  const idea = {
    id: row.id,
    title: row.title,
    category: row.category,
    status: row.status,
    submittedAt: row.submitted_at,
  };
  if (callerRole === 'admin' && row.submitter_name !== undefined) {
    idea.submitterName = row.submitter_name;
  }
  if (row.description !== undefined) idea.description = row.description;
  if (row.file_path) idea.fileUrl = `/uploads/${row.file_path.split('/').pop()}`;
  if (row.file_original_name) idea.fileOriginalName = row.file_original_name;
  if (row.admin_comment) idea.adminComment = row.admin_comment;
  if (row.evaluated_at) idea.evaluatedAt = row.evaluated_at;
  return idea;
}

export async function create(submitterId, { title, description, category, file_path, file_original_name } = {}) {
  if (!title || title.length < 3 || title.length > 200) {
    throw makeError('Title must be between 3 and 200 characters', 400);
  }
  if (!description || description.length < 10) {
    throw makeError('Description must be at least 10 characters', 400);
  }
  if (!VALID_CATEGORIES.includes(category)) {
    throw makeError('Invalid category', 400);
  }

  const result = db
    .prepare(
      'INSERT INTO ideas (title, description, category, submitter_id, file_path, file_original_name) VALUES (?, ?, ?, ?, ?, ?)'
    )
    .run(title, description, category, submitterId, file_path ?? null, file_original_name ?? null);

  return db.prepare('SELECT * FROM ideas WHERE id = ?').get(result.lastInsertRowid);
}

export async function list(callerRole) {
  const nameCol = callerRole === 'admin' ? ', u.name AS submitter_name' : '';
  const rows = db
    .prepare(
      `SELECT i.*${nameCol} FROM ideas i
       LEFT JOIN users u ON i.submitter_id = u.id
       ORDER BY i.submitted_at DESC`
    )
    .all();
  return rows.map((r) => mapRow(r, callerRole));
}

export async function getById(id, callerRole) {
  const nameCol = callerRole === 'admin' ? ', u.name AS submitter_name' : '';
  const row = db
    .prepare(
      `SELECT i.*${nameCol}, e.comment AS admin_comment, e.evaluated_at
       FROM ideas i
       LEFT JOIN users u ON i.submitter_id = u.id
       LEFT JOIN evaluations e ON e.idea_id = i.id
       WHERE i.id = ?`
    )
    .get(id);
  return mapRow(row, callerRole);
}

export async function updateStatus(ideaId, evaluatorId, newStatus, comment) {
  if (!VALID_STATUSES.includes(newStatus)) {
    throw makeError('Invalid status', 400);
  }

  const idea = db.prepare('SELECT * FROM ideas WHERE id = ?').get(ideaId);
  if (!idea) throw makeError('Idea not found', 404);

  const allowed = TRANSITIONS[idea.status] ?? [];
  if (!allowed.includes(newStatus)) {
    throw makeError('Invalid status transition', 409);
  }

  if (newStatus === 'Accepted' || newStatus === 'Rejected') {
    if (!comment || !comment.trim()) {
      throw makeError('Comment is required when accepting or rejecting an idea', 400);
    }
    db.prepare(
      'INSERT INTO evaluations (idea_id, evaluator_id, comment) VALUES (?, ?, ?)'
    ).run(ideaId, evaluatorId, comment.trim());
  }

  db.prepare('UPDATE ideas SET status = ? WHERE id = ?').run(newStatus, ideaId);
  return getById(ideaId, 'admin');
}

export async function listBySubmitter(submitterId) {
  const rows = db
    .prepare(
      `SELECT id, title, category, status, submitted_at
       FROM ideas
       WHERE submitter_id = ?
       ORDER BY submitted_at DESC`
    )
    .all(submitterId);
  return rows.map((r) => mapRow(r, 'employee'));
}

export async function getStats() {
  const rows = db
    .prepare(`SELECT status, COUNT(*) AS count FROM ideas GROUP BY status`)
    .all();

  const zero = { Submitted: 0, 'Under Review': 0, Accepted: 0, Rejected: 0 };
  for (const row of rows) {
    zero[row.status] = row.count;
  }
  return zero;
}

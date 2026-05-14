import fs from 'fs';
import db from '../db/database.js';

const VALID_CATEGORIES = ['Technology', 'Process', 'People', 'Customer Experience', 'Other'];
const VALID_STATUSES = ['Draft', 'Submitted', 'Under Review', 'Accepted', 'Rejected'];

const TRANSITIONS = {
  Submitted: ['Under Review'],
  'Under Review': ['Accepted', 'Rejected'],
  Accepted: [],
  Rejected: [],
};

function makeError(message, status) {
  return Object.assign(new Error(message), { status });
}

function fetchAttachments(ideaIds) {
  if (!ideaIds.length) return {};
  const placeholders = ideaIds.map(() => '?').join(', ');
  const rows = db
    .prepare(`SELECT * FROM idea_attachments WHERE idea_id IN (${placeholders}) ORDER BY uploaded_at ASC`)
    .all(...ideaIds);
  const map = {};
  for (const row of rows) {
    if (!map[row.idea_id]) map[row.idea_id] = [];
    map[row.idea_id].push(row);
  }
  return map;
}

function mapRow(row, callerRole, attachmentRows = []) {
  if (!row) return null;
  const idea = {
    id: row.id,
    title: row.title,
    category: row.category,
    status: row.status,
    submittedAt: row.submitted_at ?? null,
    voteScore: row.vote_score ?? 0,
    userVote: row.user_vote ?? null,
  };
  if (callerRole === 'admin' && row.submitter_name !== undefined) {
    idea.submitterName = row.submitter_name;
  }
  if (row.description !== undefined) idea.description = row.description;
  if (row.file_path) idea.fileUrl = `/uploads/${row.file_path.split('/').pop()}`;
  if (row.file_original_name) idea.fileOriginalName = row.file_original_name;
  if (row.admin_comment) idea.adminComment = row.admin_comment;
  if (row.evaluated_at) idea.evaluatedAt = row.evaluated_at;
  idea.attachments = attachmentRows.map((a) => ({
    id: a.id,
    originalName: a.file_original_name,
    size: a.file_size,
    mimeType: a.mime_type,
    url: `/uploads/${a.file_path.split('/').pop()}`,
  }));
  return idea;
}

export async function create(submitterId, { title, description, category, files = [], status = 'Submitted' } = {}) {
  const isDraft = status === 'Draft';
  if (!isDraft) {
    if (!title || title.length < 3 || title.length > 200)
      throw makeError('Title must be between 3 and 200 characters', 400);
    if (!description || description.length < 10)
      throw makeError('Description must be at least 10 characters', 400);
    if (!VALID_CATEGORIES.includes(category))
      throw makeError('Invalid category', 400);
  }
  if (files.length > 5) throw makeError('Maximum 5 attachments per idea', 400);

  const insertIdea = db.prepare(
    'INSERT INTO ideas (title, description, category, status, submitter_id, submitted_at) VALUES (?, ?, ?, ?, ?, ?)'
  );
  const insertAttachment = db.prepare(
    'INSERT INTO idea_attachments (idea_id, file_path, file_original_name, file_size, mime_type) VALUES (?, ?, ?, ?, ?)'
  );
  const tx = db.transaction(() => {
    const result = insertIdea.run(
      title ?? '', description ?? '',
      VALID_CATEGORIES.includes(category) ? category : 'Other',
      status, submitterId,
      isDraft ? null : new Date().toISOString()
    );
    const ideaId = result.lastInsertRowid;
    for (const file of files)
      insertAttachment.run(ideaId, file.path, file.originalname, file.size, file.mimetype);
    return ideaId;
  });
  const ideaId = tx();
  const row = db.prepare('SELECT * FROM ideas WHERE id = ?').get(ideaId);
  const attMap = fetchAttachments([ideaId]);
  return mapRow(row, 'employee', attMap[ideaId] ?? []);
}

export async function update(ideaId, callerId, { title, description, category, files = [] } = {}) {
  const idea = db.prepare('SELECT * FROM ideas WHERE id = ?').get(ideaId);
  if (!idea) throw makeError('Idea not found', 404);
  if (idea.status !== 'Draft') throw makeError('Only draft ideas can be edited', 409);
  if (idea.submitter_id !== callerId) throw makeError('Forbidden', 403);

  const existing = db.prepare('SELECT COUNT(*) AS cnt FROM idea_attachments WHERE idea_id = ?').get(ideaId).cnt;
  if (existing + files.length > 5) throw makeError('Maximum 5 attachments per idea', 400);

  const insertAttachment = db.prepare(
    'INSERT INTO idea_attachments (idea_id, file_path, file_original_name, file_size, mime_type) VALUES (?, ?, ?, ?, ?)'
  );
  db.transaction(() => {
    if (title !== undefined) db.prepare('UPDATE ideas SET title = ? WHERE id = ?').run(title, ideaId);
    if (description !== undefined) db.prepare('UPDATE ideas SET description = ? WHERE id = ?').run(description, ideaId);
    if (category !== undefined && VALID_CATEGORIES.includes(category))
      db.prepare('UPDATE ideas SET category = ? WHERE id = ?').run(category, ideaId);
    for (const file of files)
      insertAttachment.run(ideaId, file.path, file.originalname, file.size, file.mimetype);
  })();

  const row = db.prepare('SELECT * FROM ideas WHERE id = ?').get(ideaId);
  const attMap = fetchAttachments([ideaId]);
  return mapRow(row, 'employee', attMap[ideaId] ?? []);
}

export async function submit(ideaId, callerId) {
  const idea = db.prepare('SELECT * FROM ideas WHERE id = ?').get(ideaId);
  if (!idea) throw makeError('Idea not found', 404);
  if (idea.status !== 'Draft') throw makeError('Only draft ideas can be submitted', 409);
  if (idea.submitter_id !== callerId) throw makeError('Forbidden', 403);
  if (!idea.title || idea.title.length < 3 || idea.title.length > 200)
    throw makeError('Title must be between 3 and 200 characters', 400);
  if (!idea.description || idea.description.length < 10)
    throw makeError('Description must be at least 10 characters', 400);
  if (!VALID_CATEGORIES.includes(idea.category)) throw makeError('Invalid category', 400);

  db.prepare("UPDATE ideas SET status = 'Submitted', submitted_at = ? WHERE id = ?").run(
    new Date().toISOString(), ideaId
  );
  const row = db.prepare('SELECT * FROM ideas WHERE id = ?').get(ideaId);
  const attMap = fetchAttachments([ideaId]);
  return mapRow(row, 'employee', attMap[ideaId] ?? []);
}

export async function deleteDraft(ideaId, callerId) {
  const idea = db.prepare('SELECT * FROM ideas WHERE id = ?').get(ideaId);
  if (!idea) throw makeError('Idea not found', 404);
  if (idea.status !== 'Draft') throw makeError('Only draft ideas can be deleted', 409);
  if (idea.submitter_id !== callerId) throw makeError('Forbidden', 403);

  const attachments = db.prepare('SELECT * FROM idea_attachments WHERE idea_id = ?').all(ideaId);
  db.transaction(() => { db.prepare('DELETE FROM ideas WHERE id = ?').run(ideaId); })();
  for (const a of attachments) {
    try { fs.unlinkSync(a.file_path); } catch (_) { /* ignore */ }
  }
}

export async function removeAttachment(attachmentId, callerId) {
  const attachment = db.prepare('SELECT * FROM idea_attachments WHERE id = ?').get(attachmentId);
  if (!attachment) throw makeError('Attachment not found', 404);
  const idea = db.prepare('SELECT * FROM ideas WHERE id = ?').get(attachment.idea_id);
  if (!idea) throw makeError('Idea not found', 404);
  if (idea.status !== 'Draft') throw makeError('Only draft ideas can be modified', 409);
  if (idea.submitter_id !== callerId) throw makeError('Forbidden', 403);

  db.prepare('DELETE FROM idea_attachments WHERE id = ?').run(attachmentId);
  try { fs.unlinkSync(attachment.file_path); } catch (_) { /* ignore */ }
}

export async function list(callerRole, callerId = null) {
  const nameCol = callerRole === 'admin' ? ', u.name AS submitter_name' : '';
  const userId = callerId ?? -1;
  const rows = db
    .prepare(
      `SELECT i.*${nameCol},
        COALESCE(SUM(CASE WHEN v.direction = 'up' THEN 1 WHEN v.direction = 'down' THEN -1 ELSE 0 END), 0) AS vote_score,
        MAX(CASE WHEN v.user_id = ? THEN v.direction ELSE NULL END) AS user_vote
       FROM ideas i
       LEFT JOIN users u ON i.submitter_id = u.id
       LEFT JOIN idea_votes v ON v.idea_id = i.id
       WHERE i.status != 'Draft'
       GROUP BY i.id
       ORDER BY i.submitted_at DESC`
    )
    .all(userId);
  const attMap = fetchAttachments(rows.map((r) => r.id));
  return rows.map((r) => mapRow(r, callerRole, attMap[r.id] ?? []));
}

export async function getById(id, callerRole, callerId) {
  const nameCol = callerRole === 'admin' ? ', u.name AS submitter_name' : '';
  const userId = callerId ?? -1;
  const row = db
    .prepare(
      `SELECT i.*${nameCol}, e.comment AS admin_comment, e.evaluated_at,
        COALESCE(SUM(CASE WHEN v.direction = 'up' THEN 1 WHEN v.direction = 'down' THEN -1 ELSE 0 END), 0) AS vote_score,
        MAX(CASE WHEN v.user_id = ? THEN v.direction ELSE NULL END) AS user_vote
       FROM ideas i
       LEFT JOIN users u ON i.submitter_id = u.id
       LEFT JOIN evaluations e ON e.idea_id = i.id
       LEFT JOIN idea_votes v ON v.idea_id = i.id
       WHERE i.id = ?
       GROUP BY i.id`
    )
    .get(userId, id);
  if (!row) return null;
  if (row.status === 'Draft' && row.submitter_id !== callerId) return null;
  const attMap = fetchAttachments([id]);
  return mapRow(row, callerRole, attMap[id] ?? []);
}

export async function updateStatus(ideaId, evaluatorId, newStatus, comment) {
  if (!VALID_STATUSES.includes(newStatus)) throw makeError('Invalid status', 400);
  const idea = db.prepare('SELECT * FROM ideas WHERE id = ?').get(ideaId);
  if (!idea) throw makeError('Idea not found', 404);
  const allowed = TRANSITIONS[idea.status] ?? [];
  if (!allowed.includes(newStatus)) throw makeError('Invalid status transition', 409);
  if (newStatus === 'Accepted' || newStatus === 'Rejected') {
    if (!comment || !comment.trim())
      throw makeError('Comment is required when accepting or rejecting an idea', 400);
    db.prepare('INSERT INTO evaluations (idea_id, evaluator_id, comment) VALUES (?, ?, ?)')
      .run(ideaId, evaluatorId, comment.trim());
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
       ORDER BY CASE WHEN status = 'Draft' THEN 0 ELSE 1 END ASC, submitted_at DESC`
    )
    .all(submitterId);
  const attMap = fetchAttachments(rows.map((r) => r.id));
  return rows.map((r) => mapRow(r, 'employee', attMap[r.id] ?? []));
}

export async function getStats() {
  const rows = db
    .prepare(`SELECT status, COUNT(*) AS cnt FROM ideas WHERE status != 'Draft' GROUP BY status`)
    .all();
  const stats = { Submitted: 0, 'Under Review': 0, Accepted: 0, Rejected: 0 };
  for (const r of rows) {
    if (r.status in stats) stats[r.status] = r.cnt;
  }
  return stats;
}

function getVoteAggregate(ideaId, userId) {
  const userId_ = userId ?? -1;
  return db
    .prepare(
      `SELECT
        COALESCE(SUM(CASE WHEN direction = 'up' THEN 1 WHEN direction = 'down' THEN -1 ELSE 0 END), 0) AS vote_score,
        MAX(CASE WHEN user_id = ? THEN direction ELSE NULL END) AS user_vote
       FROM idea_votes WHERE idea_id = ?`
    )
    .get(userId_, ideaId);
}

export async function castVote(userId, ideaId, direction) {
  const idea = db.prepare('SELECT id FROM ideas WHERE id = ?').get(ideaId);
  if (!idea) throw makeError('Idea not found', 404);
  db.prepare(
    'INSERT OR REPLACE INTO idea_votes (user_id, idea_id, direction) VALUES (?, ?, ?)'
  ).run(userId, ideaId, direction);
  const agg = getVoteAggregate(ideaId, userId);
  return { voteScore: agg.vote_score, userVote: agg.user_vote };
}

export async function retractVote(userId, ideaId) {
  db.prepare('DELETE FROM idea_votes WHERE user_id = ? AND idea_id = ?').run(userId, ideaId);
  const agg = getVoteAggregate(ideaId, userId);
  return { voteScore: agg.vote_score, userVote: null };
}

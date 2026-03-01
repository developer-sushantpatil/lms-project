const { query, queryOne } = require('./connection');

// --- Users ---
async function createUser(email, passwordHash, name) {
  const [result] = await require('./connection').getPool().execute(
    'INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)',
    [email, passwordHash, name || null]
  );
  return result.insertId;
}

async function findUserByEmail(email) {
  return queryOne('SELECT id, email, password_hash, name FROM users WHERE email = ?', [email]);
}

async function findUserById(id) {
  return queryOne('SELECT id, email, name FROM users WHERE id = ?', [id]);
}

// --- Refresh tokens ---
async function insertRefreshToken(userId, tokenHash, expiresAt) {
  await query(
    'INSERT INTO refresh_tokens (user_id, token, expires_at) VALUES (?, ?, ?)',
    [userId, tokenHash, expiresAt]
  );
}

async function findRefreshToken(tokenHash) {
  return queryOne(
    'SELECT id, user_id, expires_at FROM refresh_tokens WHERE token = ? AND expires_at > NOW()',
    [tokenHash]
  );
}

async function deleteRefreshToken(tokenHash) {
  await query('DELETE FROM refresh_tokens WHERE token = ?', [tokenHash]);
}

async function deleteRefreshTokensByUserId(userId) {
  await query('DELETE FROM refresh_tokens WHERE user_id = ?', [userId]);
}

// --- Subjects (courses) ---
async function getAllSubjects() {
  return query(
    'SELECT id, name, description, created_at, updated_at FROM subjects ORDER BY id'
  );
}

async function getSubjectById(id) {
  return queryOne(
    'SELECT id, name, description, created_at, updated_at FROM subjects WHERE id = ?',
    [id]
  );
}

async function getSectionsBySubjectId(subjectId) {
  return query(
    'SELECT id, subject_id, name, order_index FROM sections WHERE subject_id = ? ORDER BY order_index, id',
    [subjectId]
  );
}

async function getSectionById(id) {
  return queryOne(
    'SELECT id, subject_id, name, order_index FROM sections WHERE id = ?',
    [id]
  );
}

async function getVideosBySectionId(sectionId) {
  return query(
    'SELECT id, section_id, title, description, video_url, order_index FROM videos WHERE section_id = ? ORDER BY order_index, id',
    [sectionId]
  );
}

// --- Videos ---
async function getVideoById(id) {
  return queryOne(
    'SELECT id, section_id, title, description, video_url, order_index FROM videos WHERE id = ?',
    [id]
  );
}

async function getVideoProgress(userId, videoId) {
  return queryOne(
    'SELECT last_watched_seconds, completed FROM video_progress WHERE user_id = ? AND video_id = ?',
    [userId, videoId]
  );
}

async function getNextVideo(videoId, sectionId = null) {
  const current = await getVideoById(videoId);
  if (!current) return null;

  let next;
  if (sectionId != null) {
    next = await queryOne(
      'SELECT id, section_id, title, video_url, order_index FROM videos WHERE section_id = ? AND (order_index > ? OR (order_index = ? AND id > ?)) ORDER BY order_index, id LIMIT 1',
      [current.section_id, current.order_index, current.order_index, videoId]
    );
  }
  if (!next) {
    next = await queryOne(
      'SELECT v.id, v.section_id, v.title, v.video_url, v.order_index FROM videos v INNER JOIN sections s ON v.section_id = s.id WHERE s.subject_id = (SELECT subject_id FROM sections WHERE id = ?) AND (s.order_index > (SELECT order_index FROM sections WHERE id = ?) OR (s.id = ? AND (v.order_index > ? OR (v.order_index = ? AND v.id > ?)))) ORDER BY s.order_index, v.order_index, v.id LIMIT 1',
      [current.section_id, current.section_id, current.section_id, current.order_index, current.order_index, videoId]
    );
  }
  if (!next) {
    next = await queryOne(
      'SELECT v.id, v.section_id, v.title, v.video_url, v.order_index FROM videos v INNER JOIN sections s ON v.section_id = s.id WHERE s.subject_id = (SELECT subject_id FROM sections WHERE id = ?) ORDER BY s.order_index, v.order_index, v.id LIMIT 1',
      [current.section_id]
    );
  }
  return next;
}

// Simpler next-video: next in same section, else first of next section, else null
async function getNextVideoByOrder(videoId, sectionIdParam) {
  const current = await getVideoById(videoId);
  if (!current) return null;

  const sectionId = sectionIdParam != null ? sectionIdParam : current.section_id;

  let next = await queryOne(
    `SELECT id, section_id, title, video_url, order_index FROM videos
     WHERE section_id = ? AND (order_index > ? OR (order_index = ? AND id > ?))
     ORDER BY order_index, id LIMIT 1`,
    [current.section_id, current.order_index, current.order_index, videoId]
  );

  if (!next) {
    const nextSection = await queryOne(
      `SELECT id FROM sections WHERE subject_id = (SELECT subject_id FROM sections WHERE id = ?) AND order_index > (SELECT order_index FROM sections WHERE id = ?) ORDER BY order_index LIMIT 1`,
      [current.section_id, current.section_id]
    );
    if (nextSection) {
      next = await queryOne(
        'SELECT id, section_id, title, video_url, order_index FROM videos WHERE section_id = ? ORDER BY order_index, id LIMIT 1',
        [nextSection.id]
      );
    }
  }
  return next;
}

// --- Progress ---
async function upsertProgress(userId, videoId, lastWatchedSeconds, completed) {
  await query(
    `INSERT INTO video_progress (user_id, video_id, last_watched_seconds, completed)
     VALUES (?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE last_watched_seconds = VALUES(last_watched_seconds), completed = VALUES(completed)`,
    [userId, videoId, lastWatchedSeconds, completed ? 1 : 0]
  );
}

// --- Enrollments ---
async function enrollUser(userId, subjectId) {
  const [result] = await require('./connection').getPool().execute(
    'INSERT IGNORE INTO enrollments (user_id, subject_id) VALUES (?, ?)',
    [userId, subjectId]
  );
  return result.affectedRows > 0;
}

async function getEnrolledSubjectIds(userId) {
  const rows = await query('SELECT subject_id FROM enrollments WHERE user_id = ?', [userId]);
  return rows.map((r) => r.subject_id);
}

module.exports = {
  createUser,
  findUserByEmail,
  findUserById,
  insertRefreshToken,
  findRefreshToken,
  deleteRefreshToken,
  deleteRefreshTokensByUserId,
  getAllSubjects,
  getSubjectById,
  getSectionsBySubjectId,
  getSectionById,
  getVideosBySectionId,
  getVideoById,
  getVideoProgress,
  getNextVideo: getNextVideoByOrder,
  upsertProgress,
  enrollUser,
  getEnrolledSubjectIds,
};

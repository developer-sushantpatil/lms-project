const router = require('express').Router();
const { authAccess } = require('../middleware/auth');
const { validateBody } = require('../middleware/validateRequest');
const db = require('../db/queries');

const progressSchema = {
  video_id: { required: true, type: 'number' },
  last_watched_seconds: { required: true, type: 'number' },
  completed: { required: false },
};

router.put('/', authAccess, validateBody(progressSchema), async (req, res, next) => {
  try {
    const { video_id, last_watched_seconds, completed } = req.body;
    const video = await db.getVideoById(video_id);
    if (!video) return res.status(404).json({ error: 'Video not found' });
    await db.upsertProgress(req.user.id, video_id, last_watched_seconds, !!completed);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

router.post('/', authAccess, validateBody(progressSchema), async (req, res, next) => {
  try {
    const { video_id, last_watched_seconds, completed } = req.body;
    const video = await db.getVideoById(video_id);
    if (!video) return res.status(404).json({ error: 'Video not found' });
    await db.upsertProgress(req.user.id, video_id, last_watched_seconds, !!completed);
    res.json({ ok: true });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

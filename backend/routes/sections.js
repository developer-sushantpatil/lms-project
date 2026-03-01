const router = require('express').Router();
const { authAccess } = require('../middleware/auth');
const db = require('../db/queries');

router.get('/:id', authAccess, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid section id' });
    const section = await db.getSectionById(id);
    if (!section) return res.status(404).json({ error: 'Section not found' });
    const videos = await db.getVideosBySectionId(id);
    res.json({ section: { ...section, videos } });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

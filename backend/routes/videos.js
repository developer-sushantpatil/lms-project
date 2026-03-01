const router = require('express').Router();
const { authAccess } = require('../middleware/auth');
const db = require('../db/queries');

router.get('/next', authAccess, async (req, res, next) => {
  try {
    const videoId = req.query.video_id ? parseInt(req.query.video_id, 10) : null;
    const sectionId = req.query.section_id ? parseInt(req.query.section_id, 10) : null;
    if (!videoId || isNaN(videoId)) return res.status(400).json({ error: 'video_id is required' });
    const nextVideo = await db.getNextVideo(videoId, sectionId);
    if (!nextVideo) return res.json({ next: null });
    res.json({
      next: {
        id: nextVideo.id,
        section_id: nextVideo.section_id,
        title: nextVideo.title,
        video_url: nextVideo.video_url,
        order_index: nextVideo.order_index,
      },
    });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', authAccess, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid video id' });
    const video = await db.getVideoById(id);
    if (!video) return res.status(404).json({ error: 'Video not found' });
    const progress = await db.getVideoProgress(req.user.id, id);
    res.json({
      id: video.id,
      title: video.title,
      description: video.description,
      video_url: video.video_url,
      section_id: video.section_id,
      order_index: video.order_index,
      last_watched_seconds: progress ? progress.last_watched_seconds : 0,
      completed: progress ? !!progress.completed : false,
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

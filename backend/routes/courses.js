const router = require('express').Router();
const { authAccess } = require('../middleware/auth');
const db = require('../db/queries');

router.get('/', authAccess, async (req, res, next) => {
  try {
    const courses = await db.getAllSubjects();
    const enrolledIds = await db.getEnrolledSubjectIds(req.user.id);
    const list = courses.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      enrolled: enrolledIds.includes(c.id),
    }));
    res.json({ courses: list });
  } catch (e) {
    next(e);
  }
});

router.get('/:id', authAccess, async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) return res.status(400).json({ error: 'Invalid course id' });
    const course = await db.getSubjectById(id);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const enrolledIds = await db.getEnrolledSubjectIds(req.user.id);
    const sections = await db.getSectionsBySubjectId(id);
    const sectionsWithVideos = await Promise.all(
      sections.map(async (s) => {
        const videos = await db.getVideosBySectionId(s.id);
        return { ...s, videos };
      })
    );
    res.json({
      course: {
        ...course,
        enrolled: enrolledIds.includes(id),
        sections: sectionsWithVideos,
      },
    });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

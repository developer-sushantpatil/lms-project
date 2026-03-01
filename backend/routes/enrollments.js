const router = require('express').Router();
const { authAccess } = require('../middleware/auth');
const { validateBody } = require('../middleware/validateRequest');
const db = require('../db/queries');

const enrollSchema = {
  subject_id: { required: true, type: 'number' },
};

router.post('/', authAccess, validateBody(enrollSchema), async (req, res, next) => {
  try {
    const subjectId = parseInt(req.body.subject_id, 10);
    if (isNaN(subjectId)) return res.status(400).json({ error: 'Invalid subject_id' });
    const course = await db.getSubjectById(subjectId);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    const enrolled = await db.enrollUser(req.user.id, subjectId);
    res.status(201).json({ enrolled: true, already_enrolled: !enrolled });
  } catch (e) {
    next(e);
  }
});

module.exports = router;

const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth');
const coursesRoutes = require('./routes/courses');
const sectionsRoutes = require('./routes/sections');
const videosRoutes = require('./routes/videos');
const progressRoutes = require('./routes/progress');
const enrollmentsRoutes = require('./routes/enrollments');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(cookieParser());

app.get('/health', (req, res) => {
  res.json({ ok: true, timestamp: new Date().toISOString() });
});

app.use('/api', authRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/sections', sectionsRoutes);
app.use('/api/videos', videosRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/enrollments', enrollmentsRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.message || 'Internal server error',
  });
});

module.exports = app;

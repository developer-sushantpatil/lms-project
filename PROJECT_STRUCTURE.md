# Project folder structure (Cursor / LMS)

```
d:\courses\
├── backend/                 # Express API
│   ├── config/              # env, app config
│   ├── db/                  # connection, queries
│   ├── middleware/          # auth, validation
│   ├── routes/              # auth, courses, sections, videos, progress, enrollments
│   └── uploads/             # optional: static video files
├── frontend/                # Next.js app
│   └── src/
│       ├── app/             # pages, layout, providers
│       ├── components/       # AuthGuard, Header, CourseSidebar
│       └── lib/             # api client
├── files/                   # misc project files
├── docs/                    # documentation
├── scripts/                 # DB, deploy, or utility scripts
├── schema.sql               # MySQL schema
├── README.md
└── PROJECT_STRUCTURE.md     # this file
```

Open `d:\courses` in Cursor as the workspace to work with this structure.

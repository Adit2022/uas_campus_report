const path = require('path');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const { createIssuesRouter } = require('./routes/issues');
const { makeUploader } = require('./middleware/upload');

const app = express();

app.use(cors({ origin: true, credentials: true }));
app.use(morgan('dev'));
app.use(express.json({ limit: '2mb' }));

const uploadDir = path.join(__dirname, '..', process.env.UPLOAD_DIR || 'uploads');
const uploader = makeUploader(uploadDir);

app.use('/uploads', express.static(uploadDir));
app.get('/api/health', (req, res) => res.json({ ok: true }));

app.use('/api/auth', authRoutes);
app.use('/api/issues', createIssuesRouter(uploader));

const port = Number(process.env.PORT || 5000);
app.listen(port, () => console.log(`Backend running on http://localhost:${port}`));

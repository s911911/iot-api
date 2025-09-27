require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
const cors = require('cors');
const weather = require('weather-js');

const app = express();
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://sjw1006:scsc911911@sit314.3nfdkbv.mongodb.net/?retryWrites=true&w=majority&appName=sit314';

mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 8000 })
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => { console.error('❌ Mongo error:', err.message); process.exit(1); });

const Sensor = require('./models/sensor');

app.post('/api/readings', async (req, res) => {
  try {
    const doc = await Sensor.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get('/api/readings', async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page || '1', 10), 1);
    const limit = Math.max(parseInt(req.query.limit || '20', 10), 1);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      Sensor.find().sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Sensor.countDocuments()
    ]);

    res.json({ page, limit, total, items });
  } catch (e) {
    res.status(500).json({ error: 'server error' });
  }
});

app.get('/api/readings/latest', async (req, res) => {
  try {
    const latest = await Sensor.findLatest(); // 使用上面静态方法
    if (!latest) return res.status(404).json({ error: '暂无读数' });
    res.json(latest);
  } catch (e) {
    res.status(500).json({ error: 'server error' });
  }
});

app.get('/api/readings/:id', async (req, res) => {
  try {
    const doc = await Sensor.findById(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: 'not found' });
    res.json(doc);
  } catch {
    res.status(400).json({ error: 'invalid id' });
  }
});

app.put('/api/readings/:id', async (req, res) => {
  try {
    const doc = await Sensor.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean();
    if (!doc) return res.status(404).json({ error: 'not found' });
    res.json(doc);
  } catch (e) {
    res.status(400).json({ error: 'invalid request' });
  }
});


app.delete('/api/readings/:id', async (req, res) => {
  try {
    const doc = await Sensor.findByIdAndDelete(req.params.id).lean();
    if (!doc) return res.status(404).json({ error: 'not found' });
    res.json({ ok: true });
  } catch {
    res.status(400).json({ error: 'invalid id' });
  }
});

app.get('/api/weather', async (req, res) => {
  const q = (req.query.location || '').trim();
  if (!q) return res.status(400).json({ error: 'location is required' });

  try {
    const results = await new Promise((resolve, reject) => {
      weather.find({ search: q, degreeType: 'C' }, (err, result) => {
        if (err) return reject(err);
        resolve(result || []);
      });
    });
    res.json({ query: q, results });
  } catch (e) {
    res.status(500).json({ error: 'weather lookup failed' });
  }
});

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, mongo: mongoose.connection.readyState === 1 });
});

app.listen(PORT, () => console.log(`🚀 API on http://localhost:${PORT}`));

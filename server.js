const express = require('express');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const path = require('path');

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch(err => console.error('MongoDB connection error:', err));

const runSchema = new mongoose.Schema({
  distance: { type: Number, required: true },
  time: { type: Number, required: true },
  type: { type: String, default: 'run' },
  name: { type: String },
  notes: { type: String },
  date: { type: Date, default: Date.now }
});

const Run = mongoose.model('Run', runSchema);

app.post('/run', async (req, res) => {
  try {
    const { distance, time, type, name, notes } = req.body;
    
    if (!distance || !time) {
      return res.status(400).json({ error: 'Distance and time are required' });
    }
    
    if (distance <= 0 || time <= 0) {
      return res.status(400).json({ error: 'Distance and time must be positive values' });
    }
    
    const pace = time / distance;
    const run = new Run({ distance, time, type, name, notes });
    await run.save();
    
    res.status(201).json({
      message: 'Run saved successfully',
      run: {
        id: run._id,
        distance: run.distance,
        time: run.time,
        type: run.type,
        name: run.name,
        notes: run.notes,
        pace: pace.toFixed(2),
        date: run.date
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/runs', async (req, res) => {
  try {
    const runs = await Run.find().sort({ date: -1 });
    const runsWithPace = runs.map(run => ({
      id: run._id,
      distance: run.distance,
      time: run.time,
      type: run.type,
      name: run.name,
      notes: run.notes,
      pace: (run.time / run.distance).toFixed(2),
      date: run.date
    }));
    res.json(runsWithPace);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/stats', async (req, res) => {
  try {
    const runs = await Run.find();
    
    if (runs.length === 0) {
      return res.json({
        totalDistance: 0,
        totalTime: 0,
        averagePace: 0,
        totalRuns: 0,
        longestRun: 0,
        fastestPace: 0
      });
    }
    
    const totalDistance = runs.reduce((sum, run) => sum + run.distance, 0);
    const totalTime = runs.reduce((sum, run) => sum + run.time, 0);
    const averagePace = totalTime / totalDistance;
    const longestRun = Math.max(...runs.map(r => r.distance));
    const fastestPace = Math.min(...runs.map(r => r.time / r.distance));
    
    res.json({
      totalDistance: parseFloat(totalDistance.toFixed(2)),
      totalTime: parseFloat(totalTime.toFixed(2)),
      averagePace: parseFloat(averagePace.toFixed(2)),
      totalRuns: runs.length,
      longestRun: parseFloat(longestRun.toFixed(2)),
      fastestPace: parseFloat(fastestPace.toFixed(2))
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/run/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const run = await Run.findByIdAndDelete(id);
    
    if (!run) {
      return res.status(404).json({ error: 'Run not found' });
    }
    
    res.json({ message: 'Run deleted successfully', run: { id: run._id } });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/best', async (req, res) => {
  try {
    const runs = await Run.find();
    
    if (runs.length === 0) {
      return res.json({ message: 'No runs recorded yet' });
    }
    
    let bestPace = Infinity;
    let bestRun = null;
    
    runs.forEach(run => {
      const pace = run.time / run.distance;
      if (pace < bestPace) {
        bestPace = pace;
        bestRun = run;
      }
    });
    
    res.json({
      bestPace: parseFloat(bestPace.toFixed(2)),
      distance: bestRun.distance,
      time: bestRun.time,
      date: bestRun.date
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/records', async (req, res) => {
  try {
    const runs = await Run.find();
    
    if (runs.length === 0) {
      return res.json({ message: 'No runs recorded yet' });
    }
    
    const longestRun = runs.reduce((best, run) => run.distance > best.distance ? run : best, runs[0]);
    const fastestRun = runs.reduce((best, run) => {
      const pace = run.time / run.distance;
      const bestPace = best.time / best.distance;
      return pace < bestPace ? run : best;
    }, runs[0]);
    
    res.json({
      longestRun: {
        distance: longestRun.distance,
        time: longestRun.time,
        pace: (longestRun.time / longestRun.distance).toFixed(2),
        date: longestRun.date
      },
      fastestRun: {
        distance: fastestRun.distance,
        time: fastestRun.time,
        pace: (fastestRun.time / fastestRun.distance).toFixed(2),
        date: fastestRun.date
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

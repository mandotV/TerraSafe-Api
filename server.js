import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import { Data, Notification } from './models/Data.js';

const app = express();
app.use(cors());
app.use(express.json());

mongoose.connect('mongodb://127.0.0.1:27017/slopeguarddb')
  .then(() => console.log('Connected to Local Database'))
  .catch((err) => console.error('MongoDB Connection Error:', err));

function getPHTDate(dateInput = new Date()) {
  const date = new Date(dateInput);
  const phtOffsetMs = 8 * 60 * 60 * 1000;
  const phtDate = new Date(date.getTime() + phtOffsetMs);
  return phtDate.toISOString().replace('Z', '+08:00');
}

app.get('/', (req, res) => {
  res.send('SlopeGuard API Server is running');
});

// GET
app.get('/api/getMonitoringData', async (req, res) => {
  try {
    const currentPHT = getPHTDate();
    const twentyFourHoursAgoMs = Date.now() - (24 * 60 * 60 * 1000);
    const phtCutoff = getPHTDate(twentyFourHoursAgoMs);

    const sensorReadings = await Data.find({
      dateTime: { $gte: phtCutoff, $lte: currentPHT }
    })
    .sort({ dateTime: -1 })
    .limit(10);
    res.json(sensorReadings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/getNotifications', async (req, res) => {
  try {
    const notificationData = await Notification.find().sort({ dateTime: -1 }).limit(8);
    res.json(notificationData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

//POST

app.post('/api/addMonitoringData', async (req, res) => {
  try {
    const { pitch, roll, rainfallLevel, soilMoisture } = req.body;
    const newMonitoringData = new Data({
      dateTime: getPHTDate(),
      //statusId: 4,
      //status: statusMessage,
      mpu: {
        pitch: pitch,
        roll: roll
      },
      soilMoisture: {
        percentage: soilMoisture
      },
      tippingBucket:{
        rainfallLavel: rainfallLevel
      }
    });

    await newMonitoringData.save();
    res.status(201).json({ message: 'New Data Monitoring created successfully', payload: newMonitoringData });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/createNotification', async (req, res) => {
  try {
    const { message, title } = req.body;

    const newAlert = new Notification({
      dateTime: getPHTDate(),
      message: message,
      title: title
    });

    await newAlert.save();
    res.status(201).json({ message: 'Notification created successfully', alert: newAlert });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(5000, '0.0.0.0', () => console.log('Server running on http://localhost:5000'));
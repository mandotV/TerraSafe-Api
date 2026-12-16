import mongoose from 'mongoose';

const dataSchema = new mongoose.Schema({
  dateTime: { type: String, required: true },
  status: { type: String, required: false },
  mpu: {
    pitch: { type: Number, required: true },
    roll: { type: Number, required: true }
  },
  soilMoisture: {
    percentage: { type: Number, required: true }
  },
  tippingBucket: {
    rainfallLavel: { type: Number, required: true }
  }
}, { collection: 'monitoringData' });

const notifSchema = new mongoose.Schema({
  dateTime: { type: String, required: true },
  message: { type: String, required: false },
  title: { type: String, required: false },
}, { collection: 'notificationData' });

const Data = mongoose.model('Data', dataSchema);
const Notification = mongoose.model('Notification', notifSchema);

export { Data, Notification };
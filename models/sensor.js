const mongoose = require('mongoose');

const SensorSchema = new mongoose.Schema(
  {    
    id: { type: Number, unique: true, sparse: true },

    name: { type: String, required: true },             
    address: { type: String },                          
    time: { type: Date, default: Date.now },           
    temperature: { type: Number, required: true }       
  },
  { timestamps: true }
);

SensorSchema.index({ createdAt: -1 });

SensorSchema.statics.findLatest = function () {
  return this.findOne().sort({ createdAt: -1 }).lean();
};

module.exports = mongoose.model('Sensor', SensorSchema);
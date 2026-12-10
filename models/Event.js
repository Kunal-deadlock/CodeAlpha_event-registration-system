const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true },
    description: { type: String, required: [true, 'Description is required'] },
    date: { type: Date, required: [true, 'Date is required'] },
    location: { type: String, required: [true, 'Location is required'], trim: true },
    capacity: { type: Number, required: [true, 'Capacity is required'], min: 1 },
    price: { type: Number, default: 0 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Event', eventSchema);

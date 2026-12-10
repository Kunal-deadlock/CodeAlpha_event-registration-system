const mongoose = require('mongoose');

const registrationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
    status: {
      type: String,
      enum: ['registered', 'cancelled'],
      default: 'registered',
    },
    registeredAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

// Prevent duplicate active registrations for the same user+event
registrationSchema.index(
  { user: 1, event: 1, status: 1 },
  { unique: true, partialFilterExpression: { status: 'registered' } }
);

module.exports = mongoose.model('Registration', registrationSchema);

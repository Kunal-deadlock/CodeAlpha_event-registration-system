const Registration = require('../models/Registration');
const Event = require('../models/Event');
const mongoose = require('mongoose');

exports.registerForEvent = async (req, res) => {
  try {
    const { eventId } = req.body;

    if (!eventId) {
      return res.status(400).json({ error: 'Event ID is required' });
    }

    if (!mongoose.Types.ObjectId.isValid(eventId)) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check event exists and has capacity
    const event = await Event.findById(eventId);
    if (!event) {
      return res.status(404).json({ error: 'Event not found' });
    }

    // Check for existing active registration
    const existingRegistration = await Registration.findOne({
      user: req.user.id,
      event: eventId,
      status: 'registered',
    });
    if (existingRegistration) {
      return res.status(400).json({ error: 'Already registered for this event' });
    }

    // Check capacity
    const registrationCount = await Registration.countDocuments({
      event: eventId,
      status: 'registered',
    });
    if (registrationCount >= event.capacity) {
      return res.status(400).json({ error: 'Event is at full capacity' });
    }

    const registration = await Registration.create({
      user: req.user.id,
      event: eventId,
      status: 'registered',
    });

    res.status(201).json(registration);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getMyRegistrations = async (req, res) => {
  try {
    const registrations = await Registration.find({
      user: req.user.id,
      status: 'registered',
    }).populate('event');

    res.json(registrations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.cancelRegistration = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    const registration = await Registration.findById(req.params.id);
    if (!registration) {
      return res.status(404).json({ error: 'Registration not found' });
    }

    // Ownership check
    if (registration.user.toString() !== req.user.id) {
      return res.status(403).json({ error: 'Not authorized to cancel this registration' });
    }

    registration.status = 'cancelled';
    await registration.save();

    res.json(registration);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

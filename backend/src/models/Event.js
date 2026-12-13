import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    trim: true,
    uppercase: true,
    minlength: 3,
    maxlength: 32,
    match: /^[A-Z0-9-]+$/
  },
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 120 },
  venue: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, required: true, trim: true, maxlength: 60 },
  startsAt: { type: Date, required: true, index: true },
  ticketPrice: { type: Number, required: true, min: 0 },
  availableSeats: { type: Number, required: true, min: 0, validate: Number.isInteger },
  description: { type: String, required: true, trim: true, maxlength: 5000 }
}, { timestamps: true });

eventSchema.index({ code: 1 }, { unique: true });
eventSchema.index({ startsAt: 1, category: 1 });
eventSchema.index({ venue: 1 });
eventSchema.index({ ticketPrice: 1 });

export const Event = mongoose.models.Event || mongoose.model('Event', eventSchema);

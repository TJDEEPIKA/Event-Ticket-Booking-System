import { Event } from '../models/Event.js';

function conflictFromDuplicate(error) {
  if (error.code !== 11000) throw error;
  const conflict = new Error('An event with this code already exists');
  conflict.status = 409;
  throw conflict;
}

export async function listUpcomingEvents() {
  return Event.find({ startsAt: { $gt: new Date() } }).sort({ startsAt: 1 }).limit(100);
}

export async function getEventById(id) {
  const event = await Event.findById(id);
  if (!event) {
    const error = new Error('Event not found');
    error.status = 404;
    throw error;
  }
  return event;
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function searchUpcomingEvents(filters) {
  const criteria = { startsAt: { $gt: new Date() } };
  for (const field of ['name', 'venue', 'category']) {
    if (filters[field]) criteria[field] = { $regex: escapeRegex(filters[field]), $options: 'i' };
  }
  if (filters.startDate) criteria.startsAt.$gte = new Date(filters.startDate);
  if (filters.endDate) criteria.startsAt.$lte = new Date(filters.endDate);
  if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
    criteria.ticketPrice = {};
    if (filters.minPrice !== undefined) criteria.ticketPrice.$gte = Number(filters.minPrice);
    if (filters.maxPrice !== undefined) criteria.ticketPrice.$lte = Number(filters.maxPrice);
  }
  return Event.find(criteria).sort({ startsAt: 1 }).limit(100);
}

export async function createEvent(data) {
  try {
    return await Event.create(data);
  } catch (error) {
    return conflictFromDuplicate(error);
  }
}

export async function updateEvent(id, data) {
  try {
    const event = await Event.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    if (!event) {
      const error = new Error('Event not found');
      error.status = 404;
      throw error;
    }
    return event;
  } catch (error) {
    return conflictFromDuplicate(error);
  }
}

export async function addEventSeats(id, seats) {
  const event = await Event.findByIdAndUpdate(id, { $inc: { availableSeats: seats } }, { new: true });
  if (!event) {
    const error = new Error('Event not found');
    error.status = 404;
    throw error;
  }
  return event;
}

export async function deleteEvent(id) {
  const event = await Event.findByIdAndDelete(id);
  if (!event) {
    const error = new Error('Event not found');
    error.status = 404;
    throw error;
  }
  return event;
}

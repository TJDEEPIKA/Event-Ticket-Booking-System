import { addEventSeats, createEvent, deleteEvent, getEventById, listUpcomingEvents, searchUpcomingEvents, updateEvent } from '../services/eventService.js';

export async function getEvents(_request, response) {
  response.status(200).json({ events: await listUpcomingEvents() });
}

export async function searchEvents(request, response) {
  response.status(200).json({ events: await searchUpcomingEvents(request.query) });
}

export async function getEvent(request, response) {
  response.status(200).json({ event: await getEventById(request.params.id) });
}

export async function postEvent(request, response) {
  response.status(201).json({ event: await createEvent(request.body) });
}

export async function putEvent(request, response) {
  response.status(200).json({ event: await updateEvent(request.params.id, request.body) });
}

export async function postAddSeats(request, response) {
  response.status(200).json({ event: await addEventSeats(request.params.id, request.body.seats) });
}

export async function removeEvent(request, response) {
  await deleteEvent(request.params.id);
  response.status(204).end();
}

import client from "./client";

export const listEvents = () => client.get("/events");
export const searchEvents = (params) => client.get("/events/search", { params });
export const createEvent = (data) => client.post("/events", data);
export const updateEvent = (id, data) => client.put(`/events/${id}`, data);
export const deleteEvent = (id) => client.delete(`/events/${id}`);
export const addSeats = (id, seats) => client.post(`/events/${id}/add-seats`, { seats });
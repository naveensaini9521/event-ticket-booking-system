import client from "./client";

export const listEvents = () => client.get("/api/events");
export const searchEvents = (params) => client.get("/api/events/search", { params });
export const createEvent = (data) => client.post("/api/events", data);
export const updateEvent = (id, data) => client.put(`/api/events/${id}`, data);
export const deleteEvent = (id) => client.delete(`/api/events/${id}`);
export const addSeats = (id, seats) =>
    client.post(`/api/events/${id}/add-seats`, { seats });
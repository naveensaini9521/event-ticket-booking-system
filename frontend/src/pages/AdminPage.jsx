import { useEffect, useState } from "react";
import { listEvents, createEvent, deleteEvent, addSeats } from "../api/events";

const CATEGORIES = ["concert", "conference", "sports", "theatre"];

const emptyForm = {
    event_code: "",
    name: "",
    venue: "",
    category: "concert",
    event_datetime: "",
    ticket_price: "",
    total_seats: "",
};

export default function AdminPage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [seatsInput, setSeatsInput] = useState({});

    const fetchEvents = () => {
        setLoading(true);
        listEvents()
            .then((res) => setEvents(res.data))
            .catch((err) => setError(err.response?.data?.detail || "Failed to load events"))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const showToast = (msg) => {
        setToast(msg);
        setTimeout(() => setToast(""), 4000);
    };

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await createEvent({
                ...form,
                ticket_price: Number(form.ticket_price),
                total_seats: Number(form.total_seats),
            });
            setForm(emptyForm);
            showToast("Event created successfully");
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to create event");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Delete this event? This cannot be undone.")) return;
        try {
            await deleteEvent(id);
            showToast("Event deleted");
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.detail || "Cannot delete (bookings may exist)");
        }
    };

    const handleAddSeats = async (eventId) => {
        const seats = Number(seatsInput[eventId] || 0);
        if (!Number.isInteger(seats) || seats < 1) {
            setError("Seats must be a whole number of at least 1");
            return;
        }
        try {
            await addSeats(eventId, seats);
            showToast(`${seats} seats added`);
            setSeatsInput({ ...seatsInput, [eventId]: "" });
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to add seats");
        }
    };

    return (
        <div className="max-w-7xl mx-auto px-4 py-12">
            {toast && (
                <div className="fixed top-20 right-4 bg-emerald-600 text-white px-6 py-3 rounded-lg shadow-lg z-50">
                    {toast}
                </div>
            )}

            <h1 className="text-3xl font-bold text-slate-800 mb-2">Admin Panel</h1>
            <p className="text-slate-500 mb-8">Manage events, seats, and availability</p>

            {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
                    {error}
                </div>
            )}

            {/* Create Event Form */}
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8">
                <h2 className="text-xl font-bold text-slate-800 mb-4">Create New Event</h2>
                <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input
                        name="event_code"
                        placeholder="Event code (e.g. ROCK2027)"
                        value={form.event_code}
                        onChange={handleChange}
                        required
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <input
                        name="name"
                        placeholder="Event name"
                        value={form.name}
                        onChange={handleChange}
                        required
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <input
                        name="venue"
                        placeholder="Venue"
                        value={form.venue}
                        onChange={handleChange}
                        required
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <select
                        name="category"
                        value={form.category}
                        onChange={handleChange}
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    >
                        {CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                                {c}
                            </option>
                        ))}
                    </select>
                    <input
                        name="event_datetime"
                        type="datetime-local"
                        value={form.event_datetime}
                        onChange={handleChange}
                        required
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <input
                        name="ticket_price"
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder="Ticket price (₹)"
                        value={form.ticket_price}
                        onChange={handleChange}
                        required
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <input
                        name="total_seats"
                        type="number"
                        min="1"
                        step="1"
                        placeholder="Total seats"
                        value={form.total_seats}
                        onChange={handleChange}
                        required
                        className="px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none"
                    />
                    <button
                        type="submit"
                        disabled={submitting}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold py-2.5 rounded-lg transition-colors"
                    >
                        {submitting ? "Creating..." : "Create Event"}
                    </button>
                </form>
            </div>

            {/* Event List */}
            <h2 className="text-xl font-bold text-slate-800 mb-4">All Events</h2>

            {loading ? (
                <div className="text-center py-10 text-slate-500">Loading...</div>
            ) : events.length === 0 ? (
                <div className="bg-white rounded-xl shadow-sm p-8 text-center text-slate-500">
                    No events yet. Create your first one above.
                </div>
            ) : (
                <div className="space-y-3">
                    {events.map((event) => (
                        <div
                            key={event.id}
                            className="bg-white rounded-xl shadow-sm p-5 flex flex-col lg:flex-row gap-4 lg:items-center"
                        >
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-1">
                                    <h3 className="text-lg font-bold text-slate-800">{event.name}</h3>
                                    <span className="text-xs font-semibold uppercase text-slate-400 tracking-wide">
                                        {event.event_code}
                                    </span>
                                </div>
                                <p className="text-sm text-slate-500">
                                    {event.category} • {event.venue} •{" "}
                                    {new Date(event.event_datetime).toLocaleDateString()} • ₹
                                    {event.ticket_price}
                                </p>
                                <p className="text-sm mt-1">
                                    Seats:{" "}
                                    <span className="font-semibold text-emerald-600">
                                        {event.available_seats}
                                    </span>{" "}
                                    / {event.total_seats}
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <input
                                    type="number"
                                    min="1"
                                    placeholder="+Seats"
                                    value={seatsInput[event.id] || ""}
                                    onChange={(e) =>
                                        setSeatsInput({ ...seatsInput, [event.id]: e.target.value })
                                    }
                                    className="w-24 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                />
                                <button
                                    onClick={() => handleAddSeats(event.id)}
                                    className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
                                >
                                    Add
                                </button>
                                <button
                                    onClick={() => handleDelete(event.id)}
                                    className="bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium px-4 py-2 rounded-lg border border-red-200 transition-colors"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
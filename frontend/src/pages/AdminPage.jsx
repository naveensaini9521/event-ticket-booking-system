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

function StatCard({ icon, label, value, accent }) {
    return (
        <div className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm">
            <div className={`text-2xl mb-2 ${accent}`}>{icon}</div>
            <div className="text-2xl font-extrabold text-slate-800">{value}</div>
            <div className="text-xs text-slate-500 uppercase tracking-wide">{label}</div>
        </div>
    );
}

export default function AdminPage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [seatsInput, setSeatsInput] = useState({});
    const [showForm, setShowForm] = useState(false);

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

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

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
            setShowForm(false);
            showToast("Event created successfully");
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to create event");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Delete "${name}"? This cannot be undone.`)) return;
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

    const totalSeats = events.reduce((s, e) => s + e.total_seats, 0);
    const availableSeats = events.reduce((s, e) => s + e.available_seats, 0);
    const bookedSeats = totalSeats - availableSeats;

    return (
        <div className="bg-slate-50 min-h-screen">
            {toast && (
                <div className="fixed top-20 right-4 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-2xl z-50 animate-fadeIn font-medium">
                    {toast}
                </div>
            )}

            {/* Header */}
            <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-amber-400/10 border border-amber-400/30 rounded-full px-4 py-1 text-sm font-medium text-amber-300 mb-3">
                                ⚡ Admin
                            </div>
                            <h1 className="text-4xl font-extrabold">Admin Panel</h1>
                            <p className="text-slate-300 mt-1">Manage events, seats, and inventory.</p>
                        </div>
                        <button
                            onClick={() => setShowForm(!showForm)}
                            className="bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold px-6 py-3 rounded-xl shadow-lg shadow-emerald-500/30 transition"
                        >
                            {showForm ? "✕ Close Form" : "+ New Event"}
                        </button>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <StatCard icon="🎪" label="Events" value={events.length} accent="text-indigo-500" />
                    <StatCard icon="💺" label="Total seats" value={totalSeats} accent="text-cyan-500" />
                    <StatCard icon="✅" label="Available" value={availableSeats} accent="text-emerald-500" />
                    <StatCard icon="🎟️" label="Booked" value={bookedSeats} accent="text-rose-500" />
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
                        {error}
                    </div>
                )}

                {/* Create form */}
                {showForm && (
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 mb-8 animate-fadeIn">
                        <h2 className="text-xl font-bold text-slate-800 mb-4">Create New Event</h2>
                        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <input
                                name="event_code"
                                placeholder="Event code (e.g. ROCK2027)"
                                value={form.event_code}
                                onChange={handleChange}
                                required
                                className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                            />
                            <input
                                name="name"
                                placeholder="Event name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                            />
                            <input
                                name="venue"
                                placeholder="Venue"
                                value={form.venue}
                                onChange={handleChange}
                                required
                                className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                            />
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                            <input
                                name="event_datetime"
                                type="datetime-local"
                                value={form.event_datetime}
                                onChange={handleChange}
                                required
                                className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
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
                                className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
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
                                className="px-4 py-3 border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition"
                            />
                            <button
                                type="submit"
                                disabled={submitting}
                                className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold py-3 rounded-xl transition"
                            >
                                {submitting ? "Creating..." : "Create Event"}
                            </button>
                        </form>
                    </div>
                )}

                {/* Events list */}
                <h2 className="text-2xl font-extrabold text-slate-800 mb-4">All Events</h2>

                {loading ? (
                    <div className="space-y-3">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl p-5 animate-pulse border border-slate-100">
                                <div className="h-4 bg-slate-200 rounded w-1/3 mb-2" />
                                <div className="h-3 bg-slate-200 rounded w-1/2" />
                            </div>
                        ))}
                    </div>
                ) : events.length === 0 ? (
                    <div className="bg-white rounded-2xl p-16 text-center border border-slate-100">
                        <div className="text-6xl mb-4">🎪</div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">No events yet</h3>
                        <p className="text-slate-500 mb-6">Create your first event using the button above.</p>
                    </div>
                ) : (
                    <div className="space-y-3">
                        {events.map((event) => {
                            const pct = Math.round((event.available_seats / Math.max(event.total_seats, 1)) * 100);
                            return (
                                <div
                                    key={event.id}
                                    className="bg-white rounded-2xl shadow-sm hover:shadow-md transition-all p-5 flex flex-col lg:flex-row gap-4 lg:items-center border border-slate-100"
                                >
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-1 flex-wrap">
                                            <h3 className="text-lg font-bold text-slate-800">{event.name}</h3>
                                            <span className="text-xs font-bold uppercase text-slate-400 tracking-wider bg-slate-100 px-2 py-0.5 rounded">
                                                {event.event_code}
                                            </span>
                                            <span className="text-xs font-semibold uppercase text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                                                {event.category}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-500">
                                            📍 {event.venue} &middot;{" "}
                                            📅 {new Date(event.event_datetime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} &middot;{" "}
                                            💵 ₹{Number(event.ticket_price).toLocaleString("en-IN")}
                                        </p>
                                        <div className="mt-2 flex items-center gap-3">
                                            <div className="w-40 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full rounded-full ${pct > 30 ? "bg-emerald-500" : "bg-amber-500"}`}
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                            <span className="text-xs text-slate-600 font-medium">
                                                {event.available_seats} / {event.total_seats} available
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2 flex-wrap">
                                        <input
                                            type="number"
                                            min="1"
                                            placeholder="+Seats"
                                            value={seatsInput[event.id] || ""}
                                            onChange={(e) => setSeatsInput({ ...seatsInput, [event.id]: e.target.value })}
                                            className="w-24 px-3 py-2 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                                        />
                                        <button
                                            onClick={() => handleAddSeats(event.id)}
                                            className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-4 py-2 rounded-xl transition"
                                        >
                                            Add
                                        </button>
                                        <button
                                            onClick={() => handleDelete(event.id, event.name)}
                                            className="bg-red-50 hover:bg-red-100 text-red-600 text-sm font-semibold px-4 py-2 rounded-xl border border-red-200 transition"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
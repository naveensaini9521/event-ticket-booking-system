import { useEffect, useState } from "react";
import {
    listEvents,
    createEvent,
    updateEvent,
    deleteEvent,
    addSeats,
} from "../api/events";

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

function EditModal({ event, onClose, onSaved }) {
    // Format date for datetime-local input
    const formatDateForInput = (dateString) => {
        const d = new Date(dateString);
        const pad = (n) => n.toString().padStart(2, "0");
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    };

    const [form, setForm] = useState({
        event_code: event.event_code,
        name: event.name,
        venue: event.venue,
        category: event.category,
        event_datetime: formatDateForInput(event.event_datetime),
        ticket_price: event.ticket_price,
        total_seats: event.total_seats,
    });
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        try {
            await updateEvent(event.id, {
                ...form,
                ticket_price: Number(form.ticket_price),
                total_seats: Number(form.total_seats),
            });
            onSaved();
        } catch (err) {
            setError(err.response?.data?.detail || "Update failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 px-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden animate-fadeIn"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div>
                        <h2 className="text-xl font-extrabold text-slate-900">
                            Edit Event
                        </h2>
                        <p className="text-sm text-slate-500 mt-0.5">Update the details for "{event.name}"</p>
                    </div>
                    <button onClick={onClose} className="text-slate-400 hover:text-slate-700 text-2xl font-bold p-2 leading-none">
                        &times;
                    </button>
                </div>

                <div className="p-6">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-start gap-2">
                            <span className="text-red-500 mt-0.5">⚠️</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Event Code</label>
                            <input
                                name="event_code"
                                value={form.event_code}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all font-mono text-sm"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Category</label>
                            <select
                                name="category"
                                value={form.category}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all capitalize"
                            >
                                {CATEGORIES.map((c) => (
                                    <option key={c} value={c}>{c}</option>
                                ))}
                            </select>
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Event Name</label>
                            <input
                                name="name"
                                value={form.name}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Venue</label>
                            <input
                                name="venue"
                                value={form.venue}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>

                        <div className="md:col-span-2">
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Date & Time</label>
                            <input
                                name="event_datetime"
                                type="datetime-local"
                                value={form.event_datetime}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Ticket Price (₹)</label>
                            <input
                                name="ticket_price"
                                type="number"
                                step="0.01"
                                min="0"
                                value={form.ticket_price}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-600 uppercase tracking-wide mb-1.5">Total Seats</label>
                            <input
                                name="total_seats"
                                type="number"
                                min="1"
                                value={form.total_seats}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            />
                        </div>

                        <div className="md:col-span-2 flex gap-3 pt-4 border-t border-slate-100 mt-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="flex-1 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold py-2.5 rounded-lg transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={loading}
                                className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2.5 rounded-lg transition-colors shadow-sm"
                            >
                                {loading ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function AdminEvents() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [toast, setToast] = useState("");
    const [form, setForm] = useState(emptyForm);
    const [submitting, setSubmitting] = useState(false);
    const [seatsInput, setSeatsInput] = useState({});
    const [showForm, setShowForm] = useState(false);
    const [editing, setEditing] = useState(null);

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

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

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
            showToast("Event published successfully");
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to create event");
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id, name) => {
        if (!window.confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) return;
        try {
            await deleteEvent(id);
            showToast("Event deleted");
            fetchEvents();
        } catch (err) {
            setError(err.response?.data?.detail || "Cannot delete event with existing bookings");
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
        <div className="bg-slate-50 min-h-screen pb-12">
            {toast && (
                <div className="fixed top-20 right-4 bg-slate-900 text-white px-6 py-3 rounded-lg shadow-2xl z-50 animate-fadeIn font-medium flex items-center gap-2">
                    <span className="text-emerald-400">✓</span> {toast}
                </div>
            )}

            {/* Header */}
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                            All Events
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            {events.length} event{events.length === 1 ? "" : "s"} listed
                        </p>
                    </div>
                    <button
                        onClick={() => setShowForm(!showForm)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors shadow-sm active:scale-95"
                    >
                        {showForm ? "Close Form" : "+ Create Event"}
                    </button>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-start gap-2">
                        <span className="text-red-500 mt-0.5">⚠️</span>
                        {error}
                    </div>
                )}

                {/* Create Form */}
                {showForm && (
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 mb-8 animate-fadeIn">
                        <h2 className="text-lg font-bold text-slate-900 mb-5">Publish New Event</h2>
                        <form onSubmit={handleCreate} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="md:col-span-1">
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Event Code</label>
                                <input name="event_code" placeholder="e.g. ROCK01" value={form.event_code} onChange={handleChange} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none font-mono text-sm" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Event Name</label>
                                <input name="name" placeholder="Event Name" value={form.name} onChange={handleChange} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div className="md:col-span-2">
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Venue</label>
                                <input name="venue" placeholder="Venue" value={form.venue} onChange={handleChange} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Category</label>
                                <select name="category" value={form.category} onChange={handleChange} className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none capitalize">
                                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Date & Time</label>
                                <input name="event_datetime" type="datetime-local" value={form.event_datetime} onChange={handleChange} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Price (₹)</label>
                                <input name="ticket_price" type="number" min="0" step="0.01" placeholder="0.00" value={form.ticket_price} onChange={handleChange} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div>
                                <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide mb-1">Total Seats</label>
                                <input name="total_seats" type="number" min="1" placeholder="0" value={form.total_seats} onChange={handleChange} required className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none" />
                            </div>
                            <div className="md:col-span-3 pt-2">
                                <button type="submit" disabled={submitting} className="w-full md:w-auto bg-slate-900 hover:bg-slate-800 disabled:bg-slate-400 text-white font-semibold px-8 py-2.5 rounded-lg transition-colors shadow-sm">
                                    {submitting ? "Publishing..." : "Publish Event"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                {/* Data Table */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm text-slate-600">
                            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase font-semibold text-slate-500">
                                <tr>
                                    <th className="px-6 py-4">Event</th>
                                    <th className="px-6 py-4">Date & Venue</th>
                                    <th className="px-6 py-4">Price</th>
                                    <th className="px-6 py-4">Capacity</th>
                                    <th className="px-6 py-4 text-right min-w-[280px]">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-400 animate-pulse">Loading events...</td>
                                    </tr>
                                ) : events.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-12 text-center text-slate-400">No events found. Create one to get started.</td>
                                    </tr>
                                ) : (
                                    events.map((event) => (
                                        <tr key={event.id} className="hover:bg-slate-50 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-900">{event.name}</div>
                                                <div className="text-xs font-mono text-slate-400 mt-1">{event.event_code} &middot; <span className="uppercase">{event.category}</span></div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="font-medium text-slate-700">{new Date(event.event_datetime).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</div>
                                                <div className="text-xs text-slate-400 mt-1">{event.venue}</div>
                                            </td>
                                            <td className="px-6 py-4 font-bold text-slate-900">
                                                ₹{Number(event.ticket_price).toLocaleString("en-IN")}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-slate-900">{event.available_seats}</span>
                                                    <span className="text-xs text-slate-400">/ {event.total_seats}</span>
                                                </div>
                                                <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-2 overflow-hidden">
                                                    <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${Math.round((event.available_seats / Math.max(event.total_seats, 1)) * 100)}%` }} />
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    {/* Add Seats Input Group */}
                                                    <div className="flex items-center border border-slate-300 rounded-lg overflow-hidden bg-white focus-within:ring-2 focus-within:ring-blue-500 transition-all">
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            placeholder="+ Seats"
                                                            value={seatsInput[event.id] || ""}
                                                            onChange={(e) => setSeatsInput({ ...seatsInput, [event.id]: e.target.value })}
                                                            className="w-20 px-2 py-1.5 outline-none text-sm bg-transparent"
                                                        />
                                                        <button
                                                            onClick={() => handleAddSeats(event.id)}
                                                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 font-bold text-xs transition-colors border-l border-slate-300"
                                                        >
                                                            ADD
                                                        </button>
                                                    </div>

                                                    {/* Edit / Delete Actions */}
                                                    <button
                                                        onClick={() => setEditing(event)}
                                                        className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-semibold px-3 py-1.5 rounded-lg transition-colors text-xs uppercase tracking-wide"
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(event.id, event.name)}
                                                        className="text-red-500 hover:text-red-700 hover:bg-red-50 font-semibold px-3 py-1.5 rounded-lg transition-colors text-xs uppercase tracking-wide"
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {editing && (
                <EditModal
                    event={editing}
                    onClose={() => setEditing(null)}
                    onSaved={() => {
                        setEditing(null);
                        showToast("Event updated");
                        fetchEvents();
                    }}
                />
            )}
        </div>
    );
}
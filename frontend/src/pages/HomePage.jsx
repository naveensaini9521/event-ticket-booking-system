import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { listEvents, searchEvents } from "../api/events";
import { useAuth } from "../context/AuthContext";
import BookModal from "../components/BookModal";

const CATEGORIES = [
    { key: "", label: "All", emoji: "🎫" },
    { key: "concert", label: "Concerts", emoji: "🎵" },
    { key: "conference", label: "Conferences", emoji: "🎤" },
    { key: "sports", label: "Sports", emoji: "⚽" },
    { key: "theatre", label: "Theatre", emoji: "🎭" },
];

const CATEGORY_GRADIENTS = {
    concert: "from-fuchsia-500 to-rose-500",
    conference: "from-sky-500 to-indigo-600",
    sports: "from-orange-500 to-red-600",
    theatre: "from-violet-500 to-purple-700",
};

function EventCard({ event, onBook, user }) {
    const soldOut = event.available_seats === 0;
    const date = new Date(event.event_datetime);
    const gradient = CATEGORY_GRADIENTS[event.category] || "from-slate-600 to-slate-800";
    const seatPct = Math.round((event.available_seats / Math.max(event.total_seats, 1)) * 100);

    return (
        <div className="group bg-white rounded-2xl shadow-sm hover:shadow-2xl transition-all duration-300 overflow-hidden flex flex-col border border-slate-100 hover:-translate-y-1">
            <div className={`relative h-44 bg-gradient-to-br ${gradient} p-6 flex flex-col justify-between text-white overflow-hidden`}>
                <div className="absolute -right-8 -top-8 w-32 h-32 bg-white/10 rounded-full" />
                <div className="absolute -right-2 -bottom-6 w-20 h-20 bg-white/10 rounded-full" />
                <div className="relative z-10 flex items-start justify-between">
                    <span className="text-xs font-bold uppercase tracking-widest bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full">
                        {event.category}
                    </span>
                    <div className="text-center bg-white/20 backdrop-blur-sm rounded-xl px-3 py-1.5">
                        <div className="text-xs font-medium leading-none">
                            {date.toLocaleString("en", { month: "short" }).toUpperCase()}
                        </div>
                        <div className="text-lg font-extrabold leading-none mt-0.5">{date.getDate()}</div>
                    </div>
                </div>
                <h3 className="relative z-10 text-xl font-bold leading-tight line-clamp-2">{event.name}</h3>
            </div>

            <div className="p-5 flex-1 flex flex-col">
                <div className="text-sm text-slate-600 space-y-1.5 mb-4">
                    <p className="flex items-center gap-2">
                        <span className="text-slate-400">📍</span> {event.venue}
                    </p>
                    <p className="flex items-center gap-2">
                        <span className="text-slate-400">🕐</span>
                        {date.toLocaleTimeString("en", { hour: "2-digit", minute: "2-digit" })}
                    </p>
                </div>

                <div className="mb-4">
                    <div className="flex justify-between text-xs text-slate-500 mb-1">
                        <span>Seats available</span>
                        <span className={soldOut ? "text-red-500 font-semibold" : "font-medium"}>
                            {event.available_seats} / {event.total_seats}
                        </span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                            className={`h-full rounded-full transition-all ${soldOut ? "bg-red-400" : seatPct > 30 ? "bg-emerald-500" : "bg-amber-500"}`}
                            style={{ width: `${seatPct}%` }}
                        />
                    </div>
                </div>

                <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                        <p className="text-xs text-slate-400 uppercase tracking-wide">From</p>
                        <p className="text-xl font-extrabold text-slate-800">
                            ₹{Number(event.ticket_price).toLocaleString("en-IN")}
                        </p>
                    </div>
                    {user ? (
                        <button
                            onClick={() => onBook(event)}
                            disabled={soldOut}
                            className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all ${soldOut
                                    ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                                    : "bg-slate-900 hover:bg-slate-800 text-white shadow-md hover:shadow-lg"
                                }`}
                        >
                            {soldOut ? "Sold Out" : "Book Now"}
                        </button>
                    ) : (
                        <Link
                            to="/login"
                            className="px-5 py-2.5 rounded-xl text-sm font-semibold bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors"
                        >
                            Login to Book
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}

export default function HomePage() {
    const [events, setEvents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState("");
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [category, setCategory] = useState("");
    const [query, setQuery] = useState("");
    const { user } = useAuth();

    const fetchEvents = (params = {}) => {
        setLoading(true);
        const req = Object.keys(params).length > 0 ? searchEvents(params) : listEvents();
        req
            .then((res) => setEvents(res.data))
            .catch((err) => console.error(err))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        fetchEvents();
    }, []);

    const handleCategory = (key) => {
        setCategory(key);
        const params = {};
        if (key) params.category = key;
        if (query) params.name = query;
        fetchEvents(params);
    };

    const handleSearch = (e) => {
        e.preventDefault();
        const params = {};
        if (query) params.name = query;
        if (category) params.category = category;
        fetchEvents(params);
    };

    const handleBookingSuccess = () => {
        setSelectedEvent(null);
        setToast("🎉 Booking confirmed! Check My Bookings.");
        fetchEvents(category ? { category } : {});
        setTimeout(() => setToast(""), 4500);
    };

    const stats = useMemo(() => {
        const totalSeats = events.reduce((sum, e) => sum + e.available_seats, 0);
        return { count: events.length, seats: totalSeats };
    }, [events]);

    return (
        <div className="bg-slate-50 min-h-screen">
            {toast && (
                <div className="fixed top-20 right-4 bg-emerald-600 text-white px-6 py-3 rounded-xl shadow-2xl z-50 animate-fadeIn font-medium">
                    {toast}
                </div>
            )}

            {/* HERO */}
            <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white">
                <div className="absolute inset-0 opacity-30">
                    <div className="absolute top-0 left-1/4 w-72 h-72 bg-emerald-500 rounded-full filter blur-3xl" />
                    <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-500 rounded-full filter blur-3xl" />
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28">
                    <div className="max-w-3xl">
                        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-1.5 text-sm font-medium mb-6">
                            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                            Live events near you
                        </div>
                        <h1 className="text-4xl md:text-6xl font-extrabold leading-tight mb-4">
                            Find your next
                            <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent"> unforgettable </span>
                            experience
                        </h1>
                        <p className="text-lg md:text-xl text-slate-300 mb-8 max-w-2xl">
                            Concerts, conferences, sports, and theatre — book in seconds, cancel with ease.
                        </p>

                        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3 max-w-xl">
                            <div className="relative flex-1">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">🔍</span>
                                <input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    placeholder="Search events, artists, venues..."
                                    className="w-full pl-11 pr-4 py-3.5 rounded-xl bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-400 shadow-lg"
                                />
                            </div>
                            <button
                                type="submit"
                                className="px-8 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-900 font-bold shadow-lg shadow-emerald-500/30 transition-all"
                            >
                                Search
                            </button>
                        </form>

                        {!user && (
                            <p className="mt-6 text-sm text-slate-400">
                                New here?{" "}
                                <Link to="/register" className="text-emerald-400 hover:text-emerald-300 font-semibold underline-offset-4 hover:underline">
                                    Create a free account
                                </Link>{" "}
                                and start booking.
                            </p>
                        )}
                    </div>
                </div>
            </section>

            {/* CATEGORY CHIPS */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-10">
                <div className="bg-white rounded-2xl shadow-xl p-3 flex flex-wrap items-center gap-2">
                    {CATEGORIES.map((c) => {
                        const active = category === c.key;
                        return (
                            <button
                                key={c.key}
                                onClick={() => handleCategory(c.key)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${active
                                        ? "bg-slate-900 text-white shadow-md"
                                        : "bg-slate-50 text-slate-600 hover:bg-slate-100"
                                    }`}
                            >
                                <span>{c.emoji}</span>
                                {c.label}
                            </button>
                        );
                    })}
                </div>
            </section>

            {/* STATS */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 grid grid-cols-3 gap-4">
                {[
                    { label: "Live events", value: stats.count, icon: "🎟️" },
                    { label: "Seats open", value: stats.seats.toLocaleString(), icon: "💺" },
                    { label: "Instant booking", value: "24/7", icon: "⚡" },
                ].map((s) => (
                    <div key={s.label} className="bg-white rounded-xl p-5 shadow-sm border border-slate-100">
                        <div className="text-2xl mb-1">{s.icon}</div>
                        <div className="text-2xl font-extrabold text-slate-800">{s.value}</div>
                        <div className="text-xs text-slate-500 uppercase tracking-wide">{s.label}</div>
                    </div>
                ))}
            </section>

            {/* GRID */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
                <div className="flex items-end justify-between mb-8">
                    <div>
                        <h2 className="text-3xl font-extrabold text-slate-800">
                            {category ? `${CATEGORIES.find(c => c.key === category)?.label}` : "Upcoming Events"}
                        </h2>
                        <p className="text-slate-500 mt-1">
                            {loading ? "Loading..." : `${events.length} event${events.length === 1 ? "" : "s"} found`}
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="bg-white rounded-2xl shadow-sm overflow-hidden animate-pulse">
                                <div className="h-44 bg-slate-200" />
                                <div className="p-5 space-y-3">
                                    <div className="h-4 bg-slate-200 rounded w-3/4" />
                                    <div className="h-3 bg-slate-200 rounded w-1/2" />
                                    <div className="h-10 bg-slate-200 rounded" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : events.length === 0 ? (
                    <div className="bg-white rounded-2xl shadow-sm p-16 text-center">
                        <div className="text-6xl mb-4">🎭</div>
                        <h3 className="text-xl font-bold text-slate-800 mb-2">No events found</h3>
                        <p className="text-slate-500 mb-6">Try a different category or search term.</p>
                        <button
                            onClick={() => { setCategory(""); setQuery(""); fetchEvents(); }}
                            className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-2.5 rounded-xl font-semibold"
                        >
                            Show all events
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {events.map((event) => (
                            <EventCard key={event.id} event={event} onBook={setSelectedEvent} user={user} />
                        ))}
                    </div>
                )}
            </section>

            {/* FOOTER */}
            <footer className="bg-slate-900 text-slate-400 py-12 mt-10">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div>
                        <div className="flex items-center gap-2 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center font-extrabold text-slate-900">E</div>
                            <span className="text-white font-extrabold text-lg">EventBook</span>
                        </div>
                        <p className="text-sm">Book unforgettable experiences in seconds.</p>
                    </div>
                    <div>
                        <h4 className="text-white font-bold mb-3 text-sm uppercase tracking-wide">Product</h4>
                        <ul className="space-y-2 text-sm">
                            <li><Link to="/" className="hover:text-white">Events</Link></li>
                            <li><Link to="/bookings" className="hover:text-white">My Bookings</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-bold mb-3 text-sm uppercase tracking-wide">Built with</h4>
                        <p className="text-sm">FastAPI · PostgreSQL · React · Tailwind</p>
                    </div>
                </div>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10 pt-6 border-t border-slate-800 text-xs text-center">
                    © {new Date().getFullYear()} EventBook. Built for the Incubyte TDD Kata.
                </div>
            </footer>

            {selectedEvent && (
                <BookModal
                    event={selectedEvent}
                    onClose={() => setSelectedEvent(null)}
                    onSuccess={handleBookingSuccess}
                />
            )}
        </div>
    );
}
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listEvents } from "../api/events";

export default function AdminDashboard() {
    const [events, setEvents] = useState([]);

    useEffect(() => {
        listEvents().then((res) => setEvents(res.data));
    }, []);

    const totalSeats = events.reduce((s, e) => s + e.total_seats, 0);
    const availableSeats = events.reduce((s, e) => s + e.available_seats, 0);
    const bookedSeats = totalSeats - availableSeats;

    return (
        <div className="bg-slate-50 min-h-screen pb-12">
            <div className="bg-white border-b border-slate-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                    <h1 className="text-2xl font-extrabold text-slate-900">Admin Dashboard</h1>
                    <p className="text-sm text-slate-500 mt-1">Overview of your platform's performance.</p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                        <p className="text-sm font-medium text-slate-500 mb-1">Total Events</p>
                        <p className="text-3xl font-extrabold text-slate-900">{events.length}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                        <p className="text-sm font-medium text-slate-500 mb-1">Total Capacity</p>
                        <p className="text-3xl font-extrabold text-slate-900">{totalSeats}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                        <p className="text-sm font-medium text-emerald-600 mb-1">Available Seats</p>
                        <p className="text-3xl font-extrabold text-emerald-600">{availableSeats}</p>
                    </div>
                    <div className="bg-white rounded-xl p-6 border border-slate-200 shadow-sm">
                        <p className="text-sm font-medium text-rose-600 mb-1">Tickets Booked</p>
                        <p className="text-3xl font-extrabold text-rose-600">{bookedSeats}</p>
                    </div>
                </div>

                {/* Quick Links */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-900 rounded-xl p-8 text-white flex flex-col justify-between h-48">
                        <div>
                            <h2 className="text-xl font-bold mb-2">Manage Events</h2>
                            <p className="text-slate-400 text-sm">Create new events, update details, or add more seats.</p>
                        </div>
                        <Link to="/admin/events" className="bg-blue-600 hover:bg-blue-700 w-fit px-5 py-2.5 rounded-lg text-sm font-semibold mt-4 transition-colors">
                            Go to Events →
                        </Link>
                    </div>
                    <div className="bg-white rounded-xl p-8 border border-slate-200 flex flex-col justify-between h-48 shadow-sm">
                        <div>
                            <h2 className="text-xl font-bold text-slate-900 mb-2">Public Homepage</h2>
                            <p className="text-slate-500 text-sm">View the platform exactly as a customer sees it.</p>
                        </div>
                        <Link to="/" className="bg-slate-100 hover:bg-slate-200 text-slate-900 w-fit px-5 py-2.5 rounded-lg text-sm font-semibold mt-4 transition-colors">
                            View Homepage ↗
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
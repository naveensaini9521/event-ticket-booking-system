import { useState } from "react";
import { bookTickets } from "../api/bookings";

export default function BookModal({ event, onClose, onSuccess }) {
    const [tickets, setTickets] = useState(1);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const max = event.available_seats;
    const total = (Number(event.ticket_price) * tickets).toFixed(2);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        if (!Number.isInteger(tickets) || tickets < 1) {
            setError("Tickets must be a whole number of at least 1.");
            return;
        }
        if (tickets > max) {
            setError(`Only ${max} seats are available.`);
            return;
        }

        setLoading(true);
        try {
            await bookTickets(event.id, tickets);
            onSuccess();
        } catch (err) {
            setError(err.response?.data?.detail || "Booking failed. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 px-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-2xl font-bold text-slate-800 mb-1">Book Tickets</h2>
                <p className="text-slate-500 mb-6">{event.name}</p>

                {error && (
                    <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-4 text-sm">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-1">
                            Number of tickets (max {max})
                        </label>
                        <input
                            type="number"
                            min="1"
                            max={max}
                            step="1"
                            value={tickets}
                            onChange={(e) => setTickets(Number(e.target.value))}
                            required
                            className="w-full px-4 py-2.5 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all"
                        />
                    </div>

                    <div className="bg-slate-50 rounded-lg p-4 space-y-1">
                        <div className="flex justify-between text-sm text-slate-600">
                            <span>Price per ticket</span>
                            <span>₹{event.ticket_price}</span>
                        </div>
                        <div className="flex justify-between text-sm text-slate-600">
                            <span>Quantity</span>
                            <span>× {tickets}</span>
                        </div>
                        <div className="flex justify-between text-lg font-bold text-slate-800 border-t border-slate-200 pt-2 mt-2">
                            <span>Total</span>
                            <span>₹{total}</span>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2.5 rounded-lg transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-semibold py-2.5 rounded-lg transition-colors"
                        >
                            {loading ? "Booking..." : "Confirm Booking"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
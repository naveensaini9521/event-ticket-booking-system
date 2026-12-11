import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate("/login");
    };

    return (
        <nav className="bg-slate-900 text-white shadow-md">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">

                    {/* Logo / Brand */}
                    <Link to="/" className="text-2xl font-extrabold tracking-tight text-emerald-400">
                        EventBook
                    </Link>

                    {/* Right side links */}
                    <div className="flex items-center space-x-6">
                        {!user ? (
                            <>
                                <Link to="/login" className="hover:text-emerald-400 transition-colors">
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="bg-emerald-600 hover:bg-emerald-700 px-4 py-2 rounded-md text-sm font-medium transition-colors"
                                >
                                    Register
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link to="/" className="hover:text-emerald-400 transition-colors">
                                    Events
                                </Link>
                                <Link to="/bookings" className="hover:text-emerald-400 transition-colors">
                                    My Bookings
                                </Link>
                                {user.role === "admin" && (
                                    <Link to="/admin" className="hover:text-emerald-400 transition-colors text-amber-400">
                                        Admin Panel
                                    </Link>
                                )}
                                <div className="border-l border-slate-700 pl-6 flex items-center space-x-4">
                                    <span className="text-sm text-slate-400">Hi, {user.name}</span>
                                    <button
                                        onClick={handleLogout}
                                        className="bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-md text-sm font-medium transition-colors"
                                    >
                                        Logout
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}
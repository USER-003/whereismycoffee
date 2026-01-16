/**
 * Layout Principal de la Aplicación
 */

import { Coffee, LogOut, Home } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Layout({ children }) {
    const { logout, user } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="min-h-screen bg-[#0f0d0c]">
            {/* Header */}
            <header className="sticky top-0 z-40 bg-coffee-900/80 backdrop-blur-md border-b border-coffee-800/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6">
                    <div className="flex items-center justify-between h-16">
                        {/* Logo */}
                        <button
                            onClick={() => navigate('/')}
                            className="flex items-center gap-3 hover:opacity-80 transition-opacity"
                        >
                            <div className="p-2 bg-coffee-700/30 rounded-xl">
                                <Coffee className="w-6 h-6 text-coffee-300" />
                            </div>
                            <span className="text-xl font-bold text-coffee-100 hidden sm:block">
                                Where's My Coffee
                            </span>
                        </button>

                        {/* Nav */}
                        <div className="flex items-center gap-4">
                            {location.pathname !== '/' && (
                                <button
                                    onClick={() => navigate('/')}
                                    className="flex items-center gap-2 px-3 py-2 text-coffee-400 hover:text-coffee-200 hover:bg-coffee-800/50 rounded-lg transition-all"
                                >
                                    <Home className="w-5 h-5" />
                                    <span className="hidden sm:inline">Dashboard</span>
                                </button>
                            )}

                            <div className="flex items-center gap-3 pl-4 border-l border-coffee-700">
                                <span className="text-sm text-coffee-400 hidden sm:block">
                                    {user?.username}
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 px-3 py-2 text-coffee-400 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-all"
                                    title="Cerrar sesión"
                                >
                                    <LogOut className="w-5 h-5" />
                                    <span className="hidden sm:inline">Salir</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
                {children}
            </main>

            {/* Footer */}
            <footer className="border-t border-coffee-800/50 mt-auto">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
                    <p className="text-center text-coffee-600 text-sm">
                        Where's My Coffee © {new Date().getFullYear()} — CRM para gestión de clientes
                    </p>
                </div>
            </footer>
        </div>
    );
}

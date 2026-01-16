/**
 * Where's My Coffee - App Principal
 * Configuración de rutas y autenticación
 */

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Páginas
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ClientPage from './pages/ClientPage';

/**
 * Componente para rutas protegidas
 * Redirige a login si no está autenticado
 */
function ProtectedRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f0d0c]">
                <div className="text-center">
                    <div className="w-10 h-10 border-2 border-coffee-500/30 border-t-coffee-500 rounded-full animate-spin mx-auto" />
                    <p className="text-coffee-400 mt-4">Cargando...</p>
                </div>
            </div>
        );
    }

    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }

    return children;
}

/**
 * Componente para rutas públicas
 * Redirige a dashboard si ya está autenticado
 */
function PublicRoute({ children }) {
    const { isAuthenticated, loading } = useAuth();

    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#0f0d0c]">
                <div className="w-10 h-10 border-2 border-coffee-500/30 border-t-coffee-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    return children;
}

/**
 * Configuración de rutas
 */
function AppRoutes() {
    return (
        <Routes>
            {/* Ruta pública: Login */}
            <Route 
                path="/login" 
                element={
                    <PublicRoute>
                        <Login />
                    </PublicRoute>
                } 
            />

            {/* Rutas protegidas */}
            <Route 
                path="/" 
                element={
                    <ProtectedRoute>
                        <Dashboard />
                    </ProtectedRoute>
                } 
            />

            <Route 
                path="/clients/:id" 
                element={
                    <ProtectedRoute>
                        <ClientPage />
                    </ProtectedRoute>
                } 
            />

            {/* Ruta 404 - Redirige a home */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}

/**
 * App principal
 */
export default function App() {
    return (
        <BrowserRouter>
            <AuthProvider>
                <AppRoutes />
            </AuthProvider>
        </BrowserRouter>
    );
}

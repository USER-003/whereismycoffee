/**
 * Contexto de Autenticación
 * Maneja el estado global de autenticación
 */

import { createContext, useContext, useState, useEffect } from 'react';
import { authService } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Verificar token al cargar la app
    useEffect(() => {
        const checkAuth = async () => {
            const token = localStorage.getItem('token');
            
            if (token) {
                try {
                    const response = await authService.verify();
                    setUser(response.data.user);
                } catch (error) {
                    console.error('Token inválido:', error);
                    localStorage.removeItem('token');
                }
            }
            
            setLoading(false);
        };

        checkAuth();
    }, []);

    /**
     * Iniciar sesión
     */
    const login = async (username, password) => {
        const response = await authService.login(username, password);
        
        if (response.success) {
            localStorage.setItem('token', response.data.token);
            setUser(response.data.user);
            return { success: true };
        }
        
        return { success: false, message: response.message };
    };

    /**
     * Cerrar sesión
     */
    const logout = () => {
        localStorage.removeItem('token');
        setUser(null);
    };

    const value = {
        user,
        loading,
        isAuthenticated: !!user,
        login,
        logout
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Hook para usar el contexto de autenticación
 */
export function useAuth() {
    const context = useContext(AuthContext);
    
    if (!context) {
        throw new Error('useAuth debe usarse dentro de AuthProvider');
    }
    
    return context;
}

export default AuthContext;

/**
 * Badge de Estado de Soporte
 * Indica si el soporte está activo, vencido o sin soporte
 */

import { ShieldCheck, ShieldX, Shield } from 'lucide-react';

export default function SupportBadge({ hasSupport, expirationDate }) {
    // Sin soporte nunca
    if (!hasSupport && !expirationDate) {
        return (
            <span className="badge badge-support-none">
                <Shield className="w-3.5 h-3.5" />
                Sin Soporte
            </span>
        );
    }

    // Verificar si está vencido
    const isExpired = expirationDate && new Date(expirationDate) < new Date();

    if (isExpired) {
        // Calcular hace cuánto venció
        const expDate = new Date(expirationDate);
        const now = new Date();
        const daysExpired = Math.floor((now - expDate) / (1000 * 60 * 60 * 24));
        
        let expiredText = 'Vencido';
        if (daysExpired > 30) {
            const months = Math.floor(daysExpired / 30);
            expiredText = `Vencido hace ${months}m`;
        } else if (daysExpired > 0) {
            expiredText = `Vencido hace ${daysExpired}d`;
        }

        return (
            <span className="badge badge-support-expired">
                <ShieldX className="w-3.5 h-3.5" />
                {expiredText}
            </span>
        );
    }

    // Soporte activo - calcular días restantes
    if (expirationDate) {
        const expDate = new Date(expirationDate);
        const now = new Date();
        const daysRemaining = Math.ceil((expDate - now) / (1000 * 60 * 60 * 24));
        
        // Si faltan menos de 30 días, mostrar alerta
        if (daysRemaining <= 30) {
            return (
                <span className="badge bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {daysRemaining}d restantes
                </span>
            );
        }

        return (
            <span className="badge badge-support-active">
                <ShieldCheck className="w-3.5 h-3.5" />
                Soporte Activo
            </span>
        );
    }

    // Has support pero sin fecha (caso raro)
    return (
        <span className="badge badge-support-active">
            <ShieldCheck className="w-3.5 h-3.5" />
            Soporte Activo
        </span>
    );
}

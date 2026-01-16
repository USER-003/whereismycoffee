/**
 * Badge de Estado del Cliente
 * Muestra el estado actual con colores distintivos
 */

import { 
    Users, Clock, FlaskConical, Rocket 
} from 'lucide-react';

// Configuración de estados
const STATUS_CONFIG = {
    PROSPECT: {
        label: 'Prospecto',
        className: 'badge-prospect',
        icon: Users
    },
    PENDING_INSTALLATION: {
        label: 'Pendiente Instalación',
        className: 'badge-pending',
        icon: Clock
    },
    TESTING: {
        label: 'Fase 1: Pruebas',
        className: 'badge-testing',
        icon: FlaskConical
    },
    PRODUCTION: {
        label: 'Fase 2: Producción',
        className: 'badge-production',
        icon: Rocket
    }
};

export default function StatusBadge({ status, showIcon = true }) {
    const config = STATUS_CONFIG[status] || STATUS_CONFIG.PROSPECT;
    const Icon = config.icon;

    return (
        <span className={`badge ${config.className}`}>
            {showIcon && <Icon className="w-3.5 h-3.5" />}
            {config.label}
        </span>
    );
}

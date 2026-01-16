/**
 * Lista de Visitas
 * Muestra el historial de visitas de un cliente
 */

import { 
    Calendar, CheckCircle, Circle, Trash2,
    Presentation, FlaskConical, Rocket,
    RotateCcw, GraduationCap, Headphones, MonitorSmartphone, MoreHorizontal
} from 'lucide-react';

// Configuración de tipos de visita
const VISIT_TYPE_CONFIG = {
    DEMO: {
        label: 'Demo / Ventas',
        icon: Presentation,
        color: 'text-purple-400'
    },
    PHASE_1: {
        label: 'Fase 1: Instalación',
        icon: FlaskConical,
        color: 'text-blue-400'
    },
    PHASE_2: {
        label: 'Fase 2: Producción',
        icon: Rocket,
        color: 'text-green-400'
    },
    REINSTALLATION: {
        label: 'Reinstalación',
        icon: RotateCcw,
        color: 'text-orange-400'
    },
    TRAINING: {
        label: 'Capacitación',
        icon: GraduationCap,
        color: 'text-cyan-400'
    },
    SUPPORT_ONSITE: {
        label: 'Soporte Presencial',
        icon: Headphones,
        color: 'text-pink-400'
    },
    SUPPORT_REMOTE: {
        label: 'Soporte Remoto',
        icon: MonitorSmartphone,
        color: 'text-indigo-400'
    },
    OTHER: {
        label: 'Otro',
        icon: MoreHorizontal,
        color: 'text-coffee-400'
    }
};

export default function VisitsList({ visits, onToggle, onDelete }) {
    if (visits.length === 0) {
        return (
            <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-coffee-700 mx-auto mb-3" />
                <p className="text-coffee-400">No hay visitas registradas</p>
                <p className="text-coffee-600 text-sm mt-1">
                    Agrega una nueva visita para comenzar
                </p>
            </div>
        );
    }

    // Separar visitas pendientes y completadas
    const pendingVisits = visits.filter(v => !v.completed);
    const completedVisits = visits.filter(v => v.completed);

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('es', {
            weekday: 'short',
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const renderVisit = (visit) => {
        const typeConfig = VISIT_TYPE_CONFIG[visit.type] || VISIT_TYPE_CONFIG.SUPPORT_ONSITE;
        const Icon = typeConfig.icon;
        const isPast = new Date(visit.date) < new Date();

        return (
            <div 
                key={visit.id}
                className={`
                    p-4 rounded-lg border transition-all duration-200
                    ${visit.completed 
                        ? 'bg-coffee-800/20 border-coffee-800/30' 
                        : 'bg-coffee-800/40 border-coffee-700/50 hover:border-coffee-600/50'
                    }
                `}
            >
                <div className="flex items-start gap-3">
                    {/* Toggle button */}
                    <button
                        onClick={() => onToggle(visit.id)}
                        className={`
                            mt-0.5 flex-shrink-0 transition-colors
                            ${visit.completed 
                                ? 'text-green-500 hover:text-green-400' 
                                : 'text-coffee-500 hover:text-coffee-300'
                            }
                        `}
                        title={visit.completed ? 'Marcar como pendiente' : 'Marcar como completada'}
                    >
                        {visit.completed ? (
                            <CheckCircle className="w-5 h-5" />
                        ) : (
                            <Circle className="w-5 h-5" />
                        )}
                    </button>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <Icon className={`w-4 h-4 ${typeConfig.color}`} />
                            <span className={`text-sm font-medium ${visit.completed ? 'text-coffee-500' : 'text-coffee-200'}`}>
                                {typeConfig.label}
                            </span>
                            {!visit.completed && isPast && (
                                <span className="px-1.5 py-0.5 text-xs bg-red-900/30 text-red-400 rounded">
                                    Atrasada
                                </span>
                            )}
                        </div>

                        <p className={`text-xs mb-2 ${visit.completed ? 'text-coffee-600' : 'text-coffee-400'}`}>
                            {formatDate(visit.date)}
                        </p>

                        {visit.summary && (
                            <p className={`text-sm ${visit.completed ? 'text-coffee-500' : 'text-coffee-300'}`}>
                                {visit.summary}
                            </p>
                        )}
                    </div>

                    {/* Delete button */}
                    <button
                        onClick={() => onDelete(visit.id)}
                        className="p-1.5 text-coffee-600 hover:text-red-400 hover:bg-red-900/20 rounded transition-all"
                        title="Eliminar visita"
                    >
                        <Trash2 className="w-4 h-4" />
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="space-y-6">
            {/* Visitas pendientes */}
            {pendingVisits.length > 0 && (
                <div>
                    <h4 className="text-sm font-medium text-coffee-400 mb-3">
                        Pendientes ({pendingVisits.length})
                    </h4>
                    <div className="space-y-2">
                        {pendingVisits.map(renderVisit)}
                    </div>
                </div>
            )}

            {/* Visitas completadas */}
            {completedVisits.length > 0 && (
                <div>
                    <h4 className="text-sm font-medium text-coffee-400 mb-3">
                        Completadas ({completedVisits.length})
                    </h4>
                    <div className="space-y-2">
                        {completedVisits.map(renderVisit)}
                    </div>
                </div>
            )}
        </div>
    );
}

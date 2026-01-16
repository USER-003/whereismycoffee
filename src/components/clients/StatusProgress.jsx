/**
 * Barra de Progreso de Estado
 * Visualiza las 4 etapas del ciclo de vida del cliente
 */

import { Check } from 'lucide-react';

// Orden de estados para calcular progreso
const STATUS_ORDER = [
    'PROSPECT',
    'PENDING_INSTALLATION',
    'TESTING',
    'PRODUCTION'
];

const STATUS_LABELS = {
    PROSPECT: 'Prospecto',
    PENDING_INSTALLATION: 'Pendiente',
    TESTING: 'Pruebas',
    PRODUCTION: 'Producción'
};

export default function StatusProgress({ currentStatus }) {
    const currentIndex = STATUS_ORDER.indexOf(currentStatus);

    return (
        <div className="glass-card p-6">
            <h3 className="text-sm font-medium text-coffee-400 mb-4">
                Progreso del Cliente
            </h3>
            
            <div className="flex items-center justify-between relative">
                {/* Línea de fondo */}
                <div className="absolute left-0 right-0 top-5 h-0.5 bg-coffee-800" />
                
                {/* Línea de progreso */}
                <div 
                    className="absolute left-0 top-5 h-0.5 bg-gradient-to-r from-coffee-500 to-coffee-400 transition-all duration-500"
                    style={{ 
                        width: `${(currentIndex / (STATUS_ORDER.length - 1)) * 100}%` 
                    }}
                />

                {/* Steps */}
                {STATUS_ORDER.map((status, index) => {
                    const isCompleted = index < currentIndex;
                    const isCurrent = index === currentIndex;
                    
                    return (
                        <div 
                            key={status}
                            className="relative flex flex-col items-center z-10"
                        >
                            {/* Círculo */}
                            <div 
                                className={`
                                    w-10 h-10 rounded-full flex items-center justify-center
                                    transition-all duration-300
                                    ${isCompleted 
                                        ? 'bg-coffee-500 text-white' 
                                        : isCurrent 
                                            ? 'bg-coffee-600 text-white ring-4 ring-coffee-500/30' 
                                            : 'bg-coffee-800 text-coffee-500'
                                    }
                                `}
                            >
                                {isCompleted ? (
                                    <Check className="w-5 h-5" />
                                ) : (
                                    <span className="text-sm font-semibold">{index + 1}</span>
                                )}
                            </div>
                            
                            {/* Label */}
                            <span 
                                className={`
                                    mt-2 text-xs font-medium text-center
                                    ${isCurrent ? 'text-coffee-200' : 'text-coffee-500'}
                                `}
                            >
                                {STATUS_LABELS[status]}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

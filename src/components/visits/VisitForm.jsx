/**
 * Formulario de Visita
 * Modal para crear nuevas visitas
 */

import { useState } from 'react';
import { X, Save, Calendar } from 'lucide-react';

// Opciones de tipo de visita (ampliadas)
const VISIT_TYPE_OPTIONS = [
    { value: 'DEMO', label: 'Demo / Reunión de Ventas' },
    { value: 'PHASE_1', label: 'Fase 1: Instalación y Configuración' },
    { value: 'PHASE_2', label: 'Fase 2: Puesta en Producción' },
    { value: 'REINSTALLATION', label: 'Reinstalación' },
    { value: 'TRAINING', label: 'Capacitación' },
    { value: 'SUPPORT_ONSITE', label: 'Soporte Presencial' },
    { value: 'SUPPORT_REMOTE', label: 'Soporte Remoto (AnyDesk)' },
    { value: 'OTHER', label: 'Otro' },
];

export default function VisitForm({ onSave, onClose }) {
    // Obtener fecha y hora actual formateadas
    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toTimeString().slice(0, 5);

    const [formData, setFormData] = useState({
        date: dateStr,
        time: timeStr,
        type: 'SUPPORT_ONSITE',
        summary: '',
        completed: false
    });

    const [saving, setSaving] = useState(false);

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);

        try {
            // Combinar fecha y hora
            const dateTime = new Date(`${formData.date}T${formData.time}`);
            
            await onSave({
                date: dateTime.toISOString(),
                type: formData.type,
                summary: formData.summary,
                completed: formData.completed
            });
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="glass-card p-6 max-w-md w-full animate-fade-in">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-coffee-700/30 rounded-lg">
                            <Calendar className="w-5 h-5 text-coffee-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-coffee-100">
                            Nueva Visita
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 text-coffee-400 hover:text-coffee-200 hover:bg-coffee-800/50 rounded-lg transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Fecha y Hora */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="date" className="input-label">
                                Fecha
                            </label>
                            <input
                                id="date"
                                name="date"
                                type="date"
                                value={formData.date}
                                onChange={handleChange}
                                className="input-field"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="time" className="input-label">
                                Hora
                            </label>
                            <input
                                id="time"
                                name="time"
                                type="time"
                                value={formData.time}
                                onChange={handleChange}
                                className="input-field"
                                required
                            />
                        </div>
                    </div>

                    {/* Tipo */}
                    <div>
                        <label htmlFor="type" className="input-label">
                            Tipo de Visita
                        </label>
                        <select
                            id="type"
                            name="type"
                            value={formData.type}
                            onChange={handleChange}
                            className="input-field"
                        >
                            {VISIT_TYPE_OPTIONS.map(option => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Resumen */}
                    <div>
                        <label htmlFor="summary" className="input-label">
                            Resumen / Notas
                        </label>
                        <textarea
                            id="summary"
                            name="summary"
                            value={formData.summary}
                            onChange={handleChange}
                            rows={3}
                            className="input-field resize-none"
                            placeholder="¿Qué se hizo o se va a hacer?"
                        />
                    </div>

                    {/* Completada */}
                    <div className="flex items-center gap-3">
                        <input
                            id="completed"
                            name="completed"
                            type="checkbox"
                            checked={formData.completed}
                            onChange={handleChange}
                            className="w-5 h-5 rounded bg-coffee-800 border-coffee-600 text-coffee-500 focus:ring-coffee-500"
                        />
                        <label htmlFor="completed" className="text-coffee-200 cursor-pointer">
                            Marcar como completada
                        </label>
                    </div>

                    {/* Botones */}
                    <div className="flex justify-end gap-3 pt-4 border-t border-coffee-700/50">
                        <button
                            type="button"
                            onClick={onClose}
                            className="btn-secondary"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary"
                        >
                            {saving ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Guardando...
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4" />
                                    Guardar Visita
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

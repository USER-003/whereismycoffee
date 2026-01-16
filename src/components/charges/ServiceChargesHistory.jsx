/**
 * Historial de Cobros de Servicios
 * Muestra los cobros adicionales (fuera del soporte) y permite agregar nuevos
 */

import { useState } from 'react';
import { 
    Receipt, Plus, Trash2, Check, Clock,
    DollarSign, Wrench, Monitor, RefreshCw, 
    Package, HelpCircle
} from 'lucide-react';

// Configuración de tipos de servicio
const SERVICE_TYPE_CONFIG = {
    LICENSE: {
        label: 'Licencia',
        icon: Package,
        color: 'text-purple-400'
    },
    REINSTALLATION: {
        label: 'Reinstalación',
        icon: RefreshCw,
        color: 'text-orange-400'
    },
    NEW_POS: {
        label: 'Nuevo Punto de Venta',
        icon: Monitor,
        color: 'text-blue-400'
    },
    VERSION_UPDATE: {
        label: 'Actualización de Versión',
        icon: Package,
        color: 'text-cyan-400'
    },
    EXTRA_SUPPORT: {
        label: 'Soporte Extra',
        icon: Wrench,
        color: 'text-amber-400'
    },
    OTHER: {
        label: 'Otro',
        icon: HelpCircle,
        color: 'text-gray-400'
    }
};

const SERVICE_TYPE_OPTIONS = [
    { value: 'REINSTALLATION', label: 'Reinstalación' },
    { value: 'NEW_POS', label: 'Nuevo Punto de Venta' },
    { value: 'VERSION_UPDATE', label: 'Actualización de Versión' },
    { value: 'EXTRA_SUPPORT', label: 'Soporte Fuera de Cobertura' },
    { value: 'OTHER', label: 'Otro' },
];

export default function ServiceChargesHistory({ 
    charges = [], 
    summary = {}, 
    onCreate, 
    onDelete,
    onTogglePaid,
    loading = false 
}) {
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        type: 'EXTRA_SUPPORT',
        description: '',
        amount: '',
        paid: true
    });
    const [saving, setSaving] = useState(false);

    const formatDate = (date) => {
        if (!date) return '—';
        return new Date(date).toLocaleDateString('es', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.amount) return;
        
        setSaving(true);
        try {
            await onCreate({
                ...formData,
                amount: parseFloat(formData.amount)
            });
            setShowForm(false);
            setFormData({
                date: new Date().toISOString().split('T')[0],
                type: 'EXTRA_SUPPORT',
                description: '',
                amount: '',
                paid: true
            });
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="p-6 text-center">
                <div className="w-6 h-6 border-2 border-coffee-500/30 border-t-coffee-500 rounded-full animate-spin mx-auto" />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* Resumen */}
            <div className="grid grid-cols-3 gap-4">
                <div className="p-4 bg-coffee-800/30 rounded-lg">
                    <div className="flex items-center gap-2 text-coffee-400 text-sm mb-1">
                        <Receipt className="w-4 h-4" />
                        Total Cobros
                    </div>
                    <p className="font-semibold text-coffee-100">{summary.totalCharges || 0}</p>
                </div>

                <div className="p-4 bg-coffee-800/30 rounded-lg">
                    <div className="flex items-center gap-2 text-coffee-400 text-sm mb-1">
                        <DollarSign className="w-4 h-4 text-green-400" />
                        Pagado
                    </div>
                    <p className="font-semibold text-green-400">
                        ${summary.totalPaid?.toFixed(2) || '0.00'}
                    </p>
                </div>

                <div className="p-4 bg-coffee-800/30 rounded-lg">
                    <div className="flex items-center gap-2 text-coffee-400 text-sm mb-1">
                        <Clock className="w-4 h-4 text-amber-400" />
                        Pendiente
                    </div>
                    <p className="font-semibold text-amber-400">
                        ${summary.totalPending?.toFixed(2) || '0.00'}
                    </p>
                </div>
            </div>

            {/* Header con botón agregar */}
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-coffee-400">
                    Historial de Servicios
                </h4>
                <button
                    onClick={() => setShowForm(true)}
                    className="btn-primary text-sm"
                >
                    <Plus className="w-4 h-4" />
                    Agregar Cobro
                </button>
            </div>

            {/* Formulario de nuevo cobro */}
            {showForm && (
                <form onSubmit={handleSubmit} className="p-4 bg-coffee-800/30 rounded-lg border border-coffee-700/50 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="input-label">Fecha</label>
                            <input
                                type="date"
                                value={formData.date}
                                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                                className="input-field"
                                required
                            />
                        </div>
                        <div>
                            <label className="input-label">Monto ($)</label>
                            <input
                                type="number"
                                value={formData.amount}
                                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                                className="input-field"
                                placeholder="50.00"
                                min="0"
                                step="0.01"
                                required
                            />
                        </div>
                    </div>

                    <div>
                        <label className="input-label">Tipo de Servicio</label>
                        <select
                            value={formData.type}
                            onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                            className="input-field"
                        >
                            {SERVICE_TYPE_OPTIONS.map(opt => (
                                <option key={opt.value} value={opt.value}>
                                    {opt.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="input-label">Descripción</label>
                        <input
                            type="text"
                            value={formData.description}
                            onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                            className="input-field"
                            placeholder="Descripción del servicio..."
                        />
                    </div>

                    <div className="flex items-center gap-3">
                        <input
                            type="checkbox"
                            id="paid"
                            checked={formData.paid}
                            onChange={(e) => setFormData(prev => ({ ...prev, paid: e.target.checked }))}
                            className="w-5 h-5 rounded bg-coffee-800 border-coffee-600 text-green-500 focus:ring-green-500"
                        />
                        <label htmlFor="paid" className="text-coffee-200 cursor-pointer">
                            Ya está pagado
                        </label>
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setShowForm(false)}
                            className="btn-secondary text-sm"
                        >
                            Cancelar
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="btn-primary text-sm"
                        >
                            {saving ? 'Guardando...' : 'Guardar'}
                        </button>
                    </div>
                </form>
            )}

            {/* Lista de cobros */}
            {charges.length === 0 ? (
                <div className="text-center py-6">
                    <Receipt className="w-10 h-10 text-coffee-700 mx-auto mb-2" />
                    <p className="text-coffee-500">No hay cobros adicionales registrados</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {charges.map((charge) => {
                        const typeConfig = SERVICE_TYPE_CONFIG[charge.type] || SERVICE_TYPE_CONFIG.OTHER;
                        const Icon = typeConfig.icon;
                        
                        return (
                            <div 
                                key={charge.id}
                                className={`p-4 rounded-lg border flex items-center justify-between ${
                                    charge.paid 
                                        ? 'bg-coffee-800/20 border-coffee-700/30' 
                                        : 'bg-amber-900/20 border-amber-700/30'
                                }`}
                            >
                                <div className="flex items-center gap-4">
                                    <button
                                        onClick={() => onTogglePaid(charge.id)}
                                        className={`p-2 rounded-lg transition-colors ${
                                            charge.paid 
                                                ? 'bg-green-900/30 text-green-400 hover:bg-green-900/50' 
                                                : 'bg-amber-900/30 text-amber-400 hover:bg-amber-900/50'
                                        }`}
                                        title={charge.paid ? 'Marcar como pendiente' : 'Marcar como pagado'}
                                    >
                                        {charge.paid ? (
                                            <Check className="w-5 h-5" />
                                        ) : (
                                            <Clock className="w-5 h-5" />
                                        )}
                                    </button>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <Icon className={`w-4 h-4 ${typeConfig.color}`} />
                                            <span className="text-coffee-200 font-medium">
                                                {typeConfig.label}
                                            </span>
                                            <span className="text-lg font-bold text-coffee-100">
                                                ${parseFloat(charge.amount).toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="text-sm text-coffee-400 mt-0.5">
                                            {formatDate(charge.date)}
                                            {charge.description && ` • ${charge.description}`}
                                        </div>
                                    </div>
                                </div>
                                
                                <button
                                    onClick={() => onDelete(charge.id)}
                                    className="p-2 text-coffee-600 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors"
                                    title="Eliminar cobro"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

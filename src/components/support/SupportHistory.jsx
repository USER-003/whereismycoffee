/**
 * Historial de Soporte
 * Muestra los períodos de soporte y permite agregar nuevos
 */

import { useState } from 'react';
import { 
    Shield, ShieldCheck, ShieldX, Plus, Calendar, 
    DollarSign, Trash2, RefreshCw
} from 'lucide-react';

export default function SupportHistory({ 
    periods = [], 
    summary = {}, 
    onRenew, 
    onDelete,
    loading = false 
}) {
    const [showModal, setShowModal] = useState(false);
    const [useCustomDate, setUseCustomDate] = useState(false);
    const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
    const [endDate, setEndDate] = useState('');
    const [amount, setAmount] = useState(100);
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);

    const formatDate = (date) => {
        if (!date) return '—';
        return new Date(date).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    // Calcular fecha fin automáticamente (12 meses)
    const calculateEndDate = (start, months = 12) => {
        const date = new Date(start);
        date.setMonth(date.getMonth() + months);
        return date.toISOString().split('T')[0];
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const calculatedEndDate = useCustomDate ? endDate : calculateEndDate(startDate);
            await onRenew({
                start_date: startDate,
                end_date: calculatedEndDate,
                amount: amount,
                notes: notes
            });
            setShowModal(false);
            setNotes('');
            setUseCustomDate(false);
        } finally {
            setSaving(false);
        }
    };

    const openModal = () => {
        const today = new Date().toISOString().split('T')[0];
        setStartDate(today);
        setEndDate(calculateEndDate(today));
        setShowModal(true);
    };

    const getClientTime = () => {
        if (!summary.firstSupportDate) return null;
        const start = new Date(summary.firstSupportDate);
        const now = new Date();
        const months = Math.floor((now - start) / (1000 * 60 * 60 * 24 * 30));
        const years = Math.floor(months / 12);
        const remainingMonths = months % 12;
        if (years > 0) return `${years} año${years > 1 ? 's' : ''}${remainingMonths > 0 ? ` y ${remainingMonths} mes${remainingMonths > 1 ? 'es' : ''}` : ''}`;
        return `${months} mes${months !== 1 ? 'es' : ''}`;
    };

    if (loading) {
        return <div className="p-6 text-center"><div className="w-6 h-6 border-2 border-coffee-500/30 border-t-coffee-500 rounded-full animate-spin mx-auto" /></div>;
    }

    return (
        <div className="space-y-4">
            {/* Resumen */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 bg-coffee-800/30 rounded-lg">
                    <div className="flex items-center gap-2 text-coffee-400 text-sm mb-1">
                        {summary.isActive ? <ShieldCheck className="w-4 h-4 text-green-400" /> : <ShieldX className="w-4 h-4 text-red-400" />}
                        Estado
                    </div>
                    <p className={`font-semibold ${summary.isActive ? 'text-green-400' : 'text-red-400'}`}>
                        {summary.isActive ? 'Activo' : 'Inactivo'}
                    </p>
                </div>

                <div className="p-4 bg-coffee-800/30 rounded-lg">
                    <div className="flex items-center gap-2 text-coffee-400 text-sm mb-1">
                        <RefreshCw className="w-4 h-4" /> Renovaciones
                    </div>
                    <p className="font-semibold text-coffee-100">{summary.totalPeriods || 0}</p>
                </div>

                <div className="p-4 bg-coffee-800/30 rounded-lg">
                    <div className="flex items-center gap-2 text-coffee-400 text-sm mb-1">
                        <DollarSign className="w-4 h-4" /> Total Pagado
                    </div>
                    <p className="font-semibold text-coffee-100">${summary.totalPaid?.toFixed(2) || '0.00'}</p>
                </div>

                <div className="p-4 bg-coffee-800/30 rounded-lg">
                    <div className="flex items-center gap-2 text-coffee-400 text-sm mb-1">
                        <Calendar className="w-4 h-4" /> Tiempo con nosotros
                    </div>
                    <p className="font-semibold text-coffee-100">{getClientTime() || '—'}</p>
                </div>
            </div>

            {/* Header con botón */}
            <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium text-coffee-400">Historial de Períodos</h4>
                <button onClick={openModal} className="btn-primary text-sm">
                    <Plus className="w-4 h-4" /> Agregar Período
                </button>
            </div>

            {/* Lista de períodos */}
            {periods.length === 0 ? (
                <div className="text-center py-6">
                    <Shield className="w-10 h-10 text-coffee-700 mx-auto mb-2" />
                    <p className="text-coffee-500">No hay períodos de soporte registrados</p>
                    <p className="text-coffee-600 text-sm mt-1">Agrega el primer período de soporte</p>
                </div>
            ) : (
                <div className="space-y-2">
                    {periods.map((period) => {
                        const isActive = new Date(period.end_date) >= new Date();
                        const isExpired = new Date(period.end_date) < new Date();
                        
                        return (
                            <div key={period.id} className={`p-4 rounded-lg border flex items-center justify-between ${isActive ? 'bg-green-900/20 border-green-700/30' : 'bg-coffee-800/20 border-coffee-700/30'}`}>
                                <div className="flex items-center gap-4">
                                    <div className={`p-2 rounded-lg ${isActive ? 'bg-green-900/30' : 'bg-coffee-800/30'}`}>
                                        {isActive ? <ShieldCheck className="w-5 h-5 text-green-400" /> : <Shield className="w-5 h-5 text-coffee-500" />}
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-coffee-200 font-medium">
                                                {formatDate(period.start_date)} — {formatDate(period.end_date)}
                                            </span>
                                            {isActive && <span className="px-2 py-0.5 text-xs bg-green-900/30 text-green-400 rounded">Vigente</span>}
                                            {isExpired && <span className="px-2 py-0.5 text-xs bg-red-900/30 text-red-400 rounded">Vencido</span>}
                                        </div>
                                        <div className="flex items-center gap-4 mt-1 text-sm text-coffee-400">
                                            <span>${period.amount}</span>
                                            {period.notes && <span>• {period.notes}</span>}
                                        </div>
                                    </div>
                                </div>
                                <button onClick={() => onDelete(period.id)} className="p-2 text-coffee-600 hover:text-red-400 hover:bg-red-900/20 rounded-lg transition-colors" title="Eliminar">
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Modal de agregar período */}
            {showModal && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="glass-card p-6 max-w-md w-full animate-fade-in">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-green-900/30 rounded-lg">
                                <ShieldCheck className="w-5 h-5 text-green-400" />
                            </div>
                            <h3 className="text-lg font-semibold text-coffee-100">Agregar Período de Soporte</h3>
                        </div>

                        <div className="space-y-4">
                            {/* Fecha inicio */}
                            <div>
                                <label className="input-label">Fecha de Inicio</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => {
                                        setStartDate(e.target.value);
                                        if (!useCustomDate) setEndDate(calculateEndDate(e.target.value));
                                    }}
                                    className="input-field"
                                />
                            </div>

                            {/* Toggle fecha personalizada */}
                            <div className="flex items-center gap-3">
                                <input
                                    type="checkbox"
                                    id="customDate"
                                    checked={useCustomDate}
                                    onChange={(e) => {
                                        setUseCustomDate(e.target.checked);
                                        if (!e.target.checked) setEndDate(calculateEndDate(startDate));
                                    }}
                                    className="w-4 h-4 rounded bg-coffee-800 border-coffee-600"
                                />
                                <label htmlFor="customDate" className="text-coffee-300 text-sm cursor-pointer">
                                    Fecha de fin personalizada
                                </label>
                            </div>

                            {/* Fecha fin */}
                            {useCustomDate ? (
                                <div>
                                    <label className="input-label">Fecha de Fin</label>
                                    <input
                                        type="date"
                                        value={endDate}
                                        onChange={(e) => setEndDate(e.target.value)}
                                        className="input-field"
                                    />
                                </div>
                            ) : (
                                <div className="p-3 bg-coffee-800/30 rounded-lg text-sm text-coffee-400">
                                    Fin automático: <strong className="text-coffee-200">{formatDate(calculateEndDate(startDate))}</strong> (12 meses)
                                </div>
                            )}

                            {/* Monto */}
                            <div>
                                <label className="input-label">Monto ($)</label>
                                <input
                                    type="number"
                                    value={amount}
                                    onChange={(e) => setAmount(parseFloat(e.target.value) || 100)}
                                    className="input-field"
                                    min="0"
                                    step="0.01"
                                />
                            </div>

                            {/* Notas */}
                            <div>
                                <label className="input-label">Notas (opcional)</label>
                                <input
                                    type="text"
                                    value={notes}
                                    onChange={(e) => setNotes(e.target.value)}
                                    className="input-field"
                                    placeholder="Ej: Primer año de soporte"
                                />
                            </div>
                        </div>

                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-coffee-700/50">
                            <button onClick={() => setShowModal(false)} className="btn-secondary">Cancelar</button>
                            <button onClick={handleSave} disabled={saving} className="btn-primary">
                                {saving ? (
                                    <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Guardando...</>
                                ) : (
                                    <><ShieldCheck className="w-4 h-4" /> Guardar</>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

/**
 * Formulario de Cliente
 */

import { useState, useEffect } from 'react';
import { Save, X, Settings } from 'lucide-react';
import { settingsService } from '../../services/api';

const STATUS_OPTIONS = [
    { value: 'PROSPECT', label: 'Prospecto' },
    { value: 'PENDING_INSTALLATION', label: 'Cliente - Pendiente Instalación' },
    { value: 'TESTING', label: 'Cliente - Fase 1: Pruebas' },
    { value: 'PRODUCTION', label: 'Cliente - Fase 2: Producción' },
];

const DEPARTMENT_OPTIONS = [
    { value: '', label: 'Seleccionar departamento...' },
    { value: 'SAN_SALVADOR', label: 'San Salvador' },
    { value: 'LA_LIBERTAD', label: 'La Libertad' },
    { value: 'SANTA_ANA', label: 'Santa Ana' },
    { value: 'SAN_MIGUEL', label: 'San Miguel' },
    { value: 'USULUTAN', label: 'Usulután' },
    { value: 'SONSONATE', label: 'Sonsonate' },
    { value: 'LA_UNION', label: 'La Unión' },
    { value: 'LA_PAZ', label: 'La Paz' },
    { value: 'CHALATENANGO', label: 'Chalatenango' },
    { value: 'CUSCATLAN', label: 'Cuscatlán' },
    { value: 'AHUACHAPAN', label: 'Ahuachapán' },
    { value: 'MORAZAN', label: 'Morazán' },
    { value: 'SAN_VICENTE', label: 'San Vicente' },
    { value: 'CABANAS', label: 'Cabañas' },
];

const TAX_TYPE_OPTIONS = [
    { value: 'NO_TAX', label: 'Sin IVA (venta neta)', description: 'Venta antes de constituirse o sin factura' },
    { value: 'TAX_INCLUDED', label: 'IVA incluido', description: 'El precio ya incluye el IVA' },
    { value: 'TAX_SEPARATE', label: 'IVA por separado', description: 'Precio base + IVA adicional' },
];

export default function ClientForm({ client, onSave, onCancel }) {
    const [formData, setFormData] = useState({
        name: client?.name || '',
        contact_number: client?.contact_number || '',
        address: client?.address || '',
        department: client?.department || '',
        status: client?.status || 'PROSPECT',
        purchase_date: client?.purchase_date ? client.purchase_date.split('T')[0] : '',
        license_price: client?.license_price || '',
        tax_type: client?.tax_type || 'NO_TAX',
        software_version: client?.software_version || '',
        notes: client?.notes || ''
    });

    const [saving, setSaving] = useState(false);
    const [taxRate, setTaxRate] = useState(13);
    const [showTaxSettings, setShowTaxSettings] = useState(false);
    const [tempTaxRate, setTempTaxRate] = useState(13);

    useEffect(() => {
        loadTaxRate();
    }, []);

    const loadTaxRate = async () => {
        try {
            const response = await settingsService.getTaxRate();
            setTaxRate(response.data.taxRate);
            setTempTaxRate(response.data.taxRate);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            const dataToSave = {
                ...formData,
                license_price: formData.license_price ? parseFloat(formData.license_price) : null,
                department: formData.department || null
            };
            await onSave(dataToSave);
        } finally {
            setSaving(false);
        }
    };

    const saveTaxRate = async () => {
        try {
            await settingsService.update({ tax_rate: tempTaxRate.toString() });
            setTaxRate(tempTaxRate);
            setShowTaxSettings(false);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    // Calcular precios según tipo de IVA
    const basePrice = parseFloat(formData.license_price) || 0;
    let displayInfo = null;

    if (basePrice > 0 && formData.tax_type !== 'NO_TAX') {
        if (formData.tax_type === 'TAX_INCLUDED') {
            const taxAmount = basePrice * (taxRate / (100 + taxRate));
            const priceWithoutTax = basePrice - taxAmount;
            displayInfo = {
                label1: 'Precio sin IVA:',
                value1: priceWithoutTax.toFixed(2),
                label2: `IVA incluido (${taxRate}%):`,
                value2: taxAmount.toFixed(2),
                totalLabel: 'Total (precio ingresado):',
                total: basePrice.toFixed(2)
            };
        } else {
            const taxAmount = basePrice * (taxRate / 100);
            const totalWithTax = basePrice + taxAmount;
            displayInfo = {
                label1: 'Precio base:',
                value1: basePrice.toFixed(2),
                label2: `+ IVA (${taxRate}%):`,
                value2: taxAmount.toFixed(2),
                totalLabel: 'Total con IVA:',
                total: totalWithTax.toFixed(2)
            };
        }
    }

    return (
        <form onSubmit={handleSubmit} className="glass-card p-6 space-y-6">
            {/* Nombre */}
            <div>
                <label htmlFor="name" className="input-label">Nombre del Cliente / Negocio *</label>
                <input id="name" name="name" type="text" value={formData.name} onChange={handleChange} className="input-field" placeholder="Ej: Farmacia San José" required />
            </div>

            {/* Teléfono y Estado */}
            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="contact_number" className="input-label">Teléfono (WhatsApp)</label>
                    <input id="contact_number" name="contact_number" type="text" value={formData.contact_number} onChange={handleChange} className="input-field" placeholder="+503 7890-1234" />
                </div>
                <div>
                    <label htmlFor="status" className="input-label">Estado</label>
                    <select id="status" name="status" value={formData.status} onChange={handleChange} className="input-field">
                        {STATUS_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                </div>
            </div>

            {/* Departamento y Dirección */}
            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="department" className="input-label">Departamento</label>
                    <select id="department" name="department" value={formData.department} onChange={handleChange} className="input-field">
                        {DEPARTMENT_OPTIONS.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                    </select>
                </div>
                <div>
                    <label htmlFor="address" className="input-label">Dirección</label>
                    <input id="address" name="address" type="text" value={formData.address} onChange={handleChange} className="input-field" placeholder="Dirección completa" />
                </div>
            </div>

            {/* Fecha de compra y Precio */}
            <div className="grid sm:grid-cols-2 gap-4">
                <div>
                    <label htmlFor="purchase_date" className="input-label">Fecha de Compra</label>
                    <input id="purchase_date" name="purchase_date" type="date" value={formData.purchase_date} onChange={handleChange} className="input-field" />
                </div>
                <div>
                    <div className="flex items-center justify-between">
                        <label htmlFor="license_price" className="input-label">Precio de Licencia ($)</label>
                        <button type="button" onClick={() => setShowTaxSettings(!showTaxSettings)} className="text-xs text-coffee-400 hover:text-coffee-300 flex items-center gap-1">
                            <Settings className="w-3 h-3" /> IVA {taxRate}%
                        </button>
                    </div>
                    <input id="license_price" name="license_price" type="number" value={formData.license_price} onChange={handleChange} className="input-field" placeholder="500.00" min="0" step="0.01" />
                </div>
            </div>

            {/* Tipo de IVA */}
            <div>
                <label className="input-label">Tratamiento del IVA</label>
                <div className="grid sm:grid-cols-3 gap-3 mt-2">
                    {TAX_TYPE_OPTIONS.map(opt => (
                        <label 
                            key={opt.value}
                            className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                formData.tax_type === opt.value 
                                    ? 'border-coffee-500 bg-coffee-500/10' 
                                    : 'border-coffee-700/50 hover:border-coffee-600'
                            }`}
                        >
                            <input
                                type="radio"
                                name="tax_type"
                                value={opt.value}
                                checked={formData.tax_type === opt.value}
                                onChange={handleChange}
                                className="sr-only"
                            />
                            <span className={`font-medium ${formData.tax_type === opt.value ? 'text-coffee-100' : 'text-coffee-300'}`}>
                                {opt.label}
                            </span>
                            <p className="text-xs text-coffee-500 mt-1">{opt.description}</p>
                        </label>
                    ))}
                </div>
            </div>

            {/* Desglose de IVA */}
            {displayInfo && (
                <div className="p-4 bg-coffee-800/30 rounded-lg border border-coffee-700/50 space-y-2 text-sm">
                    <div className="flex justify-between">
                        <span className="text-coffee-400">{displayInfo.label1}</span>
                        <span className="text-coffee-200">${displayInfo.value1}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-coffee-400">{displayInfo.label2}</span>
                        <span className="text-amber-400">${displayInfo.value2}</span>
                    </div>
                    <div className="flex justify-between font-medium pt-2 border-t border-coffee-700/50">
                        <span className="text-coffee-300">{displayInfo.totalLabel}</span>
                        <span className="text-green-400">${displayInfo.total}</span>
                    </div>
                </div>
            )}

            {/* Modal ajuste IVA */}
            {showTaxSettings && (
                <div className="p-4 bg-amber-900/20 rounded-lg border border-amber-700/50">
                    <h4 className="text-sm font-medium text-amber-300 mb-3">⚙️ Ajustar tasa de IVA</h4>
                    <div className="flex items-center gap-3">
                        <input type="number" value={tempTaxRate} onChange={(e) => setTempTaxRate(parseFloat(e.target.value) || 0)} className="input-field w-24" min="0" max="100" step="0.5" />
                        <span className="text-coffee-300">%</span>
                        <button type="button" onClick={saveTaxRate} className="btn-primary text-sm">Guardar</button>
                        <button type="button" onClick={() => { setTempTaxRate(taxRate); setShowTaxSettings(false); }} className="btn-secondary text-sm">Cancelar</button>
                    </div>
                </div>
            )}

            {/* Versión */}
            <div>
                <label htmlFor="software_version" className="input-label">Versión del Software</label>
                <input id="software_version" name="software_version" type="text" value={formData.software_version} onChange={handleChange} className="input-field" placeholder="v1.2.0" />
            </div>

            {/* Notas */}
            <div>
                <label htmlFor="notes" className="input-label">Notas</label>
                <textarea id="notes" name="notes" value={formData.notes} onChange={handleChange} rows={3} className="input-field resize-none" placeholder="Notas adicionales..." />
            </div>

            {/* Botones */}
            <div className="flex justify-end gap-3 pt-4 border-t border-coffee-700/50">
                <button type="button" onClick={onCancel} className="btn-secondary"><X className="w-4 h-4" /> Cancelar</button>
                <button type="submit" disabled={saving} className="btn-primary">
                    {saving ? <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Guardando...</> : <><Save className="w-4 h-4" /> Guardar</>}
                </button>
            </div>
        </form>
    );
}

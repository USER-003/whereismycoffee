/**
 * Formulario de Credenciales del Cliente
 * Las claves DTE tienen pestañas Producción/Pruebas
 */

import { useState, useEffect, useCallback } from 'react';
import { 
    Save, Monitor, Mail, Globe, Database, Key, 
    Eye, EyeOff, Copy, Check, Rocket, FlaskConical
} from 'lucide-react';

const emptyCredentials = {
    anydesk_id: '',
    email: '',
    email_password: '',
    portal_url: '',
    portal_user: '',
    portal_password: '',
    postgres_user: '',
    postgres_password: '',
    postgres_database: '',
    dte_public_key: '',
    dte_private_key: '',
    dte_api_key: '',
    dte_test_public_key: '',
    dte_test_private_key: '',
    dte_test_api_key: '',
    notes: ''
};

export default function CredentialsForm({ credentials = {}, onSave, loading = false }) {
    const [formData, setFormData] = useState({ ...emptyCredentials });
    const [dteEnv, setDteEnv] = useState('PRODUCTION');
    const [saving, setSaving] = useState(false);
    const [showPasswords, setShowPasswords] = useState({});
    const [copied, setCopied] = useState(null);

    useEffect(() => {
        if (credentials && typeof credentials === 'object') {
            if (credentials.PRODUCTION) {
                setFormData({ ...emptyCredentials, ...credentials.PRODUCTION });
            } else {
                setFormData({ ...emptyCredentials, ...credentials });
            }
        }
    }, [credentials]);

    const handleChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        try {
            await onSave(formData);
        } finally {
            setSaving(false);
        }
    };

    const togglePassword = (field) => setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }));
    
    const copyToClipboard = (text, field) => {
        navigator.clipboard.writeText(text);
        setCopied(field);
        setTimeout(() => setCopied(null), 2000);
    };

    if (loading) return <div className="p-6 text-center"><div className="w-6 h-6 border-2 border-coffee-500/30 border-t-coffee-500 rounded-full animate-spin mx-auto" /></div>;

    const dteFields = dteEnv === 'PRODUCTION' 
        ? { pub: 'dte_public_key', priv: 'dte_private_key', api: 'dte_api_key' }
        : { pub: 'dte_test_public_key', priv: 'dte_test_private_key', api: 'dte_test_api_key' };

    // Componente de campo de contraseña inline
    const renderPasswordField = (name, label) => (
        <div className="relative">
            <label className="input-label">{label}</label>
            <div className="relative">
                <input 
                    name={name} 
                    type={showPasswords[name] ? 'text' : 'password'} 
                    value={formData[name] || ''} 
                    onChange={handleChange} 
                    className="input-field pr-20" 
                    placeholder="••••••••" 
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    <button type="button" onClick={() => togglePassword(name)} className="p-1.5 text-coffee-500 hover:text-coffee-300 rounded">
                        {showPasswords[name] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                    {formData[name] && (
                        <button type="button" onClick={() => copyToClipboard(formData[name], name)} className="p-1.5 text-coffee-500 hover:text-coffee-300 rounded">
                            {copied === name ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            {/* AnyDesk */}
            <div className="p-4 bg-coffee-800/30 rounded-lg border border-coffee-700/50">
                <div className="flex items-center gap-2 mb-3">
                    <Monitor className="w-5 h-5 text-orange-400" />
                    <h3 className="font-medium text-coffee-100">AnyDesk</h3>
                </div>
                <div>
                    <label className="input-label">ID de AnyDesk</label>
                    <input name="anydesk_id" type="text" value={formData.anydesk_id || ''} onChange={handleChange} className="input-field" placeholder="123 456 789" />
                </div>
            </div>

            {/* Correo */}
            <div className="p-4 bg-coffee-800/30 rounded-lg border border-coffee-700/50">
                <div className="flex items-center gap-2 mb-3">
                    <Mail className="w-5 h-5 text-blue-400" />
                    <h3 className="font-medium text-coffee-100">Correo Electrónico</h3>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                        <label className="input-label">Correo</label>
                        <input name="email" type="email" value={formData.email || ''} onChange={handleChange} className="input-field" placeholder="correo@ejemplo.com" />
                    </div>
                    {renderPasswordField('email_password', 'Contraseña')}
                </div>
            </div>

            {/* Portal */}
            <div className="p-4 bg-coffee-800/30 rounded-lg border border-coffee-700/50">
                <div className="flex items-center gap-2 mb-3">
                    <Globe className="w-5 h-5 text-green-400" />
                    <h3 className="font-medium text-coffee-100">Portal de Facturación</h3>
                </div>
                <div className="space-y-4">
                    <div>
                        <label className="input-label">URL del Portal</label>
                        <input name="portal_url" type="url" value={formData.portal_url || ''} onChange={handleChange} className="input-field" placeholder="https://..." />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                        <div>
                            <label className="input-label">Usuario</label>
                            <input name="portal_user" type="text" value={formData.portal_user || ''} onChange={handleChange} className="input-field" />
                        </div>
                        {renderPasswordField('portal_password', 'Contraseña')}
                    </div>
                </div>
            </div>

            {/* PostgreSQL */}
            <div className="p-4 bg-coffee-800/30 rounded-lg border border-coffee-700/50">
                <div className="flex items-center gap-2 mb-3">
                    <Database className="w-5 h-5 text-cyan-400" />
                    <h3 className="font-medium text-coffee-100">PostgreSQL</h3>
                </div>
                <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                        <label className="input-label">Base de datos</label>
                        <input name="postgres_database" type="text" value={formData.postgres_database || ''} onChange={handleChange} className="input-field" />
                    </div>
                    <div>
                        <label className="input-label">Usuario</label>
                        <input name="postgres_user" type="text" value={formData.postgres_user || ''} onChange={handleChange} className="input-field" />
                    </div>
                    {renderPasswordField('postgres_password', 'Contraseña')}
                </div>
            </div>

            {/* DTE con pestañas */}
            <div className="p-4 bg-coffee-800/30 rounded-lg border border-coffee-700/50">
                <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                        <Key className="w-5 h-5 text-purple-400" />
                        <h3 className="font-medium text-coffee-100">Facturación Electrónica</h3>
                    </div>
                </div>

                {/* Pestañas solo para DTE */}
                <div className="flex gap-2 mb-4 p-1 bg-coffee-900/50 rounded-lg">
                    <button
                        type="button"
                        onClick={() => setDteEnv('PRODUCTION')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm transition-all ${
                            dteEnv === 'PRODUCTION' 
                                ? 'bg-green-900/40 text-green-300 border border-green-700/50' 
                                : 'text-coffee-400 hover:text-coffee-200'
                        }`}
                    >
                        <Rocket className="w-4 h-4" /> Producción
                    </button>
                    <button
                        type="button"
                        onClick={() => setDteEnv('TESTING')}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-sm transition-all ${
                            dteEnv === 'TESTING' 
                                ? 'bg-blue-900/40 text-blue-300 border border-blue-700/50' 
                                : 'text-coffee-400 hover:text-coffee-200'
                        }`}
                    >
                        <FlaskConical className="w-4 h-4" /> Pruebas
                    </button>
                </div>

                <div className="space-y-4">
                    <div>
                        <label className="input-label">Clave Pública</label>
                        <textarea name={dteFields.pub} value={formData[dteFields.pub] || ''} onChange={handleChange} className="input-field resize-none font-mono text-xs" rows={2} />
                    </div>
                    <div>
                        <label className="input-label">Clave Privada</label>
                        <textarea name={dteFields.priv} value={formData[dteFields.priv] || ''} onChange={handleChange} className="input-field resize-none font-mono text-xs" rows={2} />
                    </div>
                    <div>
                        <label className="input-label">API Key</label>
                        <input name={dteFields.api} type="text" value={formData[dteFields.api] || ''} onChange={handleChange} className="input-field font-mono text-sm" />
                    </div>
                </div>
            </div>

            {/* Notas */}
            <div>
                <label className="input-label">Notas adicionales</label>
                <textarea name="notes" value={formData.notes || ''} onChange={handleChange} className="input-field resize-none" rows={2} placeholder="Notas sobre las credenciales..." />
            </div>

            {/* Guardar */}
            <div className="flex justify-end pt-4 border-t border-coffee-700/50">
                <button type="submit" disabled={saving} className="btn-primary">
                    {saving ? (
                        <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Guardando...</>
                    ) : (
                        <><Save className="w-4 h-4" /> Guardar Credenciales</>
                    )}
                </button>
            </div>
        </form>
    );
}

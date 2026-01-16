/**
 * Página de Detalle de Cliente
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { 
    ArrowLeft, Edit, Trash2, Phone, MapPin, Calendar,
    Package, Plus, ExternalLink, AlertTriangle, Shield, 
    Receipt, DollarSign, KeyRound, MapPinned
} from 'lucide-react';
import { clientService, visitService, supportService, chargesService, credentialsService } from '../services/api';
import Layout from '../components/layout/Layout';
import StatusBadge from '../components/common/StatusBadge';
import SupportBadge from '../components/common/SupportBadge';
import StatusProgress from '../components/clients/StatusProgress';
import VisitsList from '../components/visits/VisitsList';
import VisitForm from '../components/visits/VisitForm';
import ClientForm from '../components/clients/ClientForm';
import SupportHistory from '../components/support/SupportHistory';
import ServiceChargesHistory from '../components/charges/ServiceChargesHistory';
import CredentialsForm from '../components/credentials/CredentialsForm';

// Mapa de departamentos
const DEPARTMENTS = {
    SAN_SALVADOR: 'San Salvador',
    LA_LIBERTAD: 'La Libertad',
    SANTA_ANA: 'Santa Ana',
    SAN_MIGUEL: 'San Miguel',
    USULUTAN: 'Usulután',
    SONSONATE: 'Sonsonate',
    LA_UNION: 'La Unión',
    LA_PAZ: 'La Paz',
    CHALATENANGO: 'Chalatenango',
    CUSCATLAN: 'Cuscatlán',
    AHUACHAPAN: 'Ahuachapán',
    MORAZAN: 'Morazán',
    SAN_VICENTE: 'San Vicente',
    CABANAS: 'Cabañas'
};

export default function ClientPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isNew = id === 'new';

    const [client, setClient] = useState(null);
    const [visits, setVisits] = useState([]);
    const [supportData, setSupportData] = useState({ periods: [], summary: {} });
    const [chargesData, setChargesData] = useState({ charges: [], summary: {} });
    const [credentials, setCredentials] = useState({});
    const [loading, setLoading] = useState(!isNew);
    const [editing, setEditing] = useState(isNew);
    const [showVisitForm, setShowVisitForm] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [activeTab, setActiveTab] = useState('visits');

    // Cargar datos
    const loadClient = async () => {
        if (isNew) return;
        setLoading(true);
        try {
            const response = await clientService.getById(id);
            setClient(response.data);
        } catch (error) {
            console.error('Error al cargar cliente:', error);
            navigate('/');
        } finally {
            setLoading(false);
        }
    };

    const loadVisits = async () => {
        if (isNew) return;
        try {
            const response = await visitService.getByClient(id);
            setVisits(response.data || []);
        } catch (error) {
            console.error('Error al cargar visitas:', error);
        }
    };

    const loadSupport = async () => {
        if (isNew) return;
        try {
            const response = await supportService.getByClient(id);
            setSupportData(response.data || { periods: [], summary: {} });
        } catch (error) {
            console.error('Error al cargar soporte:', error);
        }
    };

    const loadCharges = async () => {
        if (isNew) return;
        try {
            const response = await chargesService.getByClient(id);
            setChargesData(response.data || { charges: [], summary: {} });
        } catch (error) {
            console.error('Error al cargar cobros:', error);
        }
    };

    const loadCredentials = async () => {
        if (isNew) return;
        try {
            const response = await credentialsService.getByClient(id);
            setCredentials(response.data || {});
        } catch (error) {
            console.error('Error al cargar credenciales:', error);
        }
    };

    useEffect(() => {
        loadClient();
        loadVisits();
        loadSupport();
        loadCharges();
        loadCredentials();
    }, [id]);

    // Handlers
    const handleSaveClient = async (data) => {
        try {
            if (isNew) {
                const response = await clientService.create(data);
                navigate(`/clients/${response.data.id}`);
            } else {
                await clientService.update(id, data);
                setClient({ ...client, ...data });
                setEditing(false);
            }
        } catch (error) {
            console.error('Error al guardar cliente:', error);
            alert('Error al guardar el cliente');
        }
    };

    const handleDeleteClient = async () => {
        try {
            await clientService.delete(id);
            navigate('/');
        } catch (error) {
            console.error('Error al eliminar cliente:', error);
            alert('Error al eliminar el cliente');
        }
    };

    const handleCreateVisit = async (data) => {
        try {
            await visitService.create({ ...data, client_id: id });
            loadVisits();
            setShowVisitForm(false);
        } catch (error) {
            console.error('Error al crear visita:', error);
        }
    };

    const handleToggleVisit = async (visitId) => {
        try {
            await visitService.toggle(visitId);
            loadVisits();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleDeleteVisit = async (visitId) => {
        try {
            await visitService.delete(visitId);
            loadVisits();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleRenewSupport = async (data) => {
        try {
            await supportService.renew(id, data);
            loadSupport();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleDeleteSupportPeriod = async (periodId) => {
        try {
            await supportService.delete(periodId);
            loadSupport();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleCreateCharge = async (data) => {
        try {
            await chargesService.create({ ...data, client_id: id });
            loadCharges();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleToggleChargePaid = async (chargeId) => {
        try {
            await chargesService.togglePaid(chargeId);
            loadCharges();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleDeleteCharge = async (chargeId) => {
        try {
            await chargesService.delete(chargeId);
            loadCharges();
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleSaveCredentials = async (data) => {
        try {
            await credentialsService.save(id, data);
            loadCredentials();
        } catch (error) {
            console.error('Error:', error);
            alert('Error al guardar credenciales');
        }
    };

    // Helpers
    const getMapsLink = (address) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
    const getWhatsAppLink = (phone) => `https://wa.me/${phone.replace(/[^0-9]/g, '')}`;
    const getTotalRevenue = () => {
        const license = parseFloat(client?.license_price) || 0;
        const support = supportData.summary?.totalPaid || 0;
        const services = chargesData.summary?.totalPaid || 0;
        return license + support + services;
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex items-center justify-center h-64">
                    <div className="w-8 h-8 border-2 border-coffee-500/30 border-t-coffee-500 rounded-full animate-spin" />
                </div>
            </Layout>
        );
    }

    if (isNew || editing) {
        return (
            <Layout>
                <div className="max-w-2xl mx-auto">
                    <div className="flex items-center gap-4 mb-6">
                        <button onClick={() => isNew ? navigate('/') : setEditing(false)} className="p-2 hover:bg-coffee-800/50 rounded-lg">
                            <ArrowLeft className="w-5 h-5 text-coffee-400" />
                        </button>
                        <h1 className="text-2xl font-bold text-coffee-100">
                            {isNew ? 'Nuevo Cliente' : 'Editar Cliente'}
                        </h1>
                    </div>
                    <ClientForm client={client} onSave={handleSaveClient} onCancel={() => isNew ? navigate('/') : setEditing(false)} />
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="flex items-start gap-4">
                        <button onClick={() => navigate('/')} className="p-2 hover:bg-coffee-800/50 rounded-lg mt-1">
                            <ArrowLeft className="w-5 h-5 text-coffee-400" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-bold text-coffee-100">{client.name}</h1>
                            <div className="flex items-center gap-3 mt-2 flex-wrap">
                                <StatusBadge status={client.status} />
                                <SupportBadge hasSupport={supportData.summary?.isActive} expirationDate={supportData.summary?.lastSupportEnd} />
                                {client.department && (
                                    <span className="flex items-center gap-1 text-xs bg-coffee-800/50 text-coffee-300 px-2 py-1 rounded">
                                        <MapPinned className="w-3 h-3" />
                                        {DEPARTMENTS[client.department]}
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <button onClick={() => setEditing(true)} className="btn-secondary">
                            <Edit className="w-4 h-4" /> Editar
                        </button>
                        <button onClick={() => setShowDeleteConfirm(true)} className="btn-danger">
                            <Trash2 className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                <StatusProgress currentStatus={client.status} />

                {/* Info cards */}
                <div className="grid md:grid-cols-2 gap-6">
                    <div className="glass-card p-6 space-y-4">
                        <h2 className="text-lg font-semibold text-coffee-100">Información de Contacto</h2>
                        
                        {client.contact_number && (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <Phone className="w-5 h-5 text-coffee-400" />
                                    <span className="text-coffee-200">{client.contact_number}</span>
                                </div>
                                <a href={getWhatsAppLink(client.contact_number)} target="_blank" rel="noopener noreferrer" className="text-green-400 hover:text-green-300 flex items-center gap-1 text-sm">
                                    WhatsApp <ExternalLink className="w-3 h-3" />
                                </a>
                            </div>
                        )}

                        {client.address && (
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <MapPin className="w-5 h-5 text-coffee-400" />
                                    <span className="text-coffee-200">{client.address}</span>
                                </div>
                                <a href={getMapsLink(client.address)} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 flex items-center gap-1 text-sm">
                                    Maps <ExternalLink className="w-3 h-3" />
                                </a>
                            </div>
                        )}

                        {client.purchase_date && (
                            <div className="flex items-center gap-3">
                                <Calendar className="w-5 h-5 text-coffee-400" />
                                <span className="text-coffee-200">Compra: {new Date(client.purchase_date).toLocaleDateString('es')}</span>
                            </div>
                        )}

                        {client.license_price && (
                            <div className="flex items-center gap-3">
                                <DollarSign className="w-5 h-5 text-coffee-400" />
                                <span className="text-coffee-200">Licencia: <strong className="text-green-400">${parseFloat(client.license_price).toFixed(2)}</strong></span>
                            </div>
                        )}

                        {client.software_version && (
                            <div className="flex items-center gap-3">
                                <Package className="w-5 h-5 text-coffee-400" />
                                <span className="text-coffee-200">Versión: <code className="px-2 py-0.5 bg-coffee-800/50 rounded text-sm">{client.software_version}</code></span>
                            </div>
                        )}

                        {client.status !== 'PROSPECT' && (
                            <div className="pt-3 mt-3 border-t border-coffee-700/50">
                                <div className="flex items-center justify-between">
                                    <span className="text-coffee-400 text-sm">Total Ingresos:</span>
                                    <span className="text-xl font-bold text-green-400">${getTotalRevenue().toFixed(2)}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="glass-card p-6">
                        <h2 className="text-lg font-semibold text-coffee-100 mb-4">Notas</h2>
                        {client.notes ? (
                            <p className="text-coffee-300 whitespace-pre-wrap">{client.notes}</p>
                        ) : (
                            <p className="text-coffee-500 italic">Sin notas registradas</p>
                        )}
                    </div>
                </div>

                {/* Tabs */}
                <div className="glass-card">
                    <div className="flex border-b border-coffee-700/50 overflow-x-auto">
                        <button onClick={() => setActiveTab('visits')} className={`px-5 py-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'visits' ? 'text-coffee-100 border-b-2 border-coffee-500' : 'text-coffee-400 hover:text-coffee-200'}`}>
                            Visitas ({visits.length})
                        </button>
                        <button onClick={() => setActiveTab('support')} className={`px-5 py-4 font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'support' ? 'text-coffee-100 border-b-2 border-coffee-500' : 'text-coffee-400 hover:text-coffee-200'}`}>
                            <Shield className="w-4 h-4" /> Soporte
                        </button>
                        <button onClick={() => setActiveTab('charges')} className={`px-5 py-4 font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'charges' ? 'text-coffee-100 border-b-2 border-coffee-500' : 'text-coffee-400 hover:text-coffee-200'}`}>
                            <Receipt className="w-4 h-4" /> Cobros
                        </button>
                        <button onClick={() => setActiveTab('credentials')} className={`px-5 py-4 font-medium transition-colors flex items-center gap-2 whitespace-nowrap ${activeTab === 'credentials' ? 'text-coffee-100 border-b-2 border-coffee-500' : 'text-coffee-400 hover:text-coffee-200'}`}>
                            <KeyRound className="w-4 h-4" /> Cuentas
                        </button>
                    </div>

                    <div className="p-6">
                        {activeTab === 'visits' && (
                            <>
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-lg font-semibold text-coffee-100">Visitas</h2>
                                    <button onClick={() => setShowVisitForm(true)} className="btn-primary">
                                        <Plus className="w-4 h-4" /> Nueva Visita
                                    </button>
                                </div>
                                <VisitsList visits={visits} onToggle={handleToggleVisit} onDelete={handleDeleteVisit} />
                            </>
                        )}

                        {activeTab === 'support' && (
                            <SupportHistory periods={supportData.periods} summary={supportData.summary} onRenew={handleRenewSupport} onDelete={handleDeleteSupportPeriod} />
                        )}

                        {activeTab === 'charges' && (
                            <ServiceChargesHistory charges={chargesData.charges} summary={chargesData.summary} onCreate={handleCreateCharge} onDelete={handleDeleteCharge} onTogglePaid={handleToggleChargePaid} />
                        )}

                        {activeTab === 'credentials' && (
                            <CredentialsForm credentials={credentials} onSave={handleSaveCredentials} />
                        )}
                    </div>
                </div>

                {/* Modals */}
                {showVisitForm && <VisitForm onSave={handleCreateVisit} onClose={() => setShowVisitForm(false)} />}

                {showDeleteConfirm && (
                    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                        <div className="glass-card p-6 max-w-md w-full animate-fade-in">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-2 bg-red-900/30 rounded-lg">
                                    <AlertTriangle className="w-6 h-6 text-red-400" />
                                </div>
                                <h3 className="text-lg font-semibold text-coffee-100">Eliminar Cliente</h3>
                            </div>
                            <p className="text-coffee-300 mb-6">
                                ¿Eliminar a <strong>{client.name}</strong>? Se eliminarán todas sus visitas, soporte, cobros y credenciales.
                            </p>
                            <div className="flex justify-end gap-3">
                                <button onClick={() => setShowDeleteConfirm(false)} className="btn-secondary">Cancelar</button>
                                <button onClick={handleDeleteClient} className="btn-danger">
                                    <Trash2 className="w-4 h-4" /> Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}

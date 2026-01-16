/**
 * Dashboard Principal
 * Lista de clientes + Métricas financieras
 */

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
    Search, Filter, Plus, Users, Clock,
    FlaskConical, Rocket, ChevronRight,
    Phone, RefreshCw, DollarSign, Shield, Wrench,
    TrendingUp, BarChart3, MapPin
} from 'lucide-react';
import { clientService, dashboardService } from '../services/api';
import Layout from '../components/layout/Layout';
import StatusBadge from '../components/common/StatusBadge';
import SupportBadge from '../components/common/SupportBadge';

// Configuración de estados
const STATUS_OPTIONS = [
    { value: '', label: 'Todos los estados', icon: Users },
    { value: 'PROSPECT', label: 'Prospectos', icon: Users },
    { value: 'PENDING_INSTALLATION', label: 'Pendiente Instalación', icon: Clock },
    { value: 'TESTING', label: 'Fase 1: Pruebas', icon: FlaskConical },
    { value: 'PRODUCTION', label: 'Fase 2: Producción', icon: Rocket },
];

const DEPARTMENTS = {
    SAN_SALVADOR: 'San Salvador', LA_LIBERTAD: 'La Libertad', SANTA_ANA: 'Santa Ana',
    SAN_MIGUEL: 'San Miguel', USULUTAN: 'Usulután', SONSONATE: 'Sonsonate',
    LA_UNION: 'La Unión', LA_PAZ: 'La Paz', CHALATENANGO: 'Chalatenango',
    CUSCATLAN: 'Cuscatlán', AHUACHAPAN: 'Ahuachapán', MORAZAN: 'Morazán',
    SAN_VICENTE: 'San Vicente', CABANAS: 'Cabañas'
};

export default function Dashboard() {
    const [clients, setClients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [departmentFilter, setDepartmentFilter] = useState('');
    const [stats, setStats] = useState({});
    const [financial, setFinancial] = useState(null);
    const [showFinancial, setShowFinancial] = useState(true);
    
    const navigate = useNavigate();

    const loadClients = async () => {
        setLoading(true);
        try {
            const response = await clientService.getAll({
                status: statusFilter,
                search: search,
                department: departmentFilter
            });
            setClients(response.data || []);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            const response = await clientService.getStats();
            setStats(response.data || {});
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const loadFinancial = async () => {
        try {
            const response = await dashboardService.getFinancialSummary({
                department: departmentFilter
            });
            setFinancial(response.data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    useEffect(() => {
        loadClients();
        loadStats();
        loadFinancial();
    }, [statusFilter, departmentFilter]);

    useEffect(() => {
        const timer = setTimeout(() => loadClients(), 300);
        return () => clearTimeout(timer);
    }, [search]);

    const totalClients = Object.values(stats).reduce((sum, count) => sum + count, 0);

    return (
        <Layout>
            <div className="space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-coffee-100">Dashboard</h1>
                        <p className="text-coffee-400 mt-1">{totalClients} clientes en total</p>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={() => setShowFinancial(!showFinancial)} className="btn-secondary">
                            <BarChart3 className="w-5 h-5" />
                            {showFinancial ? 'Ocultar' : 'Mostrar'} Métricas
                        </button>
                        <button onClick={() => navigate('/clients/new')} className="btn-primary">
                            <Plus className="w-5 h-5" /> Nuevo Cliente
                        </button>
                    </div>
                </div>

                {/* Métricas Financieras */}
                {showFinancial && financial && (
                    <div className="space-y-4">
                        {/* Resumen principal */}
                        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                            <div className="glass-card p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <TrendingUp className="w-4 h-4 text-green-400" />
                                    <span className="text-xs text-coffee-400">Total Generado</span>
                                </div>
                                <p className="text-2xl font-bold text-green-400">
                                    ${financial.summary.grandTotal.toFixed(2)}
                                </p>
                            </div>
                            
                            <div className="glass-card p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <DollarSign className="w-4 h-4 text-blue-400" />
                                    <span className="text-xs text-coffee-400">Licencias</span>
                                </div>
                                <p className="text-xl font-bold text-blue-400">
                                    ${financial.licenses.totalAmount.toFixed(2)}
                                </p>
                                <p className="text-xs text-coffee-500">{financial.licenses.totalSales} ventas</p>
                            </div>

                            <div className="glass-card p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Shield className="w-4 h-4 text-purple-400" />
                                    <span className="text-xs text-coffee-400">Soporte</span>
                                </div>
                                <p className="text-xl font-bold text-purple-400">
                                    ${financial.support.totalAmount.toFixed(2)}
                                </p>
                                <p className="text-xs text-coffee-500">{financial.support.totalPeriods} períodos</p>
                            </div>

                            <div className="glass-card p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <Wrench className="w-4 h-4 text-orange-400" />
                                    <span className="text-xs text-coffee-400">Servicios</span>
                                </div>
                                <p className="text-xl font-bold text-orange-400">
                                    ${financial.charges.totalAmount.toFixed(2)}
                                </p>
                                <p className="text-xs text-coffee-500">
                                    ${financial.charges.pendingAmount.toFixed(2)} pendiente
                                </p>
                            </div>

                            <div className="glass-card p-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <BarChart3 className="w-4 h-4 text-amber-400" />
                                    <span className="text-xs text-coffee-400">IVA ({financial.summary.taxRate}%)</span>
                                </div>
                                <p className="text-xl font-bold text-amber-400">
                                    ${financial.summary.totalIva.toFixed(2)}
                                </p>
                                <p className="text-xs text-coffee-500">De ventas con IVA</p>
                            </div>
                        </div>

                        {/* Desglose de licencias y departamentos */}
                        <div className="grid lg:grid-cols-2 gap-4">
                            {/* Desglose por tipo de IVA */}
                            <div className="glass-card p-4">
                                <h3 className="text-sm font-medium text-coffee-300 mb-3">Desglose de Licencias por IVA</h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-coffee-400">Sin IVA (netas):</span>
                                        <span className="text-coffee-200">${financial.licenses.noTaxAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-coffee-400">Con IVA incluido:</span>
                                        <span className="text-coffee-200">${financial.licenses.taxIncludedAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-coffee-400">Con IVA separado:</span>
                                        <span className="text-coffee-200">${financial.licenses.taxSeparateAmount.toFixed(2)}</span>
                                    </div>
                                    <div className="flex justify-between pt-2 border-t border-coffee-700/50">
                                        <span className="text-coffee-300 font-medium">IVA de licencias:</span>
                                        <span className="text-amber-400 font-medium">${financial.licenses.ivaFromSales.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Clientes por departamento */}
                            <div className="glass-card p-4">
                                <h3 className="text-sm font-medium text-coffee-300 mb-3">Clientes por Departamento</h3>
                                <div className="space-y-2 text-sm max-h-32 overflow-y-auto">
                                    {financial.clientsByDepartment?.length > 0 ? (
                                        financial.clientsByDepartment.map((dept) => (
                                            <div key={dept.department} className="flex justify-between items-center">
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="w-3 h-3 text-coffee-500" />
                                                    <span className="text-coffee-300">{DEPARTMENTS[dept.department] || dept.department}</span>
                                                </div>
                                                <div className="flex items-center gap-3">
                                                    <span className="text-coffee-400">{dept.count} clientes</span>
                                                    <span className="text-green-400 font-medium">${parseFloat(dept.total_licenses || 0).toFixed(2)}</span>
                                                </div>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-coffee-500 text-center py-2">Sin departamentos asignados</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Clientes por mes */}
                        {financial.clientsByMonth?.length > 0 && (
                            <div className="glass-card p-4">
                                <h3 className="text-sm font-medium text-coffee-300 mb-3">Nuevos Clientes por Mes</h3>
                                <div className="flex gap-2 overflow-x-auto">
                                    {financial.clientsByMonth.map((m) => (
                                        <div key={m.month} className="flex-shrink-0 text-center px-4 py-2 bg-coffee-800/30 rounded-lg">
                                            <p className="text-lg font-bold text-coffee-100">{m.count}</p>
                                            <p className="text-xs text-coffee-500">{m.month}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Stats Cards */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {STATUS_OPTIONS.slice(1).map((status) => {
                        const Icon = status.icon;
                        const count = stats[status.value] || 0;
                        return (
                            <button
                                key={status.value}
                                onClick={() => setStatusFilter(statusFilter === status.value ? '' : status.value)}
                                className={`glass-card p-4 text-left transition-all duration-200 ${
                                    statusFilter === status.value 
                                        ? 'ring-2 ring-coffee-500 border-coffee-500' 
                                        : 'hover:border-coffee-600'
                                }`}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={`p-2 rounded-lg ${statusFilter === status.value ? 'bg-coffee-600/30' : 'bg-coffee-800/50'}`}>
                                        <Icon className="w-5 h-5 text-coffee-300" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-coffee-100">{count}</p>
                                        <p className="text-xs text-coffee-400 truncate">{status.label}</p>
                                    </div>
                                </div>
                            </button>
                        );
                    })}
                </div>

                {/* Filtros */}
                <div className="glass-card p-4">
                    <div className="flex flex-col sm:flex-row gap-4">
                        <div className="flex-1 relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-coffee-500" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Buscar por nombre..."
                                className="input-field pl-10"
                            />
                        </div>

                        <div className="relative sm:w-48">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-coffee-500" />
                            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input-field pl-10">
                                {STATUS_OPTIONS.map((opt) => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                            </select>
                        </div>

                        <div className="relative sm:w-48">
                            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-coffee-500" />
                            <select value={departmentFilter} onChange={(e) => setDepartmentFilter(e.target.value)} className="input-field pl-10">
                                <option value="">Todos los dptos.</option>
                                {Object.entries(DEPARTMENTS).map(([val, label]) => <option key={val} value={val}>{label}</option>)}
                            </select>
                        </div>

                        <button onClick={() => { loadClients(); loadFinancial(); }} className="btn-secondary" title="Refrescar">
                            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Tabla de clientes */}
                <div className="glass-card overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center">
                            <div className="w-8 h-8 border-2 border-coffee-500/30 border-t-coffee-500 rounded-full animate-spin mx-auto" />
                            <p className="text-coffee-400 mt-3">Cargando clientes...</p>
                        </div>
                    ) : clients.length === 0 ? (
                        <div className="p-8 text-center">
                            <Users className="w-12 h-12 text-coffee-600 mx-auto mb-3" />
                            <p className="text-coffee-300 font-medium">No se encontraron clientes</p>
                            <p className="text-coffee-500 text-sm mt-1">
                                {search || statusFilter || departmentFilter ? 'Intenta con otros filtros' : 'Comienza agregando tu primer cliente'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-coffee-800/50">
                                    <tr>
                                        <th className="table-header">Cliente</th>
                                        <th className="table-header">Estado</th>
                                        <th className="table-header">Soporte</th>
                                        <th className="table-header">Versión</th>
                                        <th className="table-header">Contacto</th>
                                        <th className="table-header w-10"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {clients.map((client, index) => (
                                        <tr
                                            key={client.id}
                                            onClick={() => navigate(`/clients/${client.id}`)}
                                            className="table-row"
                                            style={{ animationDelay: `${index * 50}ms` }}
                                        >
                                            <td className="table-cell">
                                                <p className="font-medium text-coffee-100">{client.name}</p>
                                                {client.department && (
                                                    <p className="text-xs text-coffee-500 mt-0.5">
                                                        {DEPARTMENTS[client.department]}
                                                    </p>
                                                )}
                                            </td>
                                            <td className="table-cell"><StatusBadge status={client.status} /></td>
                                            <td className="table-cell">
                                                <SupportBadge hasSupport={client.has_support} expirationDate={client.support_expiration} />
                                            </td>
                                            <td className="table-cell">
                                                {client.software_version ? (
                                                    <code className="px-2 py-1 bg-coffee-800/50 rounded text-xs text-coffee-300">{client.software_version}</code>
                                                ) : <span className="text-coffee-600">—</span>}
                                            </td>
                                            <td className="table-cell">
                                                {client.contact_number ? (
                                                    <div className="flex items-center gap-1.5 text-coffee-300">
                                                        <Phone className="w-4 h-4" />
                                                        <span className="text-sm">{client.contact_number}</span>
                                                    </div>
                                                ) : <span className="text-coffee-600">—</span>}
                                            </td>
                                            <td className="table-cell"><ChevronRight className="w-5 h-5 text-coffee-600" /></td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </Layout>
    );
}

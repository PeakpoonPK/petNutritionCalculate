import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import {
    getOrders,
    createInvoice,
    type Order,
    type OrderStatus
} from "../data/store";
import {
    ShoppingBag,
    Search,
    CheckCircle2,
    AlertCircle,
    Clock,
    FileText,
    CreditCard,
    ArrowRight,
    X,
    QrCode,
    Filter,
    Package,
    Calendar,
    DollarSign
} from "lucide-react";

export default function Orders() {
    const [orders, setOrders] = useState<Order[]>([]);
    const [selectedOrderIds, setSelectedOrderIds] = useState<string[]>([]);
    const [filterStatus, setFilterStatus] = useState<OrderStatus | 'all'>('all');
    const [searchTerm, setSearchTerm] = useState("");
    const [showBillingModal, setShowBillingModal] = useState(false);
    const [currentInvoice, setCurrentInvoice] = useState<any>(null);

    useEffect(() => {
        setOrders(getOrders());
    }, []);

    const filteredOrders = orders.filter(order => {
        const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
        const matchesSearch = order.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.id.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesStatus && matchesSearch;
    });

    const handleSelectOrder = (id: string) => {
        setSelectedOrderIds(prev =>
            prev.includes(id) ? prev.filter(oid => oid !== id) : [...prev, id]
        );
    };

    const handleCreateInvoice = () => {
        if (selectedOrderIds.length === 0) return;
        const invoice = createInvoice(selectedOrderIds);
        setCurrentInvoice(invoice);
        setShowBillingModal(true);
        // Refresh orders
        setOrders(getOrders());
        setSelectedOrderIds([]);
    };

    const getStatusStyle = (status: OrderStatus) => {
        switch (status) {
            case 'pending': return 'bg-[#FFF0B3] text-[#172B4D] border-[#FFC400]';
            case 'invoiced': return 'bg-[#DEEBFF] text-[#0052CC] border-[#0052CC]';
            case 'production': return 'bg-[#EAE6FF] text-[#403294] border-[#403294]';
            case 'shipped': return 'bg-[#E3FCEF] text-[#006644] border-[#006644]';
            case 'completed': return 'bg-[#E3FCEF] text-[#006644] border-[#00875A]';
            default: return 'bg-[#F4F5F7] text-[#172B4D] border-[#DFE1E6]';
        }
    };

    const stats = {
        total: filteredOrders.length,
        pending: filteredOrders.filter(o => o.status === 'pending').length,
        invoiced: filteredOrders.filter(o => o.status === 'invoiced').length,
        valuePaid: filteredOrders.filter(o => ['production', 'shipped', 'completed'].includes(o.status)).reduce((sum, o) => sum + o.totalAmount, 0)
    };

    return (
        <Layout title="Orders Management">
            {/* Stats Row - Matching Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">Total Orders</p>
                            <p className="text-xl font-semibold text-[#172B4D]">{stats.total}</p>
                        </div>
                        <div className="w-8 h-8 bg-[#DEEBFF] rounded flex items-center justify-center">
                            <ShoppingBag className="w-4 h-4 text-[#0052CC]" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">Pending Factory</p>
                            <p className="text-xl font-semibold text-[#FF991F]">{stats.pending}</p>
                        </div>
                        <div className="w-8 h-8 bg-[#FFF0B3] rounded flex items-center justify-center">
                            <Clock className="w-4 h-4 text-[#FF991F]" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">Invoiced</p>
                            <p className="text-xl font-semibold text-[#0052CC]">{stats.invoiced}</p>
                        </div>
                        <div className="w-8 h-8 bg-[#DEEBFF] rounded flex items-center justify-center">
                            <Package className="w-4 h-4 text-[#0052CC]" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">Total Revenue</p>
                            <p className="text-xl font-semibold text-[#172B4D]">฿{stats.valuePaid.toLocaleString()}</p>
                        </div>
                        <div className="w-8 h-8 bg-[#E3FCEF] rounded flex items-center justify-center">
                            <DollarSign className="w-4 h-4 text-[#00875A]" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Container - Matching Dashboard Queue Table */}
            <div className="bg-white rounded border border-[#DFE1E6] overflow-hidden">
                {/* Header with Filters */}
                <div className="px-4 py-3 border-b border-[#DFE1E6] bg-white">
                    <div className="flex items-center justify-between mb-3">
                        <div>
                            <h3 className="font-semibold text-[#172B4D] text-sm">Customer Orders</h3>
                            <p className="text-[10px] text-[#5E6C84] mt-0.5">Manage paid visit orders and synchronize with factory production</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                        <div className="flex items-center gap-1.5 mr-2">
                            <Filter className="w-3.5 h-3.5 text-[#5E6C84]" />
                            <span className="text-[10px] font-medium text-[#5E6C84]">Filter:</span>
                        </div>

                        <div className="relative">
                            <Search className="w-3 h-3 text-[#5E6C84] absolute left-2 top-1/2 -translate-y-1/2" />
                            <input
                                type="text"
                                placeholder="Search name or ID..."
                                className="pl-7 pr-3 py-1 text-[10px] border border-[#DFE1E6] rounded bg-[#F4F5F7] hover:bg-white focus:bg-white transition-all outline-none w-48"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <select
                            className="px-2 py-1 text-[10px] border border-[#DFE1E6] rounded bg-white hover:bg-[#F4F5F7] transition-colors outline-none"
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value as any)}
                        >
                            <option value="all">All Status</option>
                            <option value="pending">Pending</option>
                            <option value="invoiced">Invoiced</option>
                            <option value="production">Production</option>
                            <option value="shipped">Shipped</option>
                            <option value="completed">Completed</option>
                        </select>

                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setFilterStatus("all");
                            }}
                            className="px-2 py-1 text-[10px] text-[#0052CC] hover:bg-[#DEEBFF] rounded transition-colors"
                        >
                            Clear Filters
                        </button>
                    </div>
                </div>

                {/* Table - Matching Dashboard Style */}
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="bg-[#F4F5F7] border-b border-[#DFE1E6]">
                                <th className="px-4 py-2 text-left w-10">
                                    <input
                                        type="checkbox"
                                        className="rounded text-[#0052CC] scale-75"
                                        checked={selectedOrderIds.length === filteredOrders.filter(o => o.status === 'pending').length && filteredOrders.length > 0}
                                        onChange={(e) => {
                                            if (e.target.checked) {
                                                setSelectedOrderIds(filteredOrders.filter(o => o.status === 'pending').map(o => o.id));
                                            } else {
                                                setSelectedOrderIds([]);
                                            }
                                        }}
                                    />
                                </th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Order ID</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Patient</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Date</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Amount</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Status</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Invoice ID</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.length > 0 ? filteredOrders.map((order) => (
                                <tr key={order.id} className="border-b border-[#DFE1E6] hover:bg-[#F4F5F7] transition-colors">
                                    <td className="px-4 py-3">
                                        {order.status === 'pending' && (
                                            <input
                                                type="checkbox"
                                                className="rounded text-[#0052CC] scale-75"
                                                checked={selectedOrderIds.includes(order.id)}
                                                onChange={() => handleSelectOrder(order.id)}
                                            />
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-[11px] font-medium text-[#0052CC]">
                                        #{order.id}
                                    </td>
                                    <td className="px-4 py-3 text-[11px] text-[#172B4D]">
                                        {order.patientName}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1 text-[11px] text-[#172B4D]">
                                            <Calendar className="w-3 h-3 text-[#5E6C84]" />
                                            {new Date(order.date).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-[11px] font-semibold text-[#172B4D]">
                                        ฿{order.totalAmount.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border ${getStatusStyle(order.status)}`}>
                                            {order.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-[11px] text-[#5E6C84]">
                                        {order.invoiceId ? (
                                            <span className="font-medium text-[#0052CC]">{order.invoiceId}</span>
                                        ) : (
                                            <span className="text-[10px] italic text-[#C1C7D0]">Wait for Invoicing</span>
                                        )}
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={7} className="px-4 py-12 text-center">
                                        <AlertCircle className="w-5 h-5 text-[#5E6C84] mx-auto mb-2 opacity-50" />
                                        <p className="text-[11px] font-medium text-[#172B4D]">No orders matched criteria</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer */}
                <div className="px-4 py-2 border-t border-[#DFE1E6] bg-[#F4F5F7]">
                    <p className="text-[10px] text-[#5E6C84]">
                        Showing {filteredOrders.length} orders
                    </p>
                </div>
            </div>

            {/* Sticky Action Bar — Matching Modern Style */}
            {selectedOrderIds.length > 0 && (
                <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#172B4D] text-white px-5 py-3 rounded-lg shadow-2xl flex items-center gap-6 animate-in slide-in-from-bottom-4 duration-300 z-40 border border-white/10">
                    <div>
                        <p className="text-[9px] font-bold text-[#A5ADBA] uppercase tracking-wider">Ready for Factory</p>
                        <p className="text-sm font-semibold">
                            {selectedOrderIds.length} Orders • ฿{orders.filter(o => selectedOrderIds.includes(o.id)).reduce((sum, o) => sum + o.totalAmount, 0).toLocaleString()}
                        </p>
                    </div>
                    <button
                        onClick={handleCreateInvoice}
                        className="bg-[#0052CC] hover:bg-[#0747A6] text-white px-4 py-2 rounded font-bold text-xs flex items-center gap-2 transition-all active:scale-95"
                    >
                        Create Invoice
                        <ArrowRight className="w-3 h-3" />
                    </button>
                </div>
            )}

            {/* Payment/Billing Modal - Styled like Dashboard Modal */}
            {showBillingModal && currentInvoice && (
                <div className="fixed inset-0 bg-[#091E42]/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl overflow-hidden border border-[#DFE1E6] animate-in zoom-in-95 duration-200">
                        <div className="px-4 py-3 border-b border-[#DFE1E6] flex justify-between items-center">
                            <div>
                                <h3 className="text-sm font-bold text-[#172B4D]">Factory Invoice Generation</h3>
                                <p className="text-[10px] text-[#5E6C84]">#{currentInvoice.id} • {new Date(currentInvoice.date).toLocaleDateString()}</p>
                            </div>
                            <button
                                onClick={() => setShowBillingModal(false)}
                                className="p-1.5 hover:bg-[#F4F5F7] rounded-full transition-colors"
                            >
                                <X className="w-4 h-4 text-[#5E6C84]" />
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2">
                            {/* Payment Info */}
                            <div className="p-5 border-r border-[#DFE1E6] bg-[#FAFBFC]">
                                <div className="flex items-center gap-2 mb-4">
                                    <CreditCard className="w-3.5 h-3.5 text-[#0052CC]" />
                                    <h4 className="text-[10px] font-bold text-[#172B4D] uppercase">Factory QR Payment</h4>
                                </div>

                                <div className="aspect-square bg-white border border-[#DFE1E6] rounded-lg flex items-center justify-center mb-4 p-4 shadow-sm">
                                    <div className="text-center">
                                        <QrCode className="w-24 h-24 text-[#172B4D] mx-auto mb-2 opacity-90" />
                                        <p className="text-[9px] font-bold text-[#172B4D] uppercase">PromptPay Scan</p>
                                    </div>
                                </div>

                                <div className="text-center p-3 bg-[#E3FCEF] border border-[#006644]/10 rounded-lg">
                                    <p className="text-[9px] text-[#006644] font-bold uppercase mb-0.5">Total Factory Billing</p>
                                    <p className="text-xl font-black text-[#006644]">฿{currentInvoice.totalAmount.toLocaleString()}</p>
                                </div>
                            </div>

                            {/* Upload Slip */}
                            <div className="p-5 flex flex-col justify-between">
                                <div className="space-y-4">
                                    <div>
                                        <div className="flex items-center gap-2 mb-3">
                                            <FileText className="w-3.5 h-3.5 text-[#0052CC]" />
                                            <h4 className="text-[10px] font-bold text-[#172B4D] uppercase">Submit Transfer Proof</h4>
                                        </div>

                                        <div className="border border-dashed border-[#DFE1E6] hover:border-[#0052CC] hover:bg-[#DEEBFF]/10 rounded-lg p-6 transition-colors cursor-pointer text-center group">
                                            <ShoppingBag className="w-6 h-6 text-[#C1C7D0] group-hover:text-[#0052CC] mx-auto mb-2" />
                                            <p className="text-[11px] font-semibold text-[#172B4D]">Attach Payment Slip</p>
                                            <p className="text-[9px] text-[#5E6C84] mt-0.5">JPG, PNG or PDF (Max 2MB)</p>
                                        </div>
                                    </div>

                                    <div className="p-2.5 bg-[#FFF0B3] rounded-lg border border-[#FFC400]/20 flex items-start gap-2">
                                        <Clock className="w-3 h-3 text-[#FF991F] mt-0.5 shrink-0" />
                                        <div className="text-[10px] text-[#172B4D] leading-relaxed">
                                            Factory production will begin after payment verification. Standard production takes 2-3 business days.
                                        </div>
                                    </div>
                                </div>

                                <div className="flex gap-2 mt-6">
                                    <button
                                        onClick={() => setShowBillingModal(false)}
                                        className="flex-1 py-2 text-[11px] font-bold text-[#172B4D] bg-[#F4F5F7] rounded hover:bg-[#EBECF0]"
                                    >
                                        View Later
                                    </button>
                                    <button
                                        onClick={() => setShowBillingModal(false)}
                                        className="flex-[2] bg-[#0052CC] text-white py-2 rounded font-bold text-[11px] hover:bg-[#0747A6]"
                                    >
                                        Confirm & Send
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
}

// Simple AlertCircle if needed (actually already exported from store or needed from lucide)
function AlertCircleIcon() {
    return <AlertCircle className="w-4 h-4" />;
}

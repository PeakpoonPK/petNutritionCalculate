import React, { useState, useEffect } from "react";
import { Layout } from "../components/Layout";
import {
    getInvoices,
    updateInvoice,
    type Invoice,
    type FactoryPaymentStatus
} from "../data/store";
import {
    Factory as FactoryIcon,
    CheckCircle2,
    Clock,
    AlertCircle,
    ExternalLink,
    Filter,
    DollarSign,
    Package,
    TrendingUp,
    Search,
    ThumbsUp,
    Hammer,
    Calendar
} from "lucide-react";

export default function Factory() {
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [filterPayment, setFilterPayment] = useState<FactoryPaymentStatus | 'all'>('all');
    const [searchTerm, setSearchTerm] = useState("");

    useEffect(() => {
        setInvoices(getInvoices());
    }, []);

    const handleUpdateStatus = (id: string, updates: Partial<Invoice>) => {
        updateInvoice(id, updates);
        setInvoices(getInvoices());
    };

    const filteredInvoices = invoices.filter(inv => {
        const matchesPayment = filterPayment === 'all' || inv.paymentStatus === filterPayment;
        const matchesSearch = inv.id.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesPayment && matchesSearch;
    });

    const stats = {
        pendingPayment: invoices.filter(i => i.paymentStatus === 'pending' || i.paymentStatus === 'paid').length,
        inProduction: invoices.filter(i => i.productionStatus === 'production').length,
        totalValue: invoices.reduce((sum, i) => sum + i.totalAmount, 0)
    };

    return (
        <Layout title="Factory Management">
            {/* Stats Row - Matching Dashboard */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
                <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">Pending Review</p>
                            <p className="text-xl font-semibold text-[#172B4D]">{stats.pendingPayment}</p>
                        </div>
                        <div className="w-8 h-8 bg-[#FFF0B3] rounded flex items-center justify-center">
                            <Clock className="w-4 h-4 text-[#FF991F]" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">In Production</p>
                            <p className="text-xl font-semibold text-[#0052CC]">{stats.inProduction}</p>
                        </div>
                        <div className="w-8 h-8 bg-[#DEEBFF] rounded flex items-center justify-center">
                            <Hammer className="w-4 h-4 text-[#0052CC]" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">Total Factory Bill</p>
                            <p className="text-xl font-semibold text-[#00875A]">฿{stats.totalValue.toLocaleString()}</p>
                        </div>
                        <div className="w-8 h-8 bg-[#E3FCEF] rounded flex items-center justify-center">
                            <TrendingUp className="w-4 h-4 text-[#006644]" />
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded border border-[#DFE1E6] p-3 hover:shadow-sm transition-shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-[10px] font-medium text-[#5E6C84] mb-0.5 uppercase">Fulfilled</p>
                            <p className="text-xl font-semibold text-[#172B4D]">
                                {invoices.filter(i => i.productionStatus === 'finished').length}
                            </p>
                        </div>
                        <div className="w-8 h-8 bg-[#F4F5F7] rounded flex items-center justify-center">
                            <CheckCircle2 className="w-4 h-4 text-[#5E6C84]" />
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
                            <h3 className="font-semibold text-[#172B4D] text-sm">Production Invoices</h3>
                            <p className="text-[10px] text-[#5E6C84] mt-0.5">Manage factory workflow, verify payments, and update production status</p>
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
                                placeholder="Search Invoice ID..."
                                className="pl-7 pr-3 py-1 text-[10px] border border-[#DFE1E6] rounded bg-[#F4F5F7] hover:bg-white focus:bg-white transition-all outline-none w-48"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <select
                            className="px-2 py-1 text-[10px] border border-[#DFE1E6] rounded bg-white hover:bg-[#F4F5F7] transition-colors outline-none"
                            value={filterPayment}
                            onChange={(e) => setFilterPayment(e.target.value as any)}
                        >
                            <option value="all">Every Payment Status</option>
                            <option value="pending">Pending</option>
                            <option value="paid">Paid (Unverified)</option>
                            <option value="verified">Verified</option>
                        </select>

                        <button
                            onClick={() => {
                                setSearchTerm("");
                                setFilterPayment("all");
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
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Invoice ID</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Amount</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Date</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Payment Status</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Production Progress</th>
                                <th className="px-4 py-2 text-left text-[10px] font-semibold text-[#5E6C84] uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredInvoices.length > 0 ? filteredInvoices.map((inv) => (
                                <tr key={inv.id} className="border-b border-[#DFE1E6] hover:bg-[#F4F5F7] transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex flex-col">
                                            <span className="text-[11px] font-bold text-[#172B4D]">#{inv.id}</span>
                                            <span className="text-[9px] text-[#5E6C84] uppercase font-medium">{inv.orderIds.length} orders included</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-[11px] font-semibold text-[#0052CC]">
                                        ฿{inv.totalAmount.toLocaleString()}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1 text-[11px] text-[#172B4D]">
                                            <Calendar className="w-3 h-3 text-[#5E6C84]" />
                                            {new Date(inv.date).toLocaleDateString()}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <span className={`inline-flex px-1.5 py-0.5 rounded text-[9px] font-bold uppercase border ${inv.paymentStatus === 'verified' ? 'bg-[#E3FCEF] text-[#006644] border-[#00875A]/20' :
                                                    inv.paymentStatus === 'paid' ? 'bg-[#FFF0B3] text-[#172B4D] border-[#FFC400]/20' :
                                                        'bg-[#F4F5F7] text-[#5E6C84] border-[#DFE1E6]'
                                                }`}>
                                                {inv.paymentStatus}
                                            </span>
                                            {inv.paymentStatus === 'paid' && (
                                                <div className="w-1.5 h-1.5 bg-[#FF5630] rounded-full animate-pulse shadow-sm" />
                                            )}
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex flex-col gap-1.5 max-w-[140px]">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[9px] font-bold text-[#5E6C84] uppercase">{inv.productionStatus}</span>
                                                <span className="text-[9px] font-bold text-[#172B4D]">
                                                    {inv.productionStatus === 'finished' ? '100%' : inv.productionStatus === 'production' ? '60%' : '20%'}
                                                </span>
                                            </div>
                                            <div className="w-full bg-[#EBECF0] h-1 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full transition-all duration-700 ${inv.productionStatus === 'finished' ? 'w-full bg-[#00875A]' :
                                                            inv.productionStatus === 'production' ? 'w-3/5 bg-[#5243AA]' :
                                                                'w-1/5 bg-[#FF991F]'
                                                        }`}
                                                />
                                            </div>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1">
                                            {inv.paymentStatus === 'paid' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(inv.id, { paymentStatus: 'verified', productionStatus: 'production', paymentVerifiedDate: new Date().toISOString() })}
                                                    className="w-7 h-7 flex items-center justify-center text-[#00875A] hover:bg-[#E3FCEF] rounded-full transition-colors border border-transparent hover:border-[#00875A]/20"
                                                    title="Verify Payment"
                                                >
                                                    <ThumbsUp className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                            {inv.paymentStatus === 'verified' && inv.productionStatus === 'production' && (
                                                <button
                                                    onClick={() => handleUpdateStatus(inv.id, { productionStatus: 'finished' })}
                                                    className="w-7 h-7 flex items-center justify-center text-[#0052CC] hover:bg-[#DEEBFF] rounded-full transition-colors border border-transparent hover:border-[#0052CC]/20"
                                                    title="Complete Production"
                                                >
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                </button>
                                            )}
                                            <button className="w-7 h-7 flex items-center justify-center text-[#5E6C84] hover:bg-[#F4F5F7] rounded-full transition-colors border border-transparent hover:border-[#DFE1E6]">
                                                <ExternalLink className="w-3.5 h-3.5" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} className="px-4 py-12 text-center">
                                        <AlertCircle className="w-5 h-5 text-[#5E6C84] mx-auto mb-2 opacity-50" />
                                        <p className="text-[11px] font-medium text-[#172B4D]">No active invoices found</p>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Table Footer */}
                <div className="px-4 py-2 border-t border-[#DFE1E6] bg-[#F4F5F7]">
                    <p className="text-[10px] text-[#5E6C84]">
                        Synchronized with Dr. Veterinarian at VetClinic Main
                    </p>
                </div>
            </div>

            {/* Integration Banner - Styled like Modern Atlassian/Digital Ocean UI */}
            <div className="mt-4 p-4 bg-[#172B4D] rounded border border-white/10 text-white flex flex-col md:flex-row md:items-center justify-between gap-4 overflow-hidden relative">
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-3.5 h-3.5 text-[#36B37E]" />
                        <h4 className="text-xs font-bold uppercase tracking-wider">Production Insights</h4>
                    </div>
                    <p className="text-[11px] text-[#A5ADBA] max-w-lg leading-relaxed">
                        Real-time synchronization active. All changes made in the production workflow are immediately visible to the ordering veterinarian for status tracking.
                    </p>
                </div>
                <div className="flex gap-2 relative z-10">
                    <button className="px-3 py-1.5 text-[10px] font-bold border border-white/20 rounded hover:bg-white/10 transition-colors">
                        Optimization Report
                    </button>
                    <button className="px-3 py-1.5 text-[10px] font-bold bg-[#0052CC] rounded hover:bg-[#0747A6] transition-colors">
                        Generate Manifest
                    </button>
                </div>
                {/* Decorative Background Icon */}
                <FactoryIcon className="absolute -right-6 -bottom-6 w-32 h-32 text-white/5 -rotate-12" />
            </div>
        </Layout>
    );
}

"use client";

import { useState, useEffect } from 'react';
import { FileText, Search, CreditCard, Filter, BarChart3, Settings, Calendar, Briefcase, Car, Download } from 'lucide-react';
import Link from 'next/link';

export default function BusinessIntelligenceDashboard() {
    const [bookings, setBookings] = useState<any[]>([]);
    const [maintenanceLogs, setMaintenanceLogs] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters
    const [searchQuery, setSearchQuery] = useState('');
    const [filterCategory, setFilterCategory] = useState('');
    const [filterStatus, setFilterStatus] = useState('');

    // Customization Settings
    const [companyName, setCompanyName] = useState('LankaRent Automotive Group');

    useEffect(() => {
        const fetchAllBusinessData = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;

            try {
                // Fetch Master Booking Database
                const bkgRes = await fetch('http://localhost:5000/api/bookings', { headers: { 'Authorization': `Bearer ${token}` } });
                const bkgData = await bkgRes.json();

                // Fetch All Maintenance Liabilities
                const maintRes = await fetch('http://localhost:5000/api/maintenance', { headers: { 'Authorization': `Bearer ${token}` } });
                const maintData = await maintRes.json();

                if (bkgData.success) {
                    setBookings(bkgData.data);
                }
                if (maintData.success) {
                    setMaintenanceLogs(maintData.data);
                }

            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchAllBusinessData();
    }, []);

    // Filter Logic
    const filteredBookings = bookings.filter((bkg) => {
        const matchSearch = String(bkg.customerId?.name).toLowerCase().includes(searchQuery.toLowerCase()) || String(bkg._id).includes(searchQuery);
        const matchCategory = filterCategory === '' || bkg.vehicleId?.category === filterCategory;
        const matchStatus = filterStatus === '' || bkg.status === filterStatus;
        return matchSearch && matchCategory && matchStatus;
    });

    // Revenue Intelligence Math Map
    const calculateGross = () => bookings.filter(b => b.status === 'Completed').reduce((sum, bkg) => sum + (bkg.finalPrice || bkg.paymentDetails?.bookingCharge || 0), 0);
    const calculateLiabilities = () => maintenanceLogs.reduce((sum, entry) => sum + (entry.cost || 0), 0);

    const grossIncome = calculateGross();
    const operationalCosts = calculateLiabilities();
    const netProfit = grossIncome - operationalCosts;

    return (
        <div className="space-y-12 animate-in fade-in duration-700 max-w-7xl mx-auto pb-16">

            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b pb-8 gap-4">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase text-primary flex items-center gap-3">
                        <BarChart3 className="text-primary animate-pulse" size={32} /> BUSINESS INTELLIGENCE
                    </h1>
                    <p className="text-muted-foreground mt-2 font-bold opacity-70">Analyze bulk revenue logic, customize official documents, and filter operational receipts.</p>
                </div>
                <div className="flex gap-2">
                    <button onClick={() => window.print()} className="px-5 py-2 text-xs font-black uppercase tracking-widest rounded-lg bg-black text-white hover:scale-105 transition-transform shadow-xl flex items-center gap-2">
                        <Download size={16} /> Export Global Ledger
                    </button>
                </div>
            </div>

            {/* Customization Injection Block */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm col-span-1 border-primary/20 space-y-6">
                    <h2 className="text-xl font-black uppercase tracking-tighter flex items-center gap-2 mb-2"><Settings className="text-primary" size={24} /> Format Setting</h2>
                    <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Print Configuration Payload</p>

                    <div className="space-y-2 pt-2 border-t">
                        <label className="text-[10px] uppercase font-black tracking-widest text-primary">Branding (Company Profile)</label>
                        <input type="text" value={companyName} onChange={e => setCompanyName(e.target.value)} className="w-full px-4 py-3 rounded-xl border bg-background font-black outline-none focus:ring-4 focus:ring-primary/20" />
                        <p className="text-[10px] font-bold text-muted-foreground italic mt-2">Updates the global header across all generated System PDFs.</p>
                    </div>

                    <div className="space-y-2 pt-4">
                        <label className="text-[10px] uppercase font-black tracking-widest text-primary">Company Seal / Logo Output</label>
                        <div className="w-full h-16 border-2 border-dashed rounded-xl bg-background flex justify-center items-center text-xs font-black uppercase tracking-widest text-muted-foreground hover:bg-muted cursor-pointer transition-colors">
                            Click to Mount Asset
                        </div>
                    </div>
                </div>

                {/* BI Engine: Global Revenue Matrix */}
                <div className="bg-gray-900 border-2 border-gray-900 rounded-3xl p-8 shadow-2xl col-span-2 text-white relative overflow-hidden flex flex-col justify-center print:bg-white print:text-black print:border-black">
                    <Briefcase size={160} className="absolute -right-10 -bottom-10 opacity-5" />
                    <h2 className="text-xl font-black uppercase tracking-tighter flex items-center gap-2 mb-6">
                        <BarChart3 className="text-primary" size={24} /> Total Yield Calculation
                    </h2>

                    <div className="grid grid-cols-3 gap-6">
                        <div className="space-y-1 z-10">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Monthly Gross Income</p>
                            <p className="text-3xl font-black tracking-tighter">Rs. {grossIncome.toLocaleString()}</p>
                            <span className="text-xs text-green-500 font-bold bg-green-500/10 px-2 py-0.5 rounded uppercase">+ Settled Runs</span>
                        </div>
                        <div className="space-y-1 border-l border-r border-gray-700 px-6 z-10 print:border-gray-200">
                            <p className="text-[10px] font-black uppercase tracking-widest text-gray-400">Asset Maintenance Drain</p>
                            <p className="text-3xl font-black tracking-tighter text-red-500">Rs. {operationalCosts.toLocaleString()}</p>
                            <span className="text-xs text-red-400 font-bold bg-red-400/10 px-2 py-0.5 rounded uppercase">- Liability Sink</span>
                        </div>
                        <div className="space-y-1 z-10 pl-6">
                            <p className="text-[10px] font-black uppercase tracking-widest text-blue-400">Total Derived Net Profit</p>
                            <p className="text-4xl font-black italic tracking-tighter text-white print:text-black">Rs. {netProfit.toLocaleString()}</p>
                            <span className="text-xs text-blue-400 font-black uppercase tracking-widest">Calculated Balance Matrix</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Advanced Analytical Search Output */}
            <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                <div className="flex items-center gap-4 border-b pb-6 mb-6 print:hidden">
                    <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                        <input type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)} placeholder="Retrieve logs via Identity Name or System Block ID..." className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background font-bold outline-none" />
                    </div>
                    <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} className="px-4 py-3 rounded-xl border bg-background text-foreground font-bold outline-none uppercase tracking-widest text-xs focus:ring-2 focus:ring-primary/50">
                        <option value="">All States</option>
                        <option value="Completed">Completed</option>
                        <option value="In-Process">In-Process</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Pending">Pending</option>
                        <option value="Canceled">Canceled</option>
                    </select>
                    <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="px-4 py-3 rounded-xl border bg-background text-foreground font-bold outline-none uppercase tracking-widest text-xs focus:ring-2 focus:ring-primary/50">
                        <option value="">All Categories</option>
                        <option value="Cars">Cars</option>
                        <option value="SUVs">SUVs</option>
                        <option value="Vans">Vans</option>
                        <option value="Lorries">Lorries</option>
                        <option value="Bikes">Bikes</option>
                        <option value="Three-wheels">Three-wheels</option>
                    </select>
                </div>

                <div className="overflow-x-auto relative">
                    <table className="w-full text-left font-bold text-sm">
                        <thead className="border-b uppercase tracking-widest text-[10px] text-muted-foreground">
                            <tr>
                                <th className="py-4">System Transaction Map</th>
                                <th>Target Fleet Asset</th>
                                <th>Customer Output</th>
                                <th>Rental Period</th>
                                <th>Active Flag</th>
                                <th className="text-right">Report Print Link</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center text-muted-foreground tracking-widest uppercase font-black animate-pulse">Running Analytical Retrieval...</td>
                                </tr>
                            ) : filteredBookings.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="py-12 text-center border-dashed border-2 rounded-xl text-primary font-black uppercase tracking-widest mt-4 table-cell">No Data Validates With Given Filters</td>
                                </tr>
                            ) : filteredBookings.map((bkg) => {
                                const isComplete = bkg.status === 'Completed';
                                const hasPickup = bkg.status === 'In-Process' || isComplete;

                                return (
                                    <tr key={bkg._id} className="border-b transition-colors hover:bg-muted/50 text-xs">
                                        <td className="py-6 font-black text-gray-500">{bkg._id.toString().substring(18).toUpperCase()}</td>
                                        <td className="uppercase italic flex items-center gap-2 mt-5 tracking-tighter text-sm"><Car size={16} /> {bkg.vehicleId?.name}</td>
                                        <td className="text-muted-foreground">{bkg.customerId?.name || 'Manual Customer'}</td>
                                        <td>{new Date(bkg.startDate).toLocaleDateString()}</td>
                                        <td>
                                            <span className={`px-3 py-1 bg-gray-100 border text-[10px] font-black uppercase tracking-widest rounded-full 
                                            ${bkg.status === 'Completed' ? 'text-green-500 border-green-200' : 'text-primary'}`}>
                                                {bkg.status}
                                            </span>
                                        </td>
                                        <td className="text-right">
                                            <div className="flex gap-2 justify-end">
                                                {bkg.status !== 'Pending' && (
                                                    <Link href={`/reports/${bkg._id}?type=confirmation`} target="_blank" className="font-black text-[10px] uppercase text-gray-500 hover:text-primary transition-colors border px-2 py-1 bg-white rounded">Conf.</Link>
                                                )}
                                                {hasPickup && (
                                                    <Link href={`/reports/${bkg._id}?type=pickup`} target="_blank" className="font-black text-[10px] uppercase text-gray-500 hover:text-primary transition-colors border px-2 py-1 bg-white rounded">Pick.</Link>
                                                )}
                                                {isComplete && (
                                                    <Link href={`/reports/${bkg._id}?type=return`} target="_blank" className="font-black text-[10px] uppercase text-blue-500 border-blue-200 bg-blue-50 hover:text-primary transition-colors border px-2 py-1 rounded">Final</Link>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

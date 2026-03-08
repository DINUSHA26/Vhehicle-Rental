"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, User, ShieldAlert, CheckCircle, Clock, MapPin, Phone, CreditCard, ChevronDown, Edit3, MessageSquare, Save, Car, Mail, FileText } from 'lucide-react';
import Link from 'next/link';

export default function CustomerProfilePage() {
    const params = useParams();
    const router = useRouter();
    const [profile, setProfile] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [historyFilter, setHistoryFilter] = useState('All');

    // Insight edits
    const [status, setStatus] = useState('Neutral');
    const [remark, setRemark] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            const token = localStorage.getItem('token');
            if (!token) {
                router.push('/login');
                return;
            }
            try {
                const res = await fetch(`http://localhost:5000/api/sellers/my-customers/${params.id}`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await res.json();
                if (data.success) {
                    setProfile(data.data);
                    setStatus(data.data.insight.status || 'Neutral');
                    setRemark(data.data.insight.remark || '');
                }
            } catch (e) {
                console.error("Failed to load customer profile", e);
            } finally {
                setLoading(false);
            }
        };
        fetchProfile();
    }, [params.id, router]);

    const handleSaveInsight = async (newStatus?: string) => {
        setIsSaving(true);
        const token = localStorage.getItem('token');
        // Use either passed parameter or local state
        const targetStatus = newStatus || status;
        if (newStatus) setStatus(newStatus);

        try {
            const res = await fetch(`http://localhost:5000/api/sellers/my-customers/${params.id}/insight`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ status: targetStatus, remark })
            });
            const data = await res.json();
            if (!data.success) {
                alert("Failed to save.");
            }
        } catch (e) {
            console.error(e);
            alert("Failed to save.");
        } finally {
            setIsSaving(false);
        }
    };

    if (loading) return <div className="p-20 text-center animate-pulse font-black uppercase tracking-widest text-muted-foreground">Loading Profile...</div>;
    if (!profile) return <div className="p-20 text-center font-black">Customer not found</div>;

    const { user, history } = profile;
    const recentBookingWithId = history.find((b: any) => b.idDocument);
    const idPhoto = recentBookingWithId?.idDocument;

    const filteredHistory = history.filter((b: any) => (historyFilter === 'All' ? true : b.status === historyFilter));

    return (
        <div className="space-y-8 animate-in fade-in duration-700 max-w-6xl mx-auto">

            {/* Top Navigation & Actions */}
            <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-6 border-b pb-8">
                <div>
                    <Link href="/seller/customers" className="text-muted-foreground hover:text-primary flex items-center gap-2 text-sm font-bold mb-4 w-fit">
                        <ArrowLeft size={16} /> Back to Customers
                    </Link>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase flex items-center gap-3">
                        <User className="text-primary" size={36} /> CUSTOMER PROFILE
                    </h1>
                </div>

                {/* Primary Action Buttons (Top Right Position) */}
                <div className="flex flex-wrap gap-4">
                    <button
                        onClick={() => handleSaveInsight('Trusted')}
                        className={`px-6 py-3 rounded-xl font-black transition-all border-2 ${status === 'Trusted' ? 'bg-green-500 border-green-500 text-white shadow-lg' : 'bg-card border-green-500/20 hover:border-green-500 text-green-500'}`}
                    >
                        Mark Trusted
                    </button>
                    <button
                        onClick={() => handleSaveInsight('Neutral')}
                        className={`px-6 py-3 rounded-xl font-black transition-all border-2 ${status === 'Neutral' ? 'bg-amber-500 border-amber-500 text-white shadow-lg' : 'bg-card border-amber-500/20 hover:border-amber-500 text-amber-500'}`}
                    >
                        Neutral Category
                    </button>
                    <button
                        onClick={() => handleSaveInsight('Blacklisted')}
                        className={`px-6 py-3 rounded-xl font-black transition-all border-2 ${status === 'Blacklisted' ? 'bg-destructive border-destructive text-white shadow-lg' : 'bg-card border-destructive/20 hover:border-destructive text-destructive'}`}
                    >
                        Blacklist User
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column (Info & Remarks) */}
                <div className="lg:col-span-1 space-y-8">

                    {/* 1. Personal Info Summary */}
                    <div className="bg-card border-2 rounded-3xl p-6 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-5 bg-primary rounded-bl-[100px] w-32 h-32 pointer-events-none" />

                        <h2 className="text-xl font-black uppercase tracking-widest border-b pb-4 mb-4 flex items-center gap-2 relative z-10">
                            <User size={20} className="text-primary" /> Personal Info
                        </h2>

                        <div className="space-y-4 relative z-10">
                            <div>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">Full Name</p>
                                <p className="font-semibold text-lg">{user.name}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">NIC / Passport Number</p>
                                <p className="font-semibold px-2 py-0.5 rounded bg-muted w-fit">{user.nic || 'Not Verified'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">Contact Number</p>
                                <p className="font-semibold flex items-center gap-2 text-primary"><Phone size={14} /> {user.phone}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">Email Address</p>
                                <p className="font-semibold flex items-center gap-2 text-primary"><Mail size={14} /> {user.email || 'No Email'}</p>
                            </div>
                            <div>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-0.5">Current Address</p>
                                <p className="font-semibold flex items-start gap-2"><MapPin size={14} className="mt-1 shrink-0 text-primary" /> {user.address || 'No Address Provided'}</p>
                            </div>
                            {idPhoto && (
                                <div className="pt-2">
                                    <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2 flex items-center gap-1"><FileText size={14} /> Recent ID / Passport Scan</p>
                                    <img src={idPhoto} alt="Customer ID" className="w-full max-h-48 object-cover rounded-xl border shadow-sm relative z-10 group-hover:opacity-90 transition-opacity" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 4. Private Remarks Section */}
                    <div className="bg-primary/5 border-2 border-primary/20 rounded-3xl p-6 shadow-sm">
                        <h2 className="text-xl font-black uppercase tracking-widest border-b border-primary/20 pb-4 mb-4 flex items-center gap-2 text-primary">
                            <MessageSquare size={20} /> Private Remarks
                        </h2>
                        <div className="space-y-4">
                            <p className="text-xs font-bold leading-relaxed text-muted-foreground uppercase tracking-widest">Internal warnings or performance notes. Only visible to you.</p>
                            <textarea
                                value={remark}
                                onChange={(e) => setRemark(e.target.value)}
                                className="w-full p-4 rounded-xl border bg-background focus:ring-4 focus:ring-primary/20 outline-none text-sm font-medium min-h-[150px] resize-none"
                                placeholder="E.g., Returned the vehicle late last time, check carefully."
                            />
                            <button
                                onClick={() => handleSaveInsight()}
                                disabled={isSaving}
                                className="w-full py-3 bg-primary text-primary-foreground font-black uppercase tracking-widest flex items-center justify-center gap-2 rounded-xl hover:bg-primary/90 transition-all disabled:opacity-50"
                            >
                                <Save size={18} /> {isSaving ? 'Saving...' : 'Save Remarks'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Right Column (History) */}
                <div className="lg:col-span-2">
                    {/* 2. Booking History Table */}
                    <div className="bg-card border-2 rounded-3xl p-6 shadow-sm h-full flex flex-col">
                        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-4 mb-6">
                            <h2 className="text-xl font-black uppercase tracking-widest flex items-center gap-2">
                                <Clock size={20} className="text-primary" /> Booking History
                            </h2>
                            <div className="flex gap-1 bg-muted p-1 rounded-lg w-full sm:w-auto overflow-x-auto">
                                {['All', 'Pending', 'Confirmed', 'In-Process', 'Completed', 'Canceled'].map(f => (
                                    <button
                                        key={f}
                                        onClick={() => setHistoryFilter(f)}
                                        className={`px-3 py-1.5 text-[10px] font-black uppercase tracking-widest rounded-md transition-all whitespace-nowrap ${historyFilter === f ? 'bg-card shadow-sm text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                                    >
                                        {f}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredHistory.length === 0 ? (
                            <div className="flex-1 flex items-center justify-center text-center p-8 text-muted-foreground font-bold uppercase tracking-widest border-2 border-dashed rounded-2xl">
                                No Previous Bookings found in Database
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {filteredHistory.map((booking: any) => (
                                    <div key={booking._id} className="border-2 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-center gap-4 hover:border-primary/50 transition-colors group">
                                        <div className="flex items-center gap-4 w-full md:w-auto">
                                            <div className="w-20 h-20 bg-muted rounded-xl flex items-center justify-center overflow-hidden shrink-0 border border-border group-hover:border-primary/30 transition-all">
                                                {booking.vehicleId?.images?.[0] ? (
                                                    <img src={booking.vehicleId.images[0]} alt="Car" className="w-full h-full object-cover" />
                                                ) : <Car size={32} className="text-muted-foreground/30" />}
                                            </div>
                                            <div>
                                                <h3 className="font-black italic tracking-tighter uppercase text-xl">{booking.vehicleId?.make} {booking.vehicleId?.model}</h3>
                                                <p className="text-sm font-bold text-muted-foreground mt-1 flex items-center gap-1"><CalendarIcon /> {new Date(booking.startDate).toLocaleDateString()} &rarr; {new Date(booking.endDate).toLocaleDateString()}</p>
                                                <Badge status={booking.status} />
                                            </div>
                                        </div>

                                        <div className="w-full md:w-auto text-right md:border-l pl-0 md:pl-6 py-2">
                                            <p className="text-[10px] font-black uppercase text-muted-foreground tracking-widest mb-1 shadow-sm">Total Financials</p>
                                            <p className="text-3xl font-black flex items-center md:justify-end gap-2"><CreditCard size={20} className="text-primary opacity-80" /> Rs. {booking.finalPrice}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

function CalendarIcon() {
    return <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-calendar"><path d="M8 2v4" /><path d="M16 2v4" /><rect width="18" height="18" x="3" y="4" rx="2" /><path d="M3 10h18" /></svg>;
}

function Badge({ status }: { status: string }) {
    const styles: Record<string, string> = {
        'Pending': 'bg-gray-500/10 text-gray-400 border-gray-500/20',
        'Confirmed': 'bg-green-500/10 text-green-500 border-green-500/20',
        'In-Process': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
        'Completed': 'bg-purple-500/10 text-purple-500 border-purple-500/20',
        'Canceled': 'bg-red-500/10 text-red-500 border-red-500/20'
    };
    const s = styles[status] || 'bg-muted text-muted-foreground';
    return (
        <span className={`inline-block mt-2 px-3 py-1 rounded-md text-[10px] font-black uppercase tracking-widest border ${s}`}>
            {status}
        </span>
    );
}

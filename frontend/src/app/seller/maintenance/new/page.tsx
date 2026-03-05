"use client";

import { useEffect, useState, Suspense } from 'react';
import {
    Wrench, ArrowLeft, CheckCircle2, Car, Calendar, Gauge, FileText, Send, Clock
} from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';

function AddMaintenanceForm() {
    const router = useRouter();
    const searchParams = useSearchParams();

    // Auto-fill from URL queries passed from the Alerts screen
    const initialVehicleId = searchParams.get('vehicleId') || '';
    const initialType = searchParams.get('type') || 'Service';

    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        vehicleId: initialVehicleId,
        type: initialType,
        cost: '',
        newExpiryDate: '',
        newNextServiceMileage: '',
        startDate: '',
        endDate: '',
        notes: ''
    });

    useEffect(() => {
        const fetchVehicles = async () => {
            const token = localStorage.getItem('token');
            if (!token) return;
            const res = await fetch('http://localhost:5000/api/vehicles?limit=100', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success) {
                // Ideally this endpoint should only return the seller's vehicles, but we mapped it natively.
                setVehicles(data.data);

                // If a vehicle isn't pre-filled by URL, select the first one by default.
                if (data.data.length > 0 && !initialVehicleId) {
                    setFormData(prev => ({ ...prev, vehicleId: data.data[0]._id }));
                }
            }
        };
        fetchVehicles();
    }, [initialVehicleId]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        const token = localStorage.getItem('token');

        if (!token) {
            alert('Authentication Error');
            setLoading(false);
            return;
        }

        try {
            const bodyData = {
                type: formData.type,
                cost: Number(formData.cost),
                notes: formData.notes
            } as any;

            if (formData.type === 'Insurance' || formData.type === 'License') {
                bodyData.newExpiryDate = formData.newExpiryDate;
            } else if (formData.type === 'Service' || formData.type === 'Repair') {
                if (formData.type === 'Service') {
                    bodyData.newNextServiceMileage = formData.newNextServiceMileage;
                }
                bodyData.startDate = formData.startDate;
                bodyData.endDate = formData.endDate;
            }

            const res = await fetch(`http://localhost:5000/api/vehicles/${formData.vehicleId}/maintenance`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(bodyData)
            });

            const data = await res.json();
            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/seller/maintenance');
                }, 2000);
            } else {
                alert(data.error || 'Failed to sync ledger');
            }
        } catch (e) {
            console.error(e);
            alert('Registration Failed');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-4 animate-in zoom-in-95 duration-500">
                <div className="w-24 h-24 bg-green-500/10 rounded-full flex items-center justify-center text-green-500 mb-4">
                    <CheckCircle2 size={48} />
                </div>
                <h1 className="text-4xl font-black italic tracking-tighter uppercase">Ledger Synchronized!</h1>
                <p className="text-muted-foreground font-bold max-w-sm">The maintenance log was saved successfully. All underlying vehicle expiry and service triggers have been reset.</p>
                <p className="text-sm text-primary animate-pulse font-black uppercase tracking-widest mt-4">Redirecting...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700 pb-16">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter text-primary uppercase">Log Maintenance</h1>
                    <p className="text-muted-foreground mt-1 font-medium">Record expenses, automate service logs, and reset compliance alerts.</p>
                </div>
                <Link href="/seller/maintenance" className="flex items-center gap-2 px-6 py-2 text-sm font-black uppercase tracking-widest rounded-xl hover:bg-muted border transition-all">
                    <ArrowLeft size={16} /> Back to Ledger
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6"><Car className="text-primary" /> Vehicle Target</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Select Active Vehicle</label>
                            <select required value={formData.vehicleId} onChange={(e) => setFormData({ ...formData, vehicleId: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition appearance-none font-bold">
                                <option value="" disabled>Choose a vehicle from your fleet...</option>
                                {vehicles.map(v => (
                                    <option key={v._id} value={v._id}>{v.plateNumber} — {v.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6"><Wrench className="text-primary" /> Maintenance Parameters</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Record Type</label>
                            <select required value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition appearance-none font-black text-primary">
                                {['Service', 'Insurance', 'License', 'Repair'].map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Total Cost (Rs.)</label>
                            <input type="number" required placeholder="0.00" value={formData.cost} onChange={(e) => setFormData({ ...formData, cost: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition font-black text-destructive text-lg" />
                        </div>

                        {/* Automatic Alert Resets depend on type */}
                        {(formData.type === 'Insurance' || formData.type === 'License') && (
                            <div className="space-y-2 md:col-span-2 animate-in slide-in-from-top-4 duration-300">
                                <label className="text-xs font-bold uppercase tracking-widest ml-1 text-primary">Extend Valid Expiry Date</label>
                                <div className="relative">
                                    <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={18} />
                                    <input type="date" required value={formData.newExpiryDate} onChange={(e) => setFormData({ ...formData, newExpiryDate: e.target.value })} className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-primary/30 bg-primary/5 focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition font-bold" />
                                </div>
                                <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2 ml-1">This will automatically reset any active warnings for this vehicle.</p>
                            </div>
                        )}

                        {(formData.type === 'Service' || formData.type === 'Repair') && (
                            <div className="space-y-4 md:col-span-2 animate-in slide-in-from-top-4 duration-300">
                                {formData.type === 'Service' && (
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold uppercase tracking-widest ml-1 text-primary">New Expected Service Target (Mileage)</label>
                                        <div className="relative">
                                            <Gauge className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={18} />
                                            <input type="number" required placeholder="e.g. 62000" value={formData.newNextServiceMileage} onChange={(e) => setFormData({ ...formData, newNextServiceMileage: e.target.value })} className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-primary/30 bg-primary/5 focus:ring-4 focus:ring-primary/20 focus:border-primary outline-none transition font-black" />
                                        </div>
                                        <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2 ml-1">This replaces the old target and clears the alert pipeline.</p>
                                    </div>
                                )}

                                <div className="space-y-2 border-t pt-4">
                                    <label className="text-xs font-bold uppercase tracking-widest ml-1 text-primary">Schedule Downtime Blocking</label>
                                    <div className="flex gap-4">
                                        <input type="date" required value={formData.startDate} onChange={(e) => setFormData({ ...formData, startDate: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background font-bold text-sm" />
                                        <input type="date" required value={formData.endDate} onChange={(e) => setFormData({ ...formData, endDate: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background font-bold text-sm" />
                                    </div>
                                    <p className="text-xs text-muted-foreground uppercase tracking-widest mt-2 ml-1">The asset will be grayed-out on the calendar instantly, blocking public bookings.</p>
                                </div>
                            </div>
                        )}

                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Description / Mechanic Notes</label>
                            <textarea rows={3} placeholder="Engine oil replacement, oil filter, air filter, wheel alignment..." value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition resize-none"></textarea>
                        </div>
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <button type="submit" disabled={loading} className={`bg-primary text-primary-foreground px-12 py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/30 transition-all flex items-center gap-3 ${loading ? 'opacity-50 scale-95' : 'hover:scale-105 active:scale-95'}`}>
                        <Send size={18} /> {loading ? 'Committing...' : 'Commit Maintenance Update'}
                    </button>
                </div>
            </form>
        </div>
    );
}

export default function AddMaintenanceRecord() {
    return (
        <Suspense fallback={<div className="flex h-[50vh] items-center justify-center"><Clock size={48} className="animate-spin text-primary" /></div>}>
            <AddMaintenanceForm />
        </Suspense>
    );
}

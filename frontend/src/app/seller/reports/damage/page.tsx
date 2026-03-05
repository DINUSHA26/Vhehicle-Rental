"use client";

import { AlertTriangle, Upload, Search, Camera, FileText, Send, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

export default function DamageReportingUI() {
    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700 pb-16">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter text-destructive flex items-center gap-3">
                        <ShieldAlert size={36} /> INCIDENT & DAMAGE
                    </h1>
                    <p className="text-muted-foreground mt-1 font-medium">Document accidents, upload evidence, and apply fines to the ledger.</p>
                </div>
                <Link href="/seller/reports" className="px-6 py-2 text-sm font-black uppercase tracking-widest rounded-xl hover:bg-muted border transition-all">
                    Back to Reports
                </Link>
            </div>

            <form className="space-y-8">
                {/* Booking Connection Block */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6 text-primary"><Search className="text-primary" /> Fetch Booking</h2>

                    <div className="flex gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input type="text" placeholder="Enter Booking ID (e.g., #BKG-84920)" className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                        </div>
                        <button type="button" className="bg-primary text-primary-foreground font-black px-6 py-3 rounded-xl uppercase text-xs tracking-widest hover:scale-105 transition-transform flex items-center gap-2">
                            Fetch Data
                        </button>
                    </div>

                    {/* Mocked Active Booking Panel after fetch */}
                    <div className="mt-6 bg-muted/30 border rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-4 border-l-4 border-l-primary hidden md:flex">
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Vehicle</p>
                            <p className="text-lg font-bold">Toyota Axio - CAQ 1122</p>
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Customer</p>
                            <p className="text-lg font-bold">John Doe</p>
                        </div>
                        <div>
                            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">Rental</p>
                            <p className="text-lg font-bold">10 Mar - 14 Mar</p>
                        </div>
                    </div>
                </div>

                {/* Evidence Block */}
                <div className="bg-card border-2 border-destructive/20 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6 text-destructive"><Camera className="text-destructive" /> Photographic Evidence</h2>

                    <div className="border-2 border-dashed border-destructive/30 rounded-2xl p-12 flex flex-col items-center justify-center text-center bg-destructive/5 hover:bg-destructive/10 transition-colors cursor-pointer group">
                        <Upload size={48} className="text-destructive/50 mb-4 group-hover:scale-110 transition-transform" />
                        <p className="font-bold text-destructive/80 mb-1">Click to upload photos</p>
                        <p className="text-xs font-medium text-destructive/60">Supports PNG, JPG, JPEG (Max 5MB per file)</p>
                    </div>
                </div>

                {/* Incident Description & Fine Matrix */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6 text-primary"><FileText className="text-primary" /> Report & Fine Assessment</h2>

                    <div className="grid grid-cols-1 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Incident Description</label>
                            <textarea
                                rows={4}
                                placeholder="Detail the technical damage or accident breakdown here..."
                                className="w-full p-4 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition resize-none"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center justify-between">
                                <span>Estimated Fine / Repair Cost (Rs.)</span>
                                <span className="text-destructive font-bold flex items-center gap-1"><AlertTriangle size={12} /> Will reflect on customer dashboard</span>
                            </label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-black">Rs.</span>
                                <input type="number" placeholder="25000" className="w-full pl-12 pr-4 py-3 text-2xl font-black text-destructive rounded-xl border bg-background focus:ring-4 focus:ring-destructive/10 focus:border-destructive outline-none transition" />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <button type="button" className="bg-destructive text-destructive-foreground px-12 py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-destructive/30 hover:scale-105 transition-all flex items-center gap-3 group">
                        File Incident Report <Send size={20} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>

            </form>

        </div>
    );
}

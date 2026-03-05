"use client";

import { ShieldCheck, Info, FileText, CheckCircle2, Lock } from 'lucide-react';
import React from 'react';

export default function AssetsTrackerPage() {
    const heldAssets = [
        { id: '#BKG-77112', type: 'Physical Item', name: 'Original National ID (NIC)', shop: 'Royal Motors', returnDate: 'Mar 1, 2026', status: 'Secured by Vendor' },
        { id: '#BKG-84920', type: 'Financial', name: 'Rs. 20,000 Key Money', shop: 'Mendis Auto Mart', returnDate: 'Mar 14, 2026', status: 'Pending Pickup' }
    ];

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

            <div className="border-b pb-6 flex items-start justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black flex items-center gap-3"><ShieldCheck className="text-primary" /> Security Assets Tracker</h1>
                    <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
                        In Sri Lanka, vendors often hold an original ID or "Key Money" as a security deposit during the exact duration of your rental. Here, you can strictly monitor which vendor currently holds your assets and when they are due for return.
                    </p>
                </div>
            </div>

            {heldAssets.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {heldAssets.map((asset, i) => (
                        <div key={i} className="bg-card border-2 rounded-2xl p-6 shadow-sm hover:-translate-y-1 transition-transform relative group">

                            {/* Security badge top right */}
                            <div className={`absolute top-4 right-4 text-xs font-bold px-3 py-1 bg-opacity-10 backdrop-blur rounded flex items-center gap-1
                      ${asset.status === 'Secured by Vendor' ? 'bg-green-500 text-green-500 border border-green-500/30' : 'bg-primary/20 text-primary border border-primary/20'}
                   `}>
                                {asset.status === 'Secured by Vendor' ? <CheckCircle2 size={12} /> : <Lock size={12} />}
                                {asset.status}
                            </div>

                            <p className="text-xs text-muted-foreground font-black uppercase tracking-widest bg-muted inline-block px-2 py-1 rounded mb-4">
                                {asset.type}
                            </p>

                            <h3 className="text-2xl font-black mb-1">{asset.name}</h3>
                            <div className="mt-6 flex flex-col gap-2 border-t pt-4 text-sm font-semibold">
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Held By:</span>
                                    <span className="text-foreground text-right">{asset.shop}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-muted-foreground">Scheduled Return:</span>
                                    <span className="text-primary text-right">{asset.returnDate}</span>
                                </div>
                            </div>

                            <button className="w-full mt-6 py-2 border rounded-lg text-sm font-medium hover:bg-muted transition flex items-center justify-center gap-2">
                                <FileText size={16} /> View Linked Booking
                            </button>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="bg-green-500/10 border-2 border-green-500/30 rounded-3xl p-12 flex flex-col items-center justify-center text-center shadow-lg">
                    <div className="bg-green-500/20 text-green-500 p-4 rounded-full mb-4">
                        <ShieldCheck size={48} />
                    </div>
                    <h2 className="text-2xl font-bold text-green-700 dark:text-green-500 mb-2">You're All Clear!</h2>
                    <p className="text-muted-foreground max-w-md">None of our vendor partners are currently holding any of your physical IDs or security cash deposits right now.</p>
                </div>
            )}

            {/* Educational Footer Panel for Customers */}
            <div className="bg-primary/5 border border-primary/10 rounded-2xl p-6 flex items-start gap-4 shadow-sm">
                <Info size={24} className="text-primary flex-shrink-0 mt-1" />
                <p className="text-sm font-medium text-muted-foreground leading-relaxed">
                    <strong>How does Key Money work?</strong> Upon the start date of your rental trip, the assigned vendor will physically inspect your vehicle and collect key money. This is returned to you upon checking the odometer and completing the final damage inspection when handing the vehicle back. Download your <em>Final Invoice</em> upon trip completion as proof of execution.
                </p>
            </div>
        </div>
    );
}

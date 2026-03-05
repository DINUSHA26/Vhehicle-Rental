"use client";

import { Wallet, FileCheck, Search, PlusCircle, StickyNote } from 'lucide-react';
import { useState } from 'react';

export default function ExpensesPage() {
    const [notes, setNotes] = useState([
        { id: 1, car: 'Toyota Axio 2018', text: 'Good suspension, the owner was very nice. Return process was smooth.' },
        { id: 2, car: 'Honda Vezel', text: 'Mileage limit was strict. Watch out for extra km penalties if going to Nuwara Eliya.' }
    ]);

    return (
        <div className="space-y-8 animate-in fade-in duration-700">

            <div className="border-b pb-6">
                <h1 className="text-3xl font-black flex items-center gap-3"><Wallet className="text-primary" /> Financial Overview</h1>
                <p className="text-muted-foreground mt-1">Track exactly how much you've spent and save private vehicle notes for future reference.</p>
            </div>

            {/* Spend Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border-2 border-primary/20 rounded-3xl p-8 shadow-xl relative overflow-hidden">

                    <div className="absolute top-0 right-0 w-48 h-48 bg-primary/10 blur-[80px] rounded-full" />

                    <div className="z-10 relative">
                        <p className="text-lg font-bold text-muted-foreground mb-2">Total Lifetime Spend</p>
                        <div className="flex items-baseline gap-2">
                            <h2 className="text-5xl font-black text-foreground">Rs. 87,000</h2>
                            <span className="text-sm font-bold text-green-500 bg-green-500/10 px-2 py-0.5 rounded-full">+12% this year</span>
                        </div>

                        <div className="mt-8 flex justify-between items-center text-sm font-semibold border-t border-primary/10 pt-4">
                            <span className="text-muted-foreground">Most Rented Category</span>
                            <span className="text-primary font-black uppercase tracking-widest text-base">Cars (80%)</span>
                        </div>
                    </div>
                </div>

                <div className="bg-card border rounded-3xl p-8 shadow-sm flex flex-col justify-center gap-4">
                    <h3 className="font-bold flex items-center gap-2 text-muted-foreground mb-4"><FileCheck className="text-primary" /> Download Center</h3>
                    <button className="flex items-center justify-between w-full p-4 rounded-xl border hover:border-primary hover:bg-primary/5 transition-colors font-bold text-sm">
                        Download Annual Summary (PDF) <span className="text-primary bg-primary/10 px-2 py-1 rounded">2026</span>
                    </button>
                    <button className="flex items-center justify-between w-full p-4 rounded-xl border hover:border-primary hover:bg-primary/5 transition-colors font-bold text-sm">
                        Download All Past Invoices (ZIP) <FileCheck size={16} />
                    </button>
                </div>
            </div>

            {/* Private Notes Module for Customers */}
            <div className="mt-12">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-black flex items-center gap-3"><StickyNote className="text-primary" /> My Private Notes</h2>
                    <button className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-bold rounded-lg shadow hover:bg-primary/90 transition-transform hover:-translate-y-1 text-sm">
                        <PlusCircle size={16} /> Add Note
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {notes.map(note => (
                        <div key={note.id} className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative group">
                            <div className="absolute top-4 right-4 text-xs font-bold text-amber-600 bg-amber-500/20 px-2 py-1 rounded">Private</div>
                            <h3 className="font-bold text-lg mb-2 text-amber-900 dark:text-amber-500 mt-2">{note.car}</h3>
                            <p className="text-amber-800/80 dark:text-amber-500/70 text-sm leading-relaxed font-medium">
                                "{note.text}"
                            </p>
                        </div>
                    ))}

                    {/* Empty state adder */}
                    <div className="bg-card border border-dashed-2 rounded-2xl p-6 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/50 cursor-pointer transition-colors min-h-[160px]">
                        <PlusCircle size={32} className="mb-2 opacity-50" />
                        <span className="font-bold text-sm">Jot down something new</span>
                    </div>
                </div>
            </div>

        </div>
    );
}

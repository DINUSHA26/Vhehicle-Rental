"use client";

import {
    Play,
    RefreshCcw,
    TerminalSquare,
    CheckCircle2,
    XOctagon,
    Wrench,
    Gauge
} from 'lucide-react';
import { useState, useEffect } from 'react';

export default function QualityAssurance() {
    const [running, setRunning] = useState(false);
    const [logs, setLogs] = useState<string[]>([
        "System ready.",
        "Awaiting manual execution of end-to-end testing suite."
    ]);

    const runTests = () => {
        setRunning(true);
        setLogs(["[INFO] Initializing Cypress E2E Driver..."]);

        // Fake streaming logs
        const mockLogs = [
            "[OK] Connecting to staging database (MongoDB Atlas)...",
            "[OK] Seeded 500 mock users and 1,200 vehicles.",
            "[WARN] High latency detected on image upload CDN.",
            "[Testing] -> /api/auth/login with SellerOwner credentials...",
            "[PASS] Authentication successful. JWT generated.",
            "[Testing] -> /api/vehicles/search?category=SUVs...",
            "[PASS] Vehicle filtering returned correct shards in 120ms.",
            "[Testing] -> Checking Bookings Calendar concurrency...",
            "[PASS] No double-booking race conditions detected.",
            "[ERROR] Test failed in /app/seller/customization (Timeout 5000ms)",
            "--------------------------------------------------",
            "E2E SUITE COMPLETED. 44 PASSED. 1 FAILED. 1 WARNING."
        ];

        let i = 0;
        const interval = setInterval(() => {
            if (i < mockLogs.length) {
                setLogs(prev => [...prev, mockLogs[i]]);
                i++;
            } else {
                clearInterval(interval);
                setRunning(false);
            }
        }, 800);
    };

    return (
        <div className="space-y-10 animate-in pt-4 fade-in slide-in-from-bottom-6 duration-1000 text-white min-h-full">

            {/* Header */}
            <div className="border-b border-white/10 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-[0.1em] font-mono text-zinc-100 mb-2 flex items-center gap-4">
                        <Gauge className="text-orange-500" size={32} /> Quality Assurance
                    </h1>
                    <p className="text-zinc-400 font-medium tracking-wide">
                        Run automated End-to-End (E2E) testing workloads before deploying platform updates.
                    </p>
                </div>

                <button
                    onClick={runTests}
                    disabled={running}
                    className={`flex items-center gap-3 px-8 py-4 font-black text-xs uppercase tracking-[0.2em] rounded transition-all shadow-[0_0_20px_rgba(234,88,12,0.3)]
             ${running ? 'bg-orange-600/50 text-white/50 cursor-not-allowed' : 'bg-orange-600 text-white hover:bg-orange-500 hover:scale-105 active:scale-95'}
           `}
                >
                    {running ? <RefreshCcw size={16} className="animate-spin" /> : <Play size={16} className="fill-current" />}
                    {running ? 'Executing Suite...' : 'Run E2E Tests'}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Live Execution Terminal */}
                <div className="lg:col-span-2 bg-black border border-white/10 rounded-3xl p-6 relative overflow-hidden flex flex-col shadow-2xl">
                    <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-4 relative z-10">
                        <h3 className="font-mono text-zinc-500 text-xs tracking-widest flex items-center gap-2">
                            <TerminalSquare size={16} /> CYPRESS_E2E_CONSOLE
                        </h3>
                        <div className="flex gap-2">
                            <div className="w-3 h-3 rounded-full bg-red-500/80"></div>
                            <div className="w-3 h-3 rounded-full bg-yellow-500/80"></div>
                            <div className="w-3 h-3 rounded-full bg-green-500/80"></div>
                        </div>
                    </div>

                    <div className="flex-1 font-mono text-sm leading-8 h-[500px] overflow-y-auto space-y-1 relative z-10">
                        {logs.map((log, i) => (
                            <p key={i} className={`
                     ${log.includes('[ERROR]') || log.includes('FAILED') ? 'text-red-400' : ''}
                     ${log.includes('[PASS]') || log.includes('[OK]') ? 'text-emerald-400' : ''}
                     ${log.includes('[WARN]') ? 'text-yellow-400' : ''}
                     ${!log.includes('[') ? 'text-zinc-500 font-bold' : ''}
                  `}>
                                <span className="text-zinc-600 opacity-50 mr-4">{(i + 1).toString().padStart(3, '0')}</span>
                                {log}
                            </p>
                        ))}
                        {running && (
                            <p className="text-zinc-500 animate-pulse font-black tracking-widest mt-4">_</p>
                        )}
                    </div>
                </div>

                {/* Module Health Check */}
                <div className="bg-[#121214] border border-white/5 rounded-3xl p-8 relative overflow-hidden h-fit">
                    <h3 className="text-sm font-black tracking-[0.2em] text-zinc-400 flex items-center gap-3 uppercase mb-8 border-b border-white/5 pb-4">
                        <Wrench className="text-orange-500" size={18} /> Active Checkpoints
                    </h3>

                    <div className="space-y-6">
                        {[
                            { module: 'Authentication Core', pass: true },
                            { module: 'Payment Gateway Link', pass: true },
                            { module: 'Vehicle Search Indexing', pass: true },
                            { module: 'CDN Image Retrieval', pass: false },
                        ].map((mod, i) => (
                            <div key={i} className="flex flex-col gap-2 p-4 bg-black/40 border border-white/5 rounded-2xl">
                                <p className="text-xs font-bold text-zinc-300 uppercase tracking-widest">{mod.module}</p>
                                <div className="flex justify-between items-center mt-2">
                                    <span className="text-[10px] font-mono text-zinc-600 tracking-widest">CI/CD STATUS</span>
                                    {mod.pass ? (
                                        <span className="flex items-center gap-1.5 text-xs font-black uppercase text-emerald-500 border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 rounded">
                                            <CheckCircle2 size={12} /> PASS
                                        </span>
                                    ) : (
                                        <span className="flex items-center gap-1.5 text-xs font-black uppercase text-red-500 border border-red-500/20 bg-red-500/10 px-3 py-1 rounded">
                                            <XOctagon size={12} /> FAIL
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>

        </div>
    );
}

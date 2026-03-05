"use client";

import {
    Rocket,
    RefreshCcw,
    CloudRain,
    Server,
    Database,
    ArrowRight,
    ShieldCheck
} from 'lucide-react';

export default function LaunchDeploy() {
    return (
        <div className="space-y-10 animate-in pt-4 fade-in slide-in-from-bottom-6 duration-1000 text-white min-h-full">

            {/* Header */}
            <div className="border-b border-white/10 pb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
                <div>
                    <h1 className="text-4xl lg:text-5xl font-black uppercase tracking-[0.1em] font-mono text-zinc-100 mb-2 flex items-center gap-4">
                        <Rocket className="text-orange-500" size={32} /> SYSTEM LAUNCH & DEPLOY
                    </h1>
                    <p className="text-zinc-400 font-medium tracking-wide">
                        Manage global rollouts, push software updates, and flush CDNs.
                    </p>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

                {/* Push Update Block */}
                <div className="bg-[#121214] border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
                    <div className="absolute top-0 right-0 w-48 h-48 bg-orange-600/10 blur-[80px] rounded-full group-hover:scale-150 transition-transform duration-1000 pointer-events-none" />

                    <h3 className="text-xl font-black uppercase tracking-widest flex items-center gap-3 mb-6 text-orange-500 font-mono">
                        <Server size={24} /> Next.js Core Release
                    </h3>
                    <p className="text-zinc-400 text-sm font-medium mb-8 leading-relaxed max-w-md">
                        Push the latest UI/UX feature updates and routing changes to the Vercel production edge network.
                    </p>

                    <div className="flex bg-black/50 border border-white/10 rounded-xl p-4 gap-4 mb-8">
                        <div className="w-16 h-16 rounded-lg bg-white/5 border border-white/10 flex flex-col items-center justify-center font-mono">
                            <span className="text-[10px] text-zinc-500 uppercase">Version</span>
                            <span className="font-black text-lg">v1.4</span>
                        </div>
                        <div className="flex flex-col justify-center">
                            <p className="text-xs font-black uppercase tracking-widest text-zinc-300">Target Env: Production</p>
                            <p className="text-[10px] font-mono text-zinc-500 mt-1">LankaRent-Front UI Layer</p>
                        </div>
                    </div>

                    <button className="w-full py-5 bg-orange-600 hover:bg-orange-500 hover:scale-[1.02] active:scale-95 transition-all text-white font-black uppercase tracking-[0.2em] text-sm rounded-2xl shadow-[0_0_20px_rgba(234,88,12,0.3)] flex items-center justify-center gap-3">
                        Build & Deploy Network <ArrowRight size={18} />
                    </button>
                </div>

                {/* Flush CDN Block */}
                <div className="bg-[#121214] border border-white/5 rounded-3xl p-8 relative overflow-hidden group">
                    <h3 className="text-xl font-black uppercase tracking-widest flex items-center gap-3 mb-6 text-blue-500 font-mono">
                        <CloudRain size={24} /> Flush Cloudinary CDN
                    </h3>
                    <p className="text-zinc-400 text-sm font-medium mb-8 leading-relaxed max-w-md">
                        Clear cached marketplace vehicle images across all global edges. Use this if seller logo updates are stuck.
                    </p>

                    <button className="w-full py-5 border-2 border-blue-500/20 bg-blue-500/10 hover:bg-blue-500/20 transition-all text-blue-400 font-black uppercase tracking-[0.2em] text-sm rounded-2xl flex items-center justify-center gap-3 mt-[112px]">
                        Purge Image Cache <RefreshCcw size={18} />
                    </button>
                </div>

                {/* Database Migration Sync */}
                <div className="lg:col-span-2 bg-emerald-500/10 border-2 border-emerald-500/20 rounded-3xl p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex gap-6 items-center">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/20 text-emerald-500 flex items-center justify-center shrink-0">
                            <Database size={24} />
                        </div>
                        <div>
                            <h3 className="text-lg font-black uppercase tracking-[0.1em] text-emerald-400 font-mono mb-1">
                                MongoDB Atlas / Redis Sync OK
                            </h3>
                            <p className="text-xs text-zinc-400 font-medium">
                                Last schema migration ran smoothly. No outstanding migrations required currently.
                            </p>
                        </div>
                    </div>
                    <button className="px-8 py-4 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 font-black uppercase tracking-[0.2em] text-xs rounded-xl transition-all flex items-center gap-2 whitespace-nowrap">
                        Force Sync <ShieldCheck size={16} />
                    </button>
                </div>

            </div>

        </div>
    );
}

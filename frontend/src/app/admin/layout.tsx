"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
    Building2,
    ActivitySquare,
    CheckSquare,
    Rocket,
    ShieldCheck,
    Settings,
    LogOut,
    ChevronRight,
    Database,
    CloudLightning
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();

    const menuItems = [
        { name: 'Analytics Board', href: '/admin/dashboard', icon: ActivitySquare },
        { name: 'Seller Approvals', href: '/admin/sellers', icon: Building2 },
        { name: 'E2E Testing & Logs', href: '/admin/quality', icon: CheckSquare },
        { name: 'Deployment Status', href: '/admin/deploy', icon: Rocket },
        { name: 'Platform Database', href: '#', icon: Database },
        { name: 'Global Settings', href: '#', icon: Settings },
    ];

    return (
        <div className="flex min-h-screen bg-[#09090b] text-white">
            {/* Super Admin Deep Sidebar */}
            <aside className="w-80 border-r border-white/10 flex flex-col sticky top-0 h-screen overflow-y-auto z-40 bg-black">
                <div className="p-8 border-b border-white/10">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-orange-600 flex items-center justify-center shadow-[0_0_20px_rgba(234,88,12,0.5)] group-hover:scale-105 transition-transform">
                            <ShieldCheck size={20} className="text-white absolute" />
                        </div>
                        <div>
                            <span className="text-2xl font-black text-white tracking-widest uppercase">SKYBRIDGE</span>
                            <p className="text-[10px] text-orange-400 font-bold tracking-[0.2em] uppercase">Super Root Access</p>
                        </div>
                    </Link>
                </div>

                <nav className="flex-1 p-6 space-y-2">
                    {menuItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = pathname === item.href;
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center justify-between group px-5 py-4 rounded-xl transition-all duration-300 ${isActive
                                        ? 'bg-orange-600/10 text-orange-500 font-black border border-orange-500/20'
                                        : 'text-zinc-400 hover:bg-white/5 hover:text-white font-semibold flex items-center gap-3'
                                    }`}
                            >
                                <div className="flex items-center gap-4">
                                    <Icon size={20} className={isActive ? 'text-orange-500' : 'text-zinc-500 group-hover:text-white transition-colors'} />
                                    <span className="text-sm tracking-wide">{item.name}</span>
                                </div>
                                {isActive && <ChevronRight size={16} className="text-orange-500" />}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-6 mt-auto">
                    <button className="flex items-center gap-3 px-5 py-4 w-full rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-all font-bold text-sm border border-transparent hover:border-red-500/20">
                        <LogOut size={18} /> Terminate Session
                    </button>
                </div>
            </aside>

            {/* Main Admin Content */}
            <div className="flex-1 flex flex-col bg-[#09090b]">
                {/* Top Header Bar */}
                <header className="h-20 border-b border-white/10 flex items-center justify-between px-10 sticky top-0 z-30 bg-black/50 backdrop-blur-xl">
                    <div className="flex items-center gap-3">
                        <CloudLightning className="text-orange-500" size={20} />
                        <h2 className="text-sm font-black text-zinc-300 uppercase tracking-widest font-mono">LANKARENT CORE NETWORK [NODE-01]</h2>
                    </div>
                    <div className="flex items-center gap-6">
                        <div className="flex flex-col items-end">
                            <span className="text-sm font-bold text-white tracking-wide">SYSTEM ADMIN</span>
                            <span className="text-[10px] text-zinc-400 uppercase tracking-widest font-mono">Authenticated via JWT</span>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-orange-600 border-2 border-orange-400 flex items-center justify-center font-black text-white shadow-[0_0_15px_rgba(234,88,12,0.5)]">
                            SA
                        </div>
                    </div>
                </header>

                <main className="p-10 flex-1 overflow-x-hidden">
                    {children}
                </main>
            </div>
        </div>
    );
}

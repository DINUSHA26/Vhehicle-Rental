"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Lock, ArrowRight } from 'lucide-react';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const res = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();

            if (res.ok && data.success) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                if (data.user.role === 'SellerOwner' || data.user.role === 'SellerStaff') {
                    window.location.href = '/seller/dashboard';
                } else if (data.user.role === 'SuperAdmin') {
                    window.location.href = '/admin/dashboard';
                } else {
                    window.location.href = '/dashboard';
                }
            } else {
                alert(data.error || 'Login failed.');
            }
        } catch (err) {
            alert('Network error connecting to auth server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4">
            <div className="w-full max-w-md bg-card border rounded-3xl p-8 shadow-2xl animate-in zoom-in-95 duration-500">

                <div className="text-center mb-10">
                    <h1 className="text-3xl font-black text-primary mb-2">Welcome Back</h1>
                    <p className="text-muted-foreground text-sm">Sign in to your LankaRent account</p>
                </div>

                <form onSubmit={handleLogin} className="space-y-6">

                    <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="email"
                                required
                                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 bg-background focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <div className="flex justify-between items-center ml-1">
                            <label className="text-sm font-bold">Password</label>
                            <Link href="/forgot-password" className="text-xs text-primary font-bold hover:underline">Forgot password?</Link>
                        </div>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="password"
                                required
                                className="w-full pl-12 pr-4 py-3 rounded-xl border-2 bg-background focus:outline-none focus:ring-4 focus:ring-primary/20 focus:border-primary transition"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className={`w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-black h-14 rounded-xl mt-4 shadow-lg flex items-center justify-center gap-2 transition-transform ${loading ? 'opacity-50 scale-95' : 'hover:-translate-y-1'}`}>
                        {loading ? 'Authenticating...' : 'Sign In'} <ArrowRight size={20} />
                    </button>

                </form>

                <p className="text-center mt-8 text-sm text-muted-foreground">
                    Don't have an account? <Link href="/register" className="text-primary font-bold hover:underline">Sign up</Link>
                </p>
            </div>
        </div>
    );
}

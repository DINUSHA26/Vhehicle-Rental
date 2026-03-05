"use client";

import { useState } from 'react';
import Link from 'next/link';
import { Mail, Lock, User, Phone, Briefcase, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        role: 'Customer',
        shopName: ''
    });

    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            const data = await res.json();

            if (res.ok && data.success) {
                // Store connection details
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user));

                alert('Registration successful! Redirecting to dashboard...');
                if (data.user.role === 'SellerOwner' || data.user.role === 'SellerStaff') {
                    window.location.href = '/seller/dashboard';
                } else if (data.user.role === 'SuperAdmin') {
                    window.location.href = '/admin/dashboard';
                } else {
                    window.location.href = '/dashboard';
                }
            } else {
                alert(`Error: ${data.error || 'Failed to register.'}`);
            }
        } catch (error) {
            console.error(error);
            alert('A network error occurred while reaching the server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-muted/30 px-4 py-12">
            <div className="w-full max-w-xl bg-card border rounded-3xl p-8 shadow-2xl animate-in fade-in duration-500">

                <div className="text-center mb-10">
                    <h1 className="text-3xl font-black text-primary mb-2">Create an Account</h1>
                    <p className="text-muted-foreground text-sm">Join LankaRent as a Customer or Seller Partner</p>
                </div>

                {/* Role Tabs */}
                <div className="flex bg-muted p-1 rounded-xl mb-8">
                    <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: 'Customer' })}
                        className={`flex-1 py-2 font-bold text-sm rounded-lg transition-all ${formData.role === 'Customer' ? 'bg-card shadow text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        I want to Rent
                    </button>
                    <button
                        type="button"
                        onClick={() => setFormData({ ...formData, role: 'SellerOwner' })}
                        className={`flex-1 py-2 font-bold text-sm rounded-lg transition-all ${formData.role === 'SellerOwner' ? 'bg-card shadow text-primary' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                        I want to Sell
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1">Full Name</label>
                            <div className="relative">
                                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    type="text" required
                                    className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-2 focus:ring-primary/50 transition outline-none"
                                    placeholder="John Doe"
                                    value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-bold ml-1">Phone Number</label>
                            <div className="relative">
                                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input
                                    type="tel" required
                                    className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-2 focus:ring-primary/50 transition outline-none"
                                    placeholder="077 123 4567"
                                    value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Email Address</label>
                        <div className="relative">
                            <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="email" required
                                className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-2 focus:ring-primary/50 transition outline-none"
                                placeholder="you@example.com"
                                value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                    </div>

                    {/* Conditional Shop Output when 'SellerOwner' is active */}
                    {formData.role === 'SellerOwner' && (
                        <div className="space-y-2 animate-in fade-in slide-in-from-top-4 duration-300">
                            <label className="text-sm font-bold ml-1 text-primary">Your Shop Name</label>
                            <div className="relative">
                                <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={18} />
                                <input
                                    type="text" required={formData.role === 'SellerOwner'}
                                    className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-primary/40 bg-primary/5 focus:ring-4 focus:ring-primary/20 focus:border-primary transition outline-none"
                                    placeholder="e.g. Royal Auto Mart"
                                    value={formData.shopName} onChange={(e) => setFormData({ ...formData, shopName: e.target.value })}
                                />
                            </div>
                            <p className="text-xs text-muted-foreground ml-2 mt-1">This registers you as an enterprise tenant on LankaRent.</p>
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-bold ml-1">Password</label>
                        <div className="relative">
                            <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                            <input
                                type="password" required
                                className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-2 focus:ring-primary/50 transition outline-none"
                                placeholder="••••••••"
                                value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                            />
                        </div>
                    </div>

                    <button type="submit" disabled={loading} className={`w-full bg-primary hover:bg-primary/90 text-primary-foreground text-lg font-black h-14 rounded-xl mt-4 shadow-lg flex items-center justify-center gap-2 transition-transform ${loading ? 'opacity-50 scale-95' : 'hover:-translate-y-1'}`}>
                        {loading ? 'Processing Registration...' : 'Create Account'} <ArrowRight size={20} />
                    </button>

                </form>

                <p className="text-center mt-8 text-sm text-muted-foreground">
                    Already have an account? <Link href="/login" className="text-primary font-bold hover:underline">Sign in</Link>
                </p>
            </div>
        </div>
    );
}

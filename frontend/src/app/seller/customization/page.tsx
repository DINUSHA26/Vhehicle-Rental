"use client";

import {
    Palette,
    Image as ImageIcon,
    Upload,
    Store,
    Phone,
    Mail,
    MapPin,
    Save,
    RefreshCcw,
    Eye,
    CheckCircle2,
    Car,
    AlertCircle
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';

export default function SiteCustomization() {
    const [theme, setTheme] = useState('#0066FF');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [sellerId, setSellerId] = useState<string | null>(null);

    const [logoPreview, setLogoPreview] = useState<string | null>(null);
    const [heroPreview, setHeroPreview] = useState<string | null>(null);

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [heroFile, setHeroFile] = useState<File | null>(null);

    const logoInputRef = useRef<HTMLInputElement>(null);
    const heroInputRef = useRef<HTMLInputElement>(null);

    const [fleet, setFleet] = useState<any[]>([]);

    const [formData, setFormData] = useState({
        shopName: '',
        companyOverview: '',
        visionStatement: '',
        missionStatement: '',
        enableFeaturedVehicles: false,
        featuredVehicles: [] as string[],
        locationAddress: '',
        contactEmail: '',
        contactPhone: '',
        contactWhatsapp: '',
    });

    useEffect(() => {
        const fetchSellerData = async () => {
            const userStr = localStorage.getItem('user');
            const token = localStorage.getItem('token');
            if (!userStr || !token) {
                setLoading(false);
                return;
            }

            try {
                const user = JSON.parse(userStr);
                setSellerId(user.sellerId);

                // Fetch Seller Profile Details
                const sellerRes = await fetch(`http://localhost:5000/api/sellers/${user.sellerId}`);
                const sellerData = await sellerRes.json();

                // Fetch Fleet for featuring selection
                const fleetRes = await fetch(`http://localhost:5000/api/vehicles?sellerId=${user.sellerId}`);
                const fleetData = await fleetRes.json();

                if (fleetData.success) {
                    setFleet(fleetData.data);
                }

                if (sellerData.success) {
                    const s = sellerData.data;
                    setTheme(s.storefrontTheme?.primaryColor || '#0066FF');
                    if (s.logo && !s.logo.includes('no-photo')) setLogoPreview(s.logo);
                    if (s.storefrontTheme?.heroImage && !s.storefrontTheme?.heroImage.includes('default-hero')) setHeroPreview(s.storefrontTheme.heroImage);

                    setFormData({
                        shopName: s.shopName || '',
                        companyOverview: s.companyOverview || '',
                        visionStatement: s.visionStatement || '',
                        missionStatement: s.missionStatement || '',
                        enableFeaturedVehicles: s.enableFeaturedVehicles || false,
                        featuredVehicles: s.featuredVehicles ? s.featuredVehicles.map((v: any) => v._id || v) : [],
                        locationAddress: s.location?.address || '',
                        contactEmail: s.contact?.email || s.ownerId?.email || '',
                        contactPhone: s.contact?.phone || s.ownerId?.phone || '',
                        contactWhatsapp: s.contact?.whatsapp || '',
                    });
                }
            } catch (err) {
                console.error("Failed to load seller customization data:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchSellerData();
    }, []);

    const handleFeatureVehicle = (id: string) => {
        setFormData(prev => {
            if (prev.featuredVehicles.includes(id)) {
                return { ...prev, featuredVehicles: prev.featuredVehicles.filter(vid => vid !== id) };
            } else {
                if (prev.featuredVehicles.length >= 4) {
                    alert("Maximum 4 Featured vehicles allowed.");
                    return prev;
                }
                return { ...prev, featuredVehicles: [...prev.featuredVehicles, id] };
            }
        });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'logo' | 'hero') => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const url = URL.createObjectURL(file);
            if (type === 'logo') {
                setLogoFile(file);
                setLogoPreview(url);
            } else {
                setHeroFile(file);
                setHeroPreview(url);
            }
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);

        try {
            const token = localStorage.getItem('token');
            const submissionData = new FormData();

            submissionData.append('primaryColor', theme);
            submissionData.append('shopName', formData.shopName);
            submissionData.append('companyOverview', formData.companyOverview);
            submissionData.append('visionStatement', formData.visionStatement);
            submissionData.append('missionStatement', formData.missionStatement);
            submissionData.append('enableFeaturedVehicles', formData.enableFeaturedVehicles.toString());
            submissionData.append('featuredVehiclesStr', JSON.stringify(formData.featuredVehicles));
            submissionData.append('locationAddress', formData.locationAddress);
            submissionData.append('contactEmail', formData.contactEmail);
            submissionData.append('contactPhone', formData.contactPhone);
            submissionData.append('contactWhatsapp', formData.contactWhatsapp);

            if (logoFile) submissionData.append('logo', logoFile);
            if (heroFile) submissionData.append('heroImage', heroFile);

            const response = await fetch(`http://localhost:5000/api/sellers/${sellerId}/site`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                },
                body: submissionData
            });

            const data = await response.json();
            if (response.ok) {
                alert('Site customization completely published!');
                window.location.reload();
            } else {
                alert(`Error: ${data.error}`);
            }
        } catch (error) {
            console.error(error);
            alert('Network error saving customization.');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="p-16 text-center text-muted-foreground font-black animate-pulse">Loading Customization Matrix...</div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700 pb-16 max-w-7xl mx-auto">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter flex items-center gap-3">
                        <Store className="text-primary" size={36} /> Site Customization
                    </h1>
                    <p className="text-muted-foreground mt-1 font-bold opacity-80">Manage your dealership's online presence, branding, and content.</p>
                </div>

                <div className="flex items-center gap-3">
                    <button className="px-6 py-3 bg-muted border font-black text-xs uppercase tracking-widest rounded-xl hover:bg-muted/80 transition-all text-muted-foreground">Cancel</button>
                    <button onClick={handleSave} disabled={saving} className="px-8 py-3 bg-primary text-white border hover:scale-105 rounded-xl font-black text-xs uppercase tracking-widest transition-all">
                        {saving ? 'Publishing...' : 'Publish'}
                    </button>
                    <Link href={`/sellers/${sellerId}`} target="_blank" className="flex gap-2 px-6 py-3 bg-background border hover:border-primary hover:text-primary rounded-xl font-black text-xs uppercase tracking-widest transition-all items-center">
                        <Eye size={18} /> View Public Store
                    </Link>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                <form className="space-y-8 lg:col-span-2">

                    {/* Branding & Visuals */}
                    <div className="bg-card border-none rounded-2xl p-8 shadow-sm ring-1 ring-border/50">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-xl font-black tracking-tight flex items-center gap-2">Branding & Visuals</h2>
                                <p className="text-muted-foreground text-xs mt-1 font-bold">Customize your dealership's logo, hero image, and primary accent colors.</p>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
                            <div>
                                <h3 className="text-xs font-black uppercase tracking-widest mb-3 text-muted-foreground flex items-center gap-2">Dealership Logo <AlertCircle size={12} /></h3>
                                <div
                                    onClick={() => logoInputRef.current?.click()}
                                    className="h-32 rounded-xl bg-muted border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-muted/80 transition-all overflow-hidden relative group"
                                >
                                    {logoPreview ? (
                                        <>
                                            <img src={logoPreview} alt="Logo" className="h-full object-contain" />
                                            <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white text-xs font-bold uppercase"><Upload size={16} className="mr-2" /> Change</div>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center text-muted-foreground"><Upload size={20} className="mb-2" /><span className="text-[10px] font-black uppercase">Upload Logo</span></div>
                                    )}
                                </div>
                                <input type="file" hidden ref={logoInputRef} accept="image/*" onChange={(e) => handleImageChange(e, 'logo')} />
                            </div>

                            <div>
                                <h3 className="text-xs font-black uppercase tracking-widest mb-3 text-muted-foreground flex items-center gap-2">Hero/Background Image <AlertCircle size={12} /></h3>
                                <div
                                    onClick={() => heroInputRef.current?.click()}
                                    className="h-32 rounded-xl bg-muted border-2 border-dashed flex flex-col items-center justify-center cursor-pointer hover:bg-muted/80 transition-all overflow-hidden relative group"
                                >
                                    {heroPreview ? (
                                        <>
                                            <img src={heroPreview} alt="Hero" className="w-full h-full object-cover" />
                                            <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center text-white text-xs font-bold uppercase"><Upload size={16} className="mr-2" /> Change</div>
                                        </>
                                    ) : (
                                        <div className="flex flex-col items-center text-muted-foreground"><Upload size={20} className="mb-2" /><span className="text-[10px] font-black uppercase">Upload Banner</span></div>
                                    )}
                                </div>
                                <input type="file" hidden ref={heroInputRef} accept="image/*" onChange={(e) => handleImageChange(e, 'hero')} />
                            </div>
                        </div>

                        <div>
                            <h3 className="text-xs font-black uppercase tracking-widest mb-3 text-muted-foreground flex items-center gap-2">Primary Accent Color <AlertCircle size={12} /></h3>
                            <div className="flex items-center gap-3">
                                {['#0066FF', '#10b981', '#f59e0b', '#ef4444', '#3b82f6'].map(color => (
                                    <button
                                        type="button"
                                        key={color}
                                        onClick={() => setTheme(color)}
                                        className={`w-8 h-8 rounded-full border-2 transition-all ${theme === color ? 'border-foreground scale-110 shadow-lg' : 'border-transparent hover:scale-110'}`}
                                        style={{ backgroundColor: color }}
                                    />
                                ))}
                                <div className="h-8 border-l mx-2"></div>
                                <input type="color" value={theme} onChange={(e) => setTheme(e.target.value)} className="w-8 h-8 rounded shrink-0 bg-transparent border-0 p-0 cursor-pointer" />
                                <span className="text-xs font-mono bg-muted px-2 py-1 rounded ml-2">{theme}</span>
                            </div>
                        </div>
                    </div>

                    {/* Company Profile Block */}
                    <div className="bg-card border-none rounded-2xl p-8 shadow-sm ring-1 ring-border/50 space-y-6">
                        <div>
                            <h2 className="text-xl font-black tracking-tight">Company Profile</h2>
                            <p className="text-muted-foreground text-xs mt-1 font-bold">Tell your story. Define your dealership's identity and values for your customers.</p>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold text-muted-foreground ml-1">Company Overview</label>
                            <textarea
                                rows={4}
                                value={formData.companyOverview}
                                onChange={(e) => setFormData({ ...formData, companyOverview: e.target.value })}
                                placeholder="Enter an overview of your auto business..."
                                className="w-full px-4 py-3 rounded-xl border bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none transition resize-none leading-relaxed"
                            />
                            <p className="text-right text-[10px] text-muted-foreground opacity-50 font-mono">{formData.companyOverview.length} / 1000 characters</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-muted-foreground ml-1">Vision Statement</label>
                            <textarea
                                rows={3}
                                value={formData.visionStatement}
                                onChange={(e) => setFormData({ ...formData, visionStatement: e.target.value })}
                                placeholder="To be the leading and most trusted..."
                                className="w-full px-4 py-3 rounded-xl border bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none transition resize-none leading-relaxed"
                            />
                            <p className="text-right text-[10px] text-muted-foreground opacity-50 font-mono">{formData.visionStatement.length} / 500 characters</p>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-muted-foreground ml-1">Mission Statement</label>
                            <textarea
                                rows={3}
                                value={formData.missionStatement}
                                onChange={(e) => setFormData({ ...formData, missionStatement: e.target.value })}
                                placeholder="Our mission is to empower every customer..."
                                className="w-full px-4 py-3 rounded-xl border bg-background text-sm focus:ring-2 focus:ring-primary/20 outline-none transition resize-none leading-relaxed"
                            />
                            <p className="text-right text-[10px] text-muted-foreground opacity-50 font-mono">{formData.missionStatement.length} / 500 characters</p>
                        </div>
                    </div>

                    {/* Rent Vehicles / Featured Block */}
                    <div className="bg-card border-none rounded-2xl p-8 shadow-sm ring-1 ring-border/50 space-y-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-xl font-black tracking-tight">Rent vehicles</h2>
                                <p className="text-muted-foreground text-xs mt-1 font-bold">Highlight specific vehicles on your homepage or dedicated featured section.</p>
                            </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-muted/30 rounded-xl border">
                            <label className="text-sm font-bold flex-1 cursor-pointer">Enable Featured Vehicles</label>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" className="sr-only peer" checked={formData.enableFeaturedVehicles} onChange={(e) => setFormData({ ...formData, enableFeaturedVehicles: e.target.checked })} />
                                <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all" style={{ backgroundColor: formData.enableFeaturedVehicles ? theme : undefined }}></div>
                            </label>
                        </div>

                        {formData.enableFeaturedVehicles && (
                            <div className="space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                                <label className="text-xs font-bold text-muted-foreground ml-1">Select Vehicles for Featuring (Max 4)</label>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                    {fleet.map((v) => (
                                        <div
                                            key={v._id || v.id}
                                            onClick={() => handleFeatureVehicle(v._id || v.id)}
                                            className={`p-3 border-2 rounded-xl cursor-pointer transition-all flex flex-col gap-2 ${formData.featuredVehicles.includes(v._id || v.id) ? 'border-primary bg-primary/5' : 'hover:border-foreground/20'}`}
                                            style={formData.featuredVehicles.includes(v._id || v.id) ? { borderColor: theme } : undefined}
                                        >
                                            <div className="flex justify-between items-start">
                                                <input type="checkbox" checked={formData.featuredVehicles.includes(v._id || v.id)} readOnly className="mt-1" style={{ accentColor: theme }} />
                                                <div className="w-8 h-8 rounded bg-muted overflow-hidden shrink-0 ml-2">
                                                    {v.images?.[0] && !v.images[0].includes('default') ? (
                                                        <img src={v.images[0]} className="w-full h-full object-cover" />
                                                    ) : <Car className="p-1.5 text-muted-foreground" />}
                                                </div>
                                            </div>
                                            <p className="font-bold text-xs mt-1 leading-tight">{v.brand} {v.model}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Contact & Lead Gen */}
                    <div className="bg-card border-none rounded-2xl p-8 shadow-sm ring-1 ring-border/50 space-y-6">
                        <div>
                            <h2 className="text-xl font-black tracking-tight">Contact & Lead Generation</h2>
                            <p className="text-muted-foreground text-xs mt-1 font-bold">Provide essential contact information and optimize for customer inquiries.</p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground ml-1">Business Name</label>
                                    <input type="text" value={formData.shopName} onChange={(e) => setFormData({ ...formData, shopName: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground ml-1">Business Email <Mail size={12} className="inline ml-1" /></label>
                                    <input type="email" value={formData.contactEmail} onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground ml-1">Contact Phone <Phone size={12} className="inline ml-1" /></label>
                                    <input type="text" value={formData.contactPhone} onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition" />
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground ml-1 flex items-center gap-1">WhatsApp Number <svg className="w-3 h-3 text-green-500 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg></label>
                                    <input type="text" value={formData.contactWhatsapp} onChange={(e) => setFormData({ ...formData, contactWhatsapp: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background text-sm font-bold focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition" />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground ml-1">Physical Location (Address)</label>
                                    <div className="relative">
                                        <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                                        <input type="text" value={formData.locationAddress} onChange={(e) => setFormData({ ...formData, locationAddress: e.target.value })} className="w-full pl-10 pr-4 py-3 rounded-xl border bg-background text-sm font-bold focus:ring-2 focus:ring-primary/20 outline-none transition" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-muted-foreground ml-1">Map Preview</label>
                                    {formData.locationAddress ? (
                                        <div className="h-48 rounded-xl overflow-hidden border">
                                            <iframe
                                                width="100%"
                                                height="100%"
                                                style={{ border: 0 }}
                                                loading="lazy"
                                                allowFullScreen
                                                src={`https://www.google.com/maps?q=${encodeURIComponent(formData.locationAddress)}&output=embed`}
                                            ></iframe>
                                        </div>
                                    ) : (
                                        <div className="h-48 rounded-xl border-dashed border-2 flex items-center justify-center text-muted-foreground text-xs uppercase tracking-widest font-bold">
                                            Complete Address to View Map
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                </form>

                {/* Live Site Preview Mockup */}
                <div className="hidden lg:flex flex-col gap-6 sticky top-24">
                    <h3 className="font-bold uppercase tracking-widest text-sm text-foreground flex items-center gap-2">Live Site Preview</h3>

                    <div className="bg-background border rounded-3xl overflow-hidden shadow-2xl animate-in zoom-in-95 duration-700 h-[70vh] flex flex-col relative before:absolute before:inset-x-0 before:top-0 before:h-2 before:bg-gradient-to-r before:from-transparent before:via-white/50 before:to-transparent before:z-50 pointer-events-none select-none">

                        {/* Browser Header Bar */}
                        <div className="h-8 bg-muted/80 border-b flex items-center px-4 gap-2">
                            <div className="flex gap-1.5"><div className="w-2.5 h-2.5 rounded-full bg-destructive/60"></div><div className="w-2.5 h-2.5 rounded-full bg-amber-500/60"></div><div className="w-2.5 h-2.5 rounded-full bg-green-500/60"></div></div>
                            <div className="mx-auto bg-background/50 h-5 w-1/2 rounded text-[8px] flex items-center justify-center text-muted-foreground truncate px-2 font-mono">lankarent.com/sellers/{formData.shopName.toLowerCase().replace(/\s+/g, '-') || 'shop'}</div>
                        </div>

                        {/* Page Header */}
                        <div className="p-3 flex items-center justify-between border-b bg-background z-10">
                            <div className="w-8 h-8 rounded shrink-0 bg-muted overflow-hidden flex items-center justify-center">
                                {logoPreview ? <img src={logoPreview} className="w-full h-full object-contain p-1" /> : <Store size={14} className="text-muted-foreground" />}
                            </div>
                            <div className="flex gap-3 text-[8px] uppercase tracking-widest font-black text-muted-foreground">
                                <span>Inventory</span>
                                <span>About Us</span>
                                <span>Contact Us</span>
                            </div>
                        </div>

                        {/* Hero Section */}
                        <div className="h-32 relative shrink-0 overflow-hidden bg-muted flex items-center justify-center">
                            {heroPreview && <img src={heroPreview} className="absolute inset-0 w-full h-full object-cover" />}
                            <div className="absolute inset-0 bg-black/60 pointer-events-none" />
                            <div className="relative z-10 text-center px-4 w-full">
                                <h4 className="text-white font-black text-sm uppercase tracking-wider truncate mb-1">{formData.shopName || 'Your Dealership'}</h4>
                                <p className="text-white/80 text-[8px] uppercase tracking-widest border border-white/20 inline-block px-2 py-0.5 rounded-full bg-white/10 backdrop-blur-sm line-clamp-1">{formData.missionStatement || 'Discover Your Dream Car Today.'}</p>
                                <div className="mt-3 flex justify-center">
                                    <div className="px-3 py-1.5 rounded-full text-[8px] font-black uppercase tracking-widest text-white shadow-lg" style={{ backgroundColor: theme }}>View Inventory</div>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 overflow-hidden flex-1 flex flex-col gap-4">
                            {/* Featured Header */}
                            {formData.enableFeaturedVehicles && formData.featuredVehicles.length > 0 && (
                                <div className="space-y-2">
                                    <h5 className="text-[10px] font-black uppercase tracking-widest">Featured Vehicles</h5>
                                    <div className="grid grid-cols-2 gap-2">
                                        {[...Array(Math.min(4, formData.featuredVehicles.length))].map((_, i) => (
                                            <div key={i} className="aspect-video bg-muted rounded border overflow-hidden relative">
                                                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent flex items-end p-1.5"><span className="text-[6px] text-white uppercase font-black">PREMIUM</span></div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div className="space-y-2 border-t pt-4">
                                <h5 className="text-[10px] font-black uppercase tracking-widest">Contact Us</h5>
                                <p className="text-[8px] text-muted-foreground leading-tight">{formData.locationAddress || '123 Grand Avenue, Metropolis, CA 90210'}</p>
                                <p className="text-[8px] text-muted-foreground leading-tight mt-1">{formData.contactPhone || '+1 (555) 123-4567'}</p>
                                <div className="w-full py-2 mt-2 rounded text-center text-white text-[8px] font-black uppercase tracking-widest" style={{ backgroundColor: theme }}>Get Directions</div>
                            </div>
                        </div>

                    </div>
                    <div className="text-center">
                        <button onClick={handleSave} disabled={saving} className="px-10 py-4 bg-primary text-white font-black uppercase tracking-widest rounded-2xl shadow-xl hover:scale-105 active:scale-95 transition-all text-sm w-full block">
                            {saving ? 'Publishing Online Profile...' : 'Save & Publish Live'}
                        </button>
                    </div>
                </div>

            </div>

        </div>
    );
}

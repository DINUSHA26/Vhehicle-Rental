"use client";

import {
    Car,
    Upload,
    ArrowLeft,
    CheckCircle2,
    DollarSign,
    Gauge,
    Calendar,
    Settings,
    Shield
} from 'lucide-react';
import Link from 'next/link';
import { useState, useRef, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';

export default function EditVehicle() {
    const router = useRouter();
    const params = useParams();
    const vehicleId = params.id;
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    const [formData, setFormData] = useState({
        name: '',
        category: 'Cars',
        brand: '',
        model: '',
        year: new Date().getFullYear(),
        plateNumber: '',
        currentMileage: '',
        transmission: 'Automatic',
        fuelType: 'Petrol',
        mileageLimit: 100,
        pricePerDay: '',
        extraKmPrice: '',
        bookingDeposit: '',
        insuranceExpiryDate: '',
        licenseExpiryDate: '',
        nextServiceMileage: '',
        status: 'Available',
        locationDistrict: 'Colombo',
        locationTown: '',
        bookingCharge: ''
    });

    const [images, setImages] = useState<File[]>([]);
    const [existingImages, setExistingImages] = useState<string[]>([]);
    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        const fetchVehicleData = async () => {
            if (!vehicleId) return;
            try {
                const res = await fetch(`http://localhost:5000/api/vehicles/${vehicleId}`);
                const data = await res.json();
                if (data.success) {
                    const v = data.data;
                    setFormData({
                        name: v.name || '',
                        category: v.category || 'Cars',
                        brand: v.brand || '',
                        model: v.model || '',
                        year: v.year || new Date().getFullYear(),
                        plateNumber: v.plateNumber || '',
                        currentMileage: v.currentMileage || '',
                        transmission: v.transmission || 'Automatic',
                        fuelType: v.fuelType || 'Petrol',
                        mileageLimit: v.mileageLimit || 100,
                        pricePerDay: v.pricePerDay || v.price || '',
                        extraKmPrice: v.extraKmPrice || '',
                        bookingDeposit: v.bookingDeposit || '',
                        insuranceExpiryDate: v.insuranceExpiryDate ? new Date(v.insuranceExpiryDate).toISOString().split('T')[0] : '',
                        licenseExpiryDate: v.licenseExpiryDate ? new Date(v.licenseExpiryDate).toISOString().split('T')[0] : '',
                        nextServiceMileage: v.nextServiceMileage || '',
                        status: v.status || 'Available',
                        locationDistrict: v.locationDistrict || 'Colombo',
                        locationTown: v.locationTown || '',
                        bookingCharge: v.bookingCharge || ''
                    });
                    if (v.images) {
                        setExistingImages(v.images);
                    }
                }
            } catch (err) {
                console.error("Failed to load vehicle:", err);
            }
        };
        fetchVehicleData();
    }, [vehicleId]);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const selectedFiles = Array.from(e.target.files);
            const totalFiles = images.length + selectedFiles.length;

            if (totalFiles > 6) {
                alert('You can only upload a maximum of 6 images per vehicle.');
                return;
            }

            setImages([...images, ...selectedFiles]);
        }
    };

    const removeImage = (index: number) => {
        setImages(images.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Retrieve token from localStorage (Requires user to be logged in as Seller)
            const token = localStorage.getItem('token');
            if (!token) {
                alert('You must be logged in to add a vehicle.');
                setLoading(false);
                return;
            }

            const submissionData = new FormData();

            // Append regular fields
            Object.entries(formData).forEach(([key, value]) => {
                submissionData.append(key, value.toString());
            });

            // Append physical image files (up to 6)
            images.forEach((img) => {
                submissionData.append('images', img);
            });

            const response = await fetch(`http://localhost:5000/api/vehicles/${vehicleId}`, {
                method: 'PUT',
                headers: {
                    'Authorization': `Bearer ${token}`
                    // Do NOT set Content-Type to application/json, browser will automatically set multipart/form-data with bounds.
                },
                body: submissionData
            });

            const data = await response.json();

            if (response.ok) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/seller/vehicles');
                }, 2000);
            } else {
                alert(`Error: ${data.error || 'Failed to add vehicle'}`);
            }

        } catch (error) {
            console.error("Submission Error:", error);
            alert('Network or Server Error');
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
                <h1 className="text-4xl font-black italic tracking-tighter">VEHICLE UPDATED!</h1>
                <p className="text-muted-foreground font-bold max-w-sm">The vehicle specifications have been successfully modified in the global fleet.</p>
                <p className="text-sm text-primary animate-pulse font-black uppercase tracking-widest mt-4">Redirecting...</p>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-700 pb-16">

            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b pb-8">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter text-primary">EDIT VEHICLE</h1>
                    <p className="text-muted-foreground mt-1 font-medium">Update specifications and visual assets.</p>
                </div>
                <Link href="/seller/vehicles" className="flex items-center gap-2 px-6 py-2 text-sm font-black uppercase tracking-widest rounded-xl hover:bg-muted border transition-all">
                    <ArrowLeft size={16} /> Back to Fleet
                </Link>
            </div>

            <form onSubmit={handleSubmit} className="space-y-8">

                {/* Multi-Image Upload Block specific to requirements */}
                <div className="bg-card border-2 border-primary/20 rounded-3xl p-8 shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-black italic uppercase flex items-center gap-2 text-primary"><Upload className="text-primary" /> Vehicle Images</h2>
                        <span className="text-xs font-black bg-primary/10 text-primary px-3 py-1 rounded-full uppercase tracking-widest">{images.length} / 6 Uploaded</span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                        {images.map((img, i) => (
                            <div key={i} className="relative aspect-video rounded-xl overflow-hidden bg-muted border-2 border-primary/50 group">
                                <img src={URL.createObjectURL(img)} alt="Preview" className="w-full h-full object-cover" />
                                <button
                                    type="button"
                                    onClick={() => removeImage(i)}
                                    className="absolute inset-0 bg-black/50 text-white font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                                >
                                    Remove
                                </button>
                            </div>
                        ))}

                        {images.length < 6 && (
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="aspect-video rounded-xl border-2 border-dashed border-muted-foreground/30 flex flex-col items-center justify-center text-muted-foreground hover:bg-muted/50 cursor-pointer transition-colors"
                            >
                                <Upload size={24} className="mb-2" />
                                <span className="text-xs font-bold uppercase tracking-widest">Add Photo</span>
                            </div>
                        )}
                    </div>

                    <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        ref={fileInputRef}
                        onChange={handleImageChange}
                    />
                    <p className="text-xs text-muted-foreground font-bold mt-4">Upload new images to completely replace existing ones. Leave empty to keep existing images.</p>
                </div>

                {/* General Properties */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6"><Car className="text-primary" /> Technical Details</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2 md:col-span-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Vehicle Listing Name</label>
                            <input type="text" required placeholder="e.g. Toyota Axio 2018 WxB" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Category</label>
                            <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition appearance-none font-bold">
                                {['Cars', 'SUVs', 'Vans', 'Lorries', 'Bikes', 'Three-wheels'].map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Brand</label>
                            <input type="text" required placeholder="e.g. Toyota" value={formData.brand} onChange={(e) => setFormData({ ...formData, brand: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Model / Trim</label>
                            <input type="text" required placeholder="e.g. WxB" value={formData.model} onChange={(e) => setFormData({ ...formData, model: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Manufacture Year</label>
                            <div className="relative">
                                <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="number" required min="1990" max="2026" value={formData.year} onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })} className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Plate Number</label>
                            <input type="text" required placeholder="e.g. CAA-1122" value={formData.plateNumber} onChange={(e) => setFormData({ ...formData, plateNumber: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition uppercase" />
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Current Mileage</label>
                            <div className="relative">
                                <Gauge className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="number" required placeholder="e.g. 52000" value={formData.currentMileage} onChange={(e) => setFormData({ ...formData, currentMileage: e.target.value })} className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Transmission</label>
                            <select value={formData.transmission} onChange={(e) => setFormData({ ...formData, transmission: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition appearance-none font-bold">
                                {['Manual', 'Automatic', 'Hybrid', 'EV'].map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Fuel Type</label>
                            <select value={formData.fuelType} onChange={(e) => setFormData({ ...formData, fuelType: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition appearance-none font-bold">
                                {['Petrol', 'Diesel', 'Electric', 'Hybrid'].map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Pricing Block */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6"><DollarSign className="text-primary" /> Pricing Schema</h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Price Per Day (Rs.)</label>
                            <input type="number" required placeholder="8000" value={formData.pricePerDay} onChange={(e) => setFormData({ ...formData, pricePerDay: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background text-lg font-black focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1 text-amber-500">Daily Mileage Limit (Km)</label>
                            <div className="relative">
                                <Gauge className="absolute left-4 top-1/2 -translate-y-1/2 text-amber-500" size={18} />
                                <input type="number" required value={formData.mileageLimit} onChange={(e) => setFormData({ ...formData, mileageLimit: parseInt(e.target.value) })} className="w-full pl-12 pr-4 py-3 rounded-xl border border-amber-500/30 bg-amber-500/5 focus:ring-4 focus:ring-amber-500/10 focus:border-amber-500 outline-none transition font-black" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1 text-destructive">Extra Km Penalty (Rs.)</label>
                            <input type="number" required placeholder="60" value={formData.extraKmPrice} onChange={(e) => setFormData({ ...formData, extraKmPrice: e.target.value })} className="w-full px-4 py-3 rounded-xl border border-destructive/30 bg-destructive/5 text-destructive font-black focus:ring-4 focus:ring-destructive/10 focus:border-destructive outline-none transition" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Booking Deposit (Rs.)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="number" required placeholder="10000" value={formData.bookingDeposit} onChange={(e) => setFormData({ ...formData, bookingDeposit: e.target.value })} className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition font-black text-primary" />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Booking Charge (Rs.)</label>
                            <div className="relative">
                                <DollarSign className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                                <input type="number" required placeholder="5000" value={formData.bookingCharge} onChange={(e) => setFormData({ ...formData, bookingCharge: e.target.value })} className="w-full pl-12 pr-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition font-black text-primary" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Location Block */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6"><Settings className="text-primary" /> Physical Location</h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">District</label>
                            <select value={formData.locationDistrict} onChange={(e) => setFormData({ ...formData, locationDistrict: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition appearance-none font-bold">
                                {['Colombo', 'Gampaha', 'Kalutara', 'Kandy', 'Matale', 'Nuwara Eliya', 'Galle', 'Matara', 'Hambantota', 'Jaffna', 'Kilinochchi', 'Mannar', 'Vavuniya', 'Mullaitivu', 'Batticaloa', 'Ampara', 'Trincomalee', 'Kurunegala', 'Puttalam', 'Anuradhapura', 'Polonnaruwa', 'Badulla', 'Moneragala', 'Ratnapura', 'Kegalle'].map(c => <option key={c}>{c}</option>)}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Town Name</label>
                            <input type="text" required placeholder="e.g. Nugegoda" value={formData.locationTown} onChange={(e) => setFormData({ ...formData, locationTown: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition" />
                        </div>
                    </div>
                </div>

                {/* Maintenance & Compliance Block */}
                <div className="bg-card border-2 rounded-3xl p-8 shadow-sm">
                    <h2 className="text-xl font-black italic uppercase flex items-center gap-2 mb-6"><Settings className="text-primary" /> Compliance & Maintenance Tracking</h2>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-1"><Shield size={14} className="text-blue-500" /> Insurance Expiry Date</label>
                            <input type="date" required value={formData.insuranceExpiryDate} onChange={(e) => setFormData({ ...formData, insuranceExpiryDate: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition font-bold" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-1"><Shield size={14} className="text-purple-500" /> Revenue License Expiry</label>
                            <input type="date" required value={formData.licenseExpiryDate} onChange={(e) => setFormData({ ...formData, licenseExpiryDate: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition font-bold" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1 flex items-center gap-1"><Settings size={14} className="text-amber-500" /> Next Service Due Mileage</label>
                            <input type="number" required placeholder="e.g. 57000" value={formData.nextServiceMileage} onChange={(e) => setFormData({ ...formData, nextServiceMileage: e.target.value })} className="w-full px-4 py-3 rounded-xl border bg-background focus:ring-4 focus:ring-primary/10 focus:border-primary outline-none transition font-black" />
                        </div>
                    </div>
                </div>

                <div className="pt-4 flex justify-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className={`bg-primary text-primary-foreground px-12 py-4 rounded-2xl font-black uppercase tracking-widest text-sm shadow-xl shadow-primary/30 transition-all flex items-center gap-3
                  ${loading ? 'opacity-50 cursor-not-allowed scale-95' : 'hover:scale-105 active:scale-95'}
               `}
                    >
                        {loading ? 'SAVING...' : 'UPDATE VEHICLE SPECIFICATIONS'}
                    </button>
                </div>

            </form>

        </div>
    );
}

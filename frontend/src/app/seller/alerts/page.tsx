"use client";

import { useState, useEffect } from 'react';
import {
    BellRing, ShieldCheck, Wrench, FileCheck, ChevronRight, Clock, AlertTriangle, Car, Calendar, X
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { DayPicker, DateRange } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import { isBefore, startOfToday } from 'date-fns';

export default function MaintenanceAlerts() {
    const router = useRouter();
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [notifications, setNotifications] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeVehicle, setActiveVehicle] = useState<any>(null);
    const [taskType, setTaskType] = useState('Service');
    const [selectedRange, setSelectedRange] = useState<DateRange | undefined>();
    const [blocking, setBlocking] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            if (!token || !userStr) return;

            const user = JSON.parse(userStr);

            try {
                const fleetRes = await fetch(`http://localhost:5000/api/vehicles?sellerId=${user.sellerId}&limit=100`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const fleetData = await fleetRes.json();
                if (fleetData.success) setVehicles(fleetData.data);

                const notifRes = await fetch(`http://localhost:5000/api/notifications`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const notifData = await notifRes.json();
                if (notifData.success) {
                    setNotifications(notifData.data.filter((n: any) => !n.isRead));
                }

            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const markAsRead = async (id: string, actionPath?: string) => {
        const token = localStorage.getItem('token');
        if (!token) return;

        try {
            await fetch(`http://localhost:5000/api/notifications/${id}/read`, {
                method: 'PUT',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            setNotifications(prev => prev.filter(n => n._id !== id));

            if (actionPath) {
                router.push(actionPath);
            }
        } catch (error) {
            console.error(error);
        }
    };

    const calculateDays = (dateString: string) => {
        if (!dateString) return null;
        const targetDate = new Date(dateString);
        const today = new Date();
        const diffDays = Math.ceil((targetDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        return diffDays;
    };

    const handleBlockMaintenance = async () => {
        if (!selectedRange?.from || !selectedRange?.to || !activeVehicle) {
            alert("Please select a valid date range.");
            return;
        }

        setBlocking(true);
        const token = localStorage.getItem('token');
        try {
            const bodyData = {
                type: taskType,
                cost: 0, // Quick block assumes 0 cost initially
                startDate: selectedRange.from.toISOString(),
                endDate: selectedRange.to.toISOString(),
                notes: `Automated Dashboard Maintenance Block - ${taskType}`
            };

            const res = await fetch(`http://localhost:5000/api/vehicles/${activeVehicle._id}/maintenance`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(bodyData)
            });

            const data = await res.json();
            if (data.success) {
                alert(`Successfully blocked ${activeVehicle.plateNumber || activeVehicle.name} for ${taskType}.`);
                setIsModalOpen(false);
                setSelectedRange(undefined);
            } else {
                alert(data.error || 'Conflict detected during these dates.');
            }
        } catch (e) {
            console.error(e);
            alert("Network error.");
        } finally {
            setBlocking(false);
        }
    };

    const openMaintenanceModal = async (vehicle: any) => {
        setActiveVehicle(vehicle);
        setIsModalOpen(true);
        setSelectedRange(undefined);

        try {
            const token = localStorage.getItem('token');
            const res = await fetch(`http://localhost:5000/api/vehicles/${vehicle._id}`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const data = await res.json();
            if (data.success && data.data.activeBookings) {
                setActiveVehicle((prev: any) => ({
                    ...prev,
                    activeBookings: data.data.activeBookings
                }));
            }
        } catch (e) {
            console.error("Failed to load active bookings", e);
        }
    };

    const StatusCard = ({
        type,
        value,
        icon: Icon,
        isCritical,
        isWarning,
        onUpdate
    }: any) => {
        let colorClass = "text-green-500";
        let bgClass = "bg-green-500/10";
        let borderClass = "border-green-500/20";
        let statusText = "Good";

        if (isCritical) {
            colorClass = "text-destructive";
            bgClass = "bg-destructive/10";
            borderClass = "border-destructive/30";
            statusText = "Critical";
        } else if (isWarning) {
            colorClass = "text-amber-500";
            bgClass = "bg-amber-500/10";
            borderClass = "border-amber-500/30";
            statusText = "Warning";
        }

        return (
            <div className={`p-4 rounded-xl border-2 flex flex-col justify-between space-y-4 transition-all hover:scale-[1.02] ${borderClass} ${bgClass}`}>
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2">
                        <Icon size={20} className={colorClass} />
                        <span className={`text-xs font-black uppercase tracking-widest ${colorClass}`}>{type}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-widest ${colorClass} border border-current/20 bg-background/50`}>
                        {statusText}
                    </span>
                </div>

                <div className="text-center">
                    <div className={`text-2xl font-black ${colorClass}`}>
                        {value !== null ? value : '-'}
                    </div>
                    <p className="text-[10px] uppercase font-bold text-muted-foreground opacity-70 mt-1">Remaining</p>
                </div>

                <button
                    onClick={onUpdate}
                    className="w-full py-2 bg-background border rounded-lg text-xs font-black uppercase tracking-widest hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2"
                >
                    Update <ChevronRight size={14} />
                </button>
            </div>
        );
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700 max-w-7xl mx-auto pb-16">

            <div className="flex flex-col md:flex-row justify-between items-start md:items-end border-b pb-8 gap-4">
                <div>
                    <h1 className="text-4xl font-black italic tracking-tighter uppercase flex items-center gap-3 text-primary">
                        <BellRing className="text-primary animate-bounce fill-primary" size={32} /> LIVE FLEET STATUS
                    </h1>
                    <p className="text-muted-foreground mt-2 font-bold opacity-70">Monitor validities for Insurance, License, and Service across your entire fleet.</p>
                </div>
            </div>

            {/* Smart Cron System Push Notifications */}
            {notifications.length > 0 && (
                <div className="space-y-4 mb-12">
                    <h2 className="text-sm font-black text-muted-foreground uppercase tracking-widest flex items-center gap-2"><AlertTriangle size={16} className="text-amber-500" /> Action Required Notifications</h2>
                    <div className="grid grid-cols-1 gap-4">
                        {notifications.map((notif: any) => (
                            <div key={notif._id} className="bg-amber-500/10 border-2 border-amber-500/30 p-5 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 group">
                                <div className="flex-1">
                                    <p className="font-bold text-amber-600 leading-snug">{notif.message}</p>
                                    <p className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-50 mt-1">{new Date(notif.createdAt).toLocaleDateString()}</p>
                                </div>
                                <div className="flex gap-2 w-full md:w-auto">
                                    {notif.actionPath && (
                                        <button
                                            onClick={() => markAsRead(notif._id, notif.actionPath)}
                                            className="px-6 py-2 bg-amber-500 text-white font-black uppercase tracking-widest text-xs rounded-xl shadow-lg hover:scale-105 transition-all"
                                        >
                                            Quick Block Action
                                        </button>
                                    )}
                                    <button
                                        onClick={() => markAsRead(notif._id)}
                                        className="px-6 py-2 bg-background border border-amber-500/20 text-amber-600 font-black uppercase tracking-widest text-xs rounded-xl hover:bg-amber-500/10 transition-all"
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 gap-6">
                {loading ? (
                    <div className="bg-card border-2 border-dashed rounded-3xl p-16 shadow-sm flex flex-col items-center justify-center text-center">
                        <Clock size={48} className="text-primary animate-spin mb-4" />
                        <span className="font-bold text-muted-foreground uppercase tracking-widest text-sm">Loading Fleet Data...</span>
                    </div>
                ) : vehicles.length === 0 ? (
                    <div className="bg-card border-2 border-dashed rounded-3xl p-16 shadow-sm flex flex-col items-center justify-center text-center">
                        <Car size={64} className="text-muted-foreground opacity-50 mb-4" />
                        <h2 className="text-2xl font-black italic uppercase tracking-tight">No Vehicles</h2>
                        <p className="font-bold text-muted-foreground">Add vehicles to calculate fleet status.</p>
                    </div>
                ) : (
                    vehicles.map((vehicle) => {
                        const insDays = calculateDays(vehicle.insuranceExpiryDate);
                        const licDays = calculateDays(vehicle.licenseExpiryDate);

                        let srvDiff: number | null = null;
                        if (vehicle.nextServiceMileage && vehicle.currentMileage) {
                            srvDiff = vehicle.nextServiceMileage - vehicle.currentMileage;
                        }

                        return (
                            <div key={vehicle._id} className="bg-card border-2 rounded-3xl p-6 shadow-sm flex flex-col space-y-6">
                                <div className="flex items-center justify-between border-b pb-4">
                                    <div className="flex items-center gap-3">
                                        <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                                            <Car size={24} />
                                        </div>
                                        <div>
                                            <h3 className="text-xl font-black italic uppercase tracking-tight">{vehicle.plateNumber || vehicle.name}</h3>
                                            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{vehicle.brand} {vehicle.model}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => openMaintenanceModal(vehicle)}
                                            className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary font-black uppercase tracking-widest text-xs rounded-xl hover:bg-primary hover:text-white transition-all border border-primary/20"
                                        >
                                            <Calendar size={16} /> Maintenance Booking
                                        </button>
                                        <Link
                                            href={`/seller/vehicles/`}
                                            className="text-primary text-sm font-bold hover:underline"
                                        >
                                            View Vehicle
                                        </Link>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <StatusCard
                                        type="Insurance"
                                        value={insDays !== null ? `${insDays} Days` : 'N/A'}
                                        icon={ShieldCheck}
                                        isCritical={insDays !== null && insDays <= 7}
                                        isWarning={insDays !== null && insDays > 7 && insDays <= 14}
                                        onUpdate={() => router.push(`/seller/maintenance/new?vehicleId=${vehicle._id}&type=Insurance`)}
                                    />
                                    <StatusCard
                                        type="License"
                                        value={licDays !== null ? `${licDays} Days` : 'N/A'}
                                        icon={FileCheck}
                                        isCritical={licDays !== null && licDays <= 7}
                                        isWarning={licDays !== null && licDays > 7 && licDays <= 14}
                                        onUpdate={() => router.push(`/seller/maintenance/new?vehicleId=${vehicle._id}&type=License`)}
                                    />
                                    <StatusCard
                                        type="Service"
                                        value={srvDiff !== null ? `${srvDiff} km` : 'N/A'}
                                        icon={Wrench}
                                        isCritical={srvDiff !== null && srvDiff <= 100}
                                        isWarning={srvDiff !== null && srvDiff > 100 && srvDiff <= 500}
                                        onUpdate={() => router.push(`/seller/maintenance/new?vehicleId=${vehicle._id}&type=Service`)}
                                    />
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Maintenance Calendar Modal */}
            {isModalOpen && activeVehicle && (
                <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
                    <div className="bg-card w-full max-w-lg border-2 border-primary/20 rounded-3xl shadow-2xl overflow-hidden flex flex-col">
                        <div className="p-6 border-b flex justify-between items-center bg-muted/30">
                            <div>
                                <h3 className="text-xl font-black italic tracking-tighter uppercase flex items-center gap-2 text-primary">
                                    <Calendar size={20} /> Schedule Downtime
                                </h3>
                                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">
                                    {activeVehicle.plateNumber || activeVehicle.name} • Block Public Calendar
                                </p>
                            </div>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 bg-muted hover:bg-destructive/10 hover:text-destructive rounded-full transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        <div className="p-6 flex-1 overflow-y-auto space-y-6">
                            <div className="space-y-3">
                                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1">Select Task Type</label>
                                <div className="grid grid-cols-2 gap-3">
                                    {['Routine Service', 'Insurance Renewal', 'Revenue License Update', 'General Repair'].map(type => (
                                        <button
                                            key={type}
                                            onClick={() => setTaskType(type === 'Routine Service' ? 'Service' : type === 'General Repair' ? 'Repair' : type.split(' ')[0])}
                                            className={`px-4 py-3 rounded-xl border text-xs font-black uppercase tracking-widest transition-all ${(taskType === type || taskType === type.split(' ')[0] || (taskType === 'Service' && type === 'Routine Service') || (taskType === 'Repair' && type === 'General Repair'))
                                                ? 'bg-primary text-white border-primary shadow-lg scale-105'
                                                : 'bg-background hover:border-primary/50 text-muted-foreground'
                                                }`}
                                        >
                                            {type}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-3 flex flex-col items-center border-t pt-6 border-b pb-6">
                                <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground self-start ml-1">Interactive Date Range</label>
                                <div className="bg-background border rounded-2xl p-4 shadow-inner w-full flex justify-center scale-90 sm:scale-100 origin-top">
                                    <DayPicker
                                        mode="range"
                                        selected={selectedRange}
                                        onSelect={setSelectedRange}
                                        disabled={[
                                            { before: startOfToday() },
                                            ...(activeVehicle?.activeBookings?.map((b: any) => ({
                                                from: new Date(b.startDate),
                                                to: new Date(b.endDate)
                                            })) || [])
                                        ]}
                                        className="text-primary font-bold"
                                        modifiersStyles={{
                                            selected: { backgroundColor: 'hsl(var(--primary))', color: 'hsl(var(--primary-foreground))' }
                                        }}
                                    />
                                </div>
                            </div>

                        </div>

                        <div className="p-6 bg-muted/30 border-t flex justify-end gap-3">
                            <button onClick={() => setIsModalOpen(false)} className="px-6 py-2.5 rounded-xl border bg-background font-black uppercase tracking-widest text-xs hover:bg-muted transition-colors">Cancel</button>
                            <button
                                onClick={handleBlockMaintenance}
                                disabled={blocking || !selectedRange?.from || !selectedRange?.to}
                                className={`px-6 py-2.5 rounded-xl bg-primary text-white font-black uppercase tracking-widest text-xs shadow-lg transition-all ${blocking || !selectedRange?.from || !selectedRange?.to ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105'}`}
                            >
                                {blocking ? 'Blocking Context...' : 'Sync & Pre-Block Dates'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

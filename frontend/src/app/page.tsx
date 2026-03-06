"use client";

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { Car, Bike, Truck, Box, TriangleAlert } from 'lucide-react';

const CATEGORIES = [
  { name: 'Cars', icon: Car, count: 124 },
  { name: 'SUVs', icon: Box, count: 56 },
  { name: 'Vans', icon: Truck, count: 82 },
  { name: 'Lorries', icon: Truck, count: 24 },
  { name: 'Bikes', icon: Bike, count: 140 },
  { name: 'Three-wheels', icon: TriangleAlert, count: 110 },
];

export default function Home() {
  const images = [
    '/hero/1.png',
    '/hero/2.png',
    '/hero/3.png'
  ];

  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [vehicleCounts, setVehicleCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/vehicles');
        const data = await res.json();
        if (data.success) {
          const counts: Record<string, number> = {};
          data.data.forEach((v: any) => {
            counts[v.category] = (counts[v.category] || 0) + 1;
          });
          setVehicleCounts(counts);
        }
      } catch (e) {
        console.error("Failed to fetch vehicles", e);
      }
    };
    fetchVehicles();
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImageIndex((prevIndex) => (prevIndex + 1) % images.length);
    }, 3000);
    return () => clearInterval(timer);
  }, [images.length]);

  return (
    <div className="flex-1 w-full bg-background flex flex-col items-center">

      {/* Hero Section */}
      <section className="relative w-full overflow-hidden flex flex-col items-center justify-center py-24 lg:py-36 px-4">
        {/* Abstract Background Elements (Glassmorphism / Glows) */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-primary/20 blur-[120px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[300px] bg-secondary/30 blur-[100px] rounded-full pointer-events-none" />

        <div className="relative z-10 container max-w-5xl mx-auto flex flex-col items-center text-center space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-1000">
          <h1 className="text-5xl md:text-7xl font-black tracking-tight leading-tight">
            Find the perfect vehicle, <br />
            <span className="text-primary">anywhere in Sri Lanka.</span>
          </h1>

          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto font-medium">
            Search hundreds of verified rental shops, compare availability, and book your ride seamlessly. Built for adventure, business, and everything in between.
          </p>

          <div className="pt-8 flex flex-col sm:flex-row gap-4 items-center justify-center">
            <Link href="/vehicles" className="inline-flex items-center justify-center rounded-lg text-lg font-bold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-primary bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-10 shadow-lg hover:shadow-primary/25 hover:-translate-y-1">
              Find Vehicle
            </Link>
            <Link href="/sellers" className="inline-flex items-center justify-center rounded-lg text-lg font-bold ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background/50 backdrop-blur text-foreground hover:bg-accent hover:text-accent-foreground h-14 px-10 shadow-lg hover:-translate-y-1">
              Browse Sellers
            </Link>
          </div>
        </div>

        {/* Hero Visual Output Carousel */}
        <div className="relative z-10 mt-20 w-full max-w-5xl mx-auto h-[400px] md:h-[500px] bg-card/60 backdrop-blur-xl border border-secondary rounded-3xl overflow-hidden shadow-2xl flex items-center justify-center animate-in fade-in slide-in-from-bottom-24 duration-1200 delay-300 fill-mode-both">

          {images.map((imgSrc, idx) => (
            <img
              key={imgSrc}
              src={imgSrc}
              alt={`Hero Image ${idx + 1}`}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${idx === currentImageIndex ? 'opacity-100' : 'opacity-0'}`}
            />
          ))}

          <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-transparent pointer-events-none" />

          {/* Progress Indicators */}
          <div className="absolute bottom-6 flex gap-2 z-20">
            {images.map((_, i) => (
              <div
                key={i}
                className={`h-2 rounded-full transition-all duration-300 ${i === currentImageIndex ? 'w-8 bg-primary' : 'w-2 bg-white/50'}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Categories Row as requested */}
      <section className="w-full py-20 px-4 container mx-auto">
        <div className="flex flex-col items-center text-center space-y-4 mb-12">
          <h2 className="text-3xl font-black">Explore by Category</h2>
          <p className="text-muted-foreground">Find precisely what you need from our expansive multi-vendor fleet.</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-6 w-full max-w-6xl mx-auto">
          {CATEGORIES.map((cat, idx) => {
            const Icon = cat.icon;
            return (
              <Link href={`/vehicles?category=${cat.name}`} key={idx} className="group flex flex-col items-center justify-center p-8 rounded-2xl border bg-card/50 hover:bg-card transition-all duration-300 hover:shadow-xl hover:shadow-primary/10 hover:-translate-y-2 hover:border-primary/50 text-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300">
                  <Icon size={32} />
                </div>
                <div>
                  <h3 className="font-bold text-lg">{cat.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{vehicleCounts[cat.name] || 0} Available</p>
                </div>
              </Link>
            )
          })}
        </div>
      </section>

    </div>
  );
}

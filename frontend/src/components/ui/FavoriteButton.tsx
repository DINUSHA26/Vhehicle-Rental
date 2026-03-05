"use client";

import { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';

export default function FavoriteButton({ vehicleId, className = "absolute top-3 left-3 z-10" }: { vehicleId: string, className?: string }) {
    const [isFavorite, setIsFavorite] = useState(false);

    useEffect(() => {
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        setIsFavorite(favorites.includes(vehicleId));
    }, [vehicleId]);

    const toggleFavorite = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        let newFavorites;

        if (isFavorite) {
            newFavorites = favorites.filter((id: string) => id !== vehicleId);
        } else {
            newFavorites = [...favorites, vehicleId];
        }

        localStorage.setItem('favorites', JSON.stringify(newFavorites));
        setIsFavorite(!isFavorite);
    };

    return (
        <button
            onClick={toggleFavorite}
            className={`p-2 rounded-full bg-background/50 backdrop-blur border text-foreground/80 hover:text-primary hover:bg-background/80 transition shadow-sm group ${className}`}
            title={isFavorite ? "Remove from favorites" : "Add to favorites"}
        >
            <Heart size={18} className={`transition-all ${isFavorite ? 'fill-primary text-primary group-hover:fill-destructive group-hover:text-destructive' : 'fill-transparent'}`} />
        </button>
    );
}

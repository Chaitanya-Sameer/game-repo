"use client";

import React from "react";

interface ChunkyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'accent' | 'correct' | 'incorrect';
}

export function ChunkyButton({ className = "", variant = 'primary', children, ...props }: ChunkyButtonProps) {
    const baseStyles = "min-h-[80px] w-full rounded-2xl font-bold text-2xl transition-all duration-200 transform hover:scale-[1.03] active:scale-[0.97] touch-none flex items-center justify-center p-6 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none disabled:active:scale-100 disabled:hover:scale-100";

    const variants = {
        primary: "bg-white text-black shadow-[0_4px_20px_rgba(255,255,255,0.2)]",
        secondary: "glass-panel text-white hover:bg-white/10",
        accent: "bg-gradient-to-r from-[#00d2ff] to-[#3a7bd5] text-white shadow-[0_4px_20px_rgba(0,210,255,0.4)]",
        correct: "bg-gradient-to-r from-[#00ff87] to-[#00b09b] text-black shadow-[0_4px_20px_rgba(0,255,135,0.4)]",
        incorrect: "bg-gradient-to-r from-[#ff416c] to-[#ff4b2b] text-white shadow-[0_4px_20px_rgba(255,65,108,0.4)]",
    };

    return (
        <button className={`${baseStyles} ${variants[variant]} ${className}`} {...props}>
            {children}
        </button>
    );
}

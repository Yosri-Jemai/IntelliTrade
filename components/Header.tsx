// app/components/Header.tsx
import React from 'react';

export default function Header() {
    return (
        <div className="text-center mb-10">
            <h1 className="text-[28px] font-bold text-[#1a2b4c] mb-1.5">
                Trade Intelligence Platform
            </h1>
            <p className="text-sm text-[#7f8c8d]">
                Generate PDF reports and visual chart analysis from commodity trade data
            </p>
        </div>
    );
}
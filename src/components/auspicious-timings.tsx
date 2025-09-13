
'use client';

import { useMemo } from 'react';

interface AuspiciousTimingsProps {
  slots: {
    slot: string;
    planet: string;
    rating: number;
    notes: string;
  }[];
}

const StarRating = ({ rating }: { rating: number }) => {
  return (
    <div className="flex">
      {[...Array(5)].map((_, index) => (
        <i
          key={index}
          className={`ri-star-fill ${
            index < rating ? 'text-yellow-400' : 'text-muted-foreground'
          }`}
        ></i>
      ))}
    </div>
  );
};

const planetColors: {[key: string]: string} = {
    Sun: "text-red-400",
    Moon: "text-blue-300",
    Mars: "text-red-500",
    Mercury: "text-green-400",
    Jupiter: "text-yellow-400",
    Venus: "text-pink-400",
    Saturn: "text-gray-400",
    Unknown: "text-gray-400"
  };

export default function AuspiciousTimings({ slots }: AuspiciousTimingsProps) {

  return (
    <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
      <div className="flex items-center mb-4">
        <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center mr-3">
          <i className="ri-time-line text-green-400 text-lg"></i>
        </div>
        <h3 className="text-base font-semibold text-foreground">Auspicious Timings</h3>
      </div>
      
      <div className="space-y-3">
        {slots.map((timing, index) => (
          <div key={index} className="bg-muted/50 rounded-lg p-2">
            <div className="flex items-center justify-between mb-1">
                <div className='flex items-center'>
                    <div className="text-sm font-bold text-foreground mr-3">{timing.slot}</div>
                    <div className={`text-xs font-semibold px-2 py-0.5 rounded-full ${planetColors[timing.planet] || 'text-gray-400'} bg-opacity-10`}>
                        {timing.planet}
                    </div>
                </div>
                <StarRating rating={timing.rating} />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pl-1">{timing.notes}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

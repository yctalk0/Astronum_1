
'use client';

import { useMemo } from 'react';
import { generateAuspiciousTimings } from '@/lib/numerology';

interface AuspiciousTimingsProps {
  lifePathNumber: number;
  expressionNumber: number;
}

const StarRating = ({ rating }: { rating: number }) => {
    return (
        <div className="flex">
            {[...Array(5)].map((_, index) => (
                <i
                    key={index}
                    className={`ri-star-fill text-lg ${
                        index < rating ? 'text-yellow-400' : 'text-muted-foreground/30'
                    }`}
                ></i>
            ))}
        </div>
    );
};

export default function AuspiciousTimings({ lifePathNumber, expressionNumber }: AuspiciousTimingsProps) {
  const timings = useMemo(
    () => generateAuspiciousTimings(lifePathNumber, expressionNumber),
    [lifePathNumber, expressionNumber]
  );

  return (
    <div className="bg-card backdrop-blur-sm rounded-2xl p-4 mb-4 border border-border">
      <div className="flex items-center mb-4">
        <div className="w-8 h-8 bg-green-500/20 rounded-full flex items-center justify-center mr-3">
          <i className="ri-time-line text-green-400 text-lg"></i>
        </div>
        <h3 className="text-base font-semibold text-foreground">Auspicious Timings</h3>
      </div>
      
      <div className="space-y-3">
        {timings.map((timing, index) => (
          <div key={index} className="bg-muted/50 rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
                <div className='flex items-center'>
                    <div className="text-sm font-bold text-foreground mr-3">{timing.timeSlot}</div>
                    <div className={`text-xs font-semibold px-2 py-0.5 rounded-full ${timing.color} bg-opacity-10`}>
                        {timing.planet}
                    </div>
                </div>
                <StarRating rating={timing.rating} />
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed pl-1">{timing.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

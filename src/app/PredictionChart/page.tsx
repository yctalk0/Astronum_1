
'use client';

import { useState, useEffect } from 'react';
import { useTheme } from 'next-themes';

interface PredictionChartProps {
  predictions: {
    [key: string]: number;
  };
}

export default function PredictionChart({ predictions = {} }: PredictionChartProps) {
  const [rendered, setRendered] = useState(false);
  const { theme } = useTheme();

  useEffect(() => {
    // Ensure the animation runs on the client after the initial render
    const timer = setTimeout(() => setRendered(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const categories = [
    { key: 'Health', label: 'Health', color: '#10B981' }, // Green
    { key: 'Energy', label: 'Energy', color: '#EF4444' }, // Red
    { key: 'Money', label: 'Money', color: '#F59E0B' }, // Amber
    { key: 'Love', label: 'Love', color: '#EC4899' }, // Pink
    { key: 'Emotions', label: 'Emotions', color: '#3B82F6' }, // Blue
    { key: 'Intuition', label: 'Intuition', color: '#8B5CF6' }, // Purple
    { key: 'Mind', label: 'Mind', color: theme === 'dark' ? '#FFFFFF' : '#4F46E5' }, // White in dark, Indigo in light
    { key: 'Job', label: 'Job', color: '#808080' }, // Grey
    { key: 'Creativity', label: 'Creativity', color: 'linear-gradient(to right, #8B5CF6, #EC4899, #F59E0B)' } // Multicolor
  ];

  return (
    <div className="space-y-4">
      {categories.map((category) => {
        const originalPercentage = predictions[category.key] || 0;
        const displayPercentage = Math.max(5, originalPercentage); // Ensure a minimum of 5% for the bar width
        const isCreativity = category.key === 'Creativity';
        const barColor = isCreativity ? category.color : category.color;

        return (
          <div key={category.key} className="flex items-center">
            <div className="w-20 text-sm text-muted-foreground capitalize font-medium text-left">{category.label}</div>
            <div className="flex-1 mx-2">
              <div className="w-full bg-muted rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all ease-out"
                  style={{ 
                    width: rendered ? `${displayPercentage}%` : '0%',
                    background: barColor,
                    boxShadow: isCreativity ? '0 0 8px #EC489980' : `0 0 8px ${category.color}80`,
                    transitionDuration: '1700ms'
                  }}
                ></div>
              </div>
            </div>
            <div className="w-12 text-sm font-semibold text-foreground text-right">{originalPercentage}%</div>
          </div>
        );
      })}
    </div>
  );
}

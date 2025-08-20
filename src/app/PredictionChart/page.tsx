
'use client';

interface PredictionChartProps {
  predictions: {
    [key: string]: number;
  };
}

export default function PredictionChart({ predictions }: PredictionChartProps) {
  const categories = [
    { key: 'health', label: 'Health', color: '#10B981' }, // Green
    { key: 'energy', label: 'Energy', color: '#EF4444' }, // Red
    { key: 'money', label: 'Money', color: '#F59E0B' }, // Amber
    { key: 'love', label: 'Love', color: '#EC4899' }, // Pink
    { key: 'emotions', label: 'Emotions', color: '#3B82F6' }, // Blue
    { key: 'intuition', label: 'Intuition', color: '#6366F1' }, // Indigo
    { key: 'mind', label: 'Mind', color: '#8B5CF6' }, // Violet
    { key: 'job', label: 'Job', color: '#F97316' }, // Orange
    { key: 'creativity', label: 'Creativity', color: '#6B7280' } // Gray
  ];

  return (
    <div className="space-y-3">
      {categories.map((category) => {
        const percentage = predictions[category.key] || 0;
        return (
          <div key={category.key} className="flex items-center">
            <div className="w-20 text-sm text-muted-foreground capitalize font-medium text-left">{category.label}</div>
            <div className="flex-1 mx-2">
              <div className="w-full bg-muted rounded-full h-3.5">
                <div
                  className="h-3.5 rounded-full transition-all duration-700 ease-out"
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: category.color,
                    boxShadow: `0 0 10px ${category.color}80`
                  }}
                ></div>
              </div>
            </div>
            <div className="w-12 text-sm font-semibold text-foreground text-right">{percentage}%</div>
          </div>
        );
      })}
    </div>
  );
}

    
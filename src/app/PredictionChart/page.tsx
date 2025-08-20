
'use client';

interface PredictionChartProps {
  predictions: {
    [key: string]: number;
  };
}

export default function PredictionChart({ predictions }: PredictionChartProps) {
  const categories = [
    { key: 'health', label: 'Health', color: '#10B981' },
    { key: 'energy', label: 'Energy', color: '#3B82F6' },
    { key: 'money', label: 'Money', color: '#F59E0B' },
    { key: 'love', label: 'Love', color: '#EC4899' },
    { key: 'emotions', label: 'Emotions', color: '#8B5CF6' },
    { key: 'intuition', label: 'Intuition', color: '#6366F1' },
    { key: 'mind', label: 'Mind', color: '#14B8A6' },
    { key: 'job', label: 'Job', color: '#6B7280' },
    { key: 'creativity', label: 'Creativity', color: '#F97316' }
  ];

  return (
    <div className="space-y-4">
      {categories.map((category) => {
        const percentage = predictions[category.key];
        return (
          <div key={category.key} className="flex items-center">
            <div className="w-20 text-sm text-foreground capitalize font-medium text-left">{category.label}:</div>
            <div className="flex-1 mx-4">
              <div className="w-full bg-muted rounded-full h-3">
                <div
                  className="h-3 rounded-full transition-all duration-700 ease-out"
                  style={{ 
                    width: `${percentage}%`,
                    backgroundColor: category.color,
                    boxShadow: `0 0 8px ${category.color}60`
                  }}
                ></div>
              </div>
            </div>
            <div className="w-10 text-sm font-semibold text-foreground text-right">{percentage}%</div>
          </div>
        );
      })}
    </div>
  );
}

    
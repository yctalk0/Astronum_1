import React from "react";

export default function LuckyColorsPage() {
  const colors = [
    { name: "Green", className: "bg-green-500", textColor: "text-black" },
    { name: "Dark Blue", className: "bg-[#0f172a]", textColor: "text-white" },
    { name: "Black", className: "bg-black", textColor: "text-white" },
  ];

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-slate-900">
      <div className="w-full max-w-2xl">
        <h2 className="text-sm font-semibold text-yellow-300 mb-3">Lucky Colors Today</h2>

        <div className="flex items-center gap-6">
          {colors.map((c) => (
            <div key={c.name} className="flex items-center gap-3">
              {/* Visible filled circle */}
              <div
                className={`${c.className} w-8 h-8 rounded-full shadow-md border border-white/10`}
                aria-hidden
              />
              <span className="text-sm text-slate-200">{c.name}</span>
            </div>
          ))}
        </div>

        <p className="mt-4 text-sm text-slate-400">
          Wear or surround yourself with these colors for enhanced energy.
        </p>
      </div>
    </main>
  );
}

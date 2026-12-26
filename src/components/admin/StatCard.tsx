import React from "react";

interface StatCardProps {
  label: string;
  value: string | number;
  description: React.ReactNode;
  icon: React.ReactNode;
  iconBgClass?: string; // e.g. bg-green-50
  iconTextClass?: string; // e.g. text-green-600
  valueClass?: string; // e.g. text-[#0a2540]
}

export function StatCard({
  label,
  value,
  description,
  icon,
  iconBgClass = "bg-gray-50",
  iconTextClass = "text-gray-600",
  valueClass = "text-[#0a2540]",
}: StatCardProps) {
  return (
    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
      <div className="space-y-1">
        <span className="text-[10px] font-black tracking-widest text-gray-400 uppercase block">
          {label}
        </span>
        <p className={`text-2xl font-black font-mono ${valueClass}`}>{value}</p>
        <div className="text-[10px] block">{description}</div>
      </div>
      <div
        className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 ${iconBgClass} ${iconTextClass}`}
      >
        {icon}
      </div>
    </div>
  );
}

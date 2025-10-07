
import React from 'react';

interface StatCardProps {
  label: string;
  value: number;
}

export const StatCard: React.FC<StatCardProps> = ({ label, value }) => {
  return (
    <div className="bg-gray-700/50 p-4 rounded-lg text-center transition-colors">
      <p className="text-sm text-gray-400">{label}</p>
      <p className="text-2xl font-bold text-white">{value}</p>
    </div>
  );
};

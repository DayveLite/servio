'use client';

import { formatCurrency } from '@/lib/currency.utils';

/**
 * Balance Card Component
 * Displays a single balance metric
 */
export default function BalanceCard({
  title,
  amount,
  subtitle,
  icon,
  bgColor = 'bg-blue-600',
  accentColor = 'text-blue-600',
  onClick,
  clickable = false,
}) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-lg shadow p-6 ${clickable ? 'cursor-pointer hover:shadow-lg transition-shadow' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-gray-600 text-sm font-medium mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-gray-900">{formatCurrency(amount)}</h3>
          {subtitle && <p className="text-xs text-gray-500 mt-2">{subtitle}</p>}
        </div>

        {icon && (
          <div className={`${bgColor} text-white rounded-full p-3 flex-shrink-0`}>
            <span className="text-2xl">{icon}</span>
          </div>
        )}
      </div>

      {/* Status indicator */}
      <div className="mt-4 pt-4 border-t border-gray-200">
        <span className={`text-xs font-semibold ${accentColor}`}>
          {amount > 0 ? '✓ Active' : '○ Empty'}
        </span>
      </div>
    </div>
  );
}

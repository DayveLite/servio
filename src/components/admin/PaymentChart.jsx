'use client';

import { useState, useEffect } from 'react';
import { formatCurrency } from '@/lib/currency.utils';

/**
 * Payment Chart Component
 * Displays payment metrics in chart format
 */
export default function PaymentChart({ data = [] }) {
    const [chartData, setChartData] = useState([]);
    const [maxValue, setMaxValue] = useState(0);

    useEffect(() => {
        if (data && data.length > 0) {
            setChartData(data);
            const max = Math.max(...data.map((d) => d.value || 0));
            setMaxValue(max);
        }
    }, [data]);

    if (chartData.length === 0) {
        return (
            <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                No data available
            </div>
        );
    }

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-xl font-bold mb-6">Payment Trends</h3>

            <div className="space-y-4">
                {chartData.map((item) => {
                    const percentage = maxValue > 0 ? (item.value / maxValue) * 100 : 0;

                    return (
                        <div key={item.label}>
                            <div className="flex justify-between items-center mb-2">
                                <span className="text-sm font-medium text-gray-700">{item.label}</span>
                                <span className="text-sm font-bold text-gray-900">{formatCurrency(item.value)}</span>
                            </div>

                            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                                <div
                                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-full rounded-full transition-all duration-500"
                                    style={{ width: `${percentage}%` }}
                                ></div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Summary Stats */}
            <div className="mt-6 pt-6 border-t border-gray-200 grid grid-cols-2 gap-4">
                <div>
                    <p className="text-xs text-gray-500 uppercase">Total</p>
                    <p className="text-lg font-bold text-gray-900">
                        {formatCurrency(chartData.reduce((sum, d) => sum + (d.value || 0), 0))}
                    </p>
                </div>

                <div>
                    <p className="text-xs text-gray-500 uppercase">Average</p>
                    <p className="text-lg font-bold text-gray-900">
                        {chartData.length > 0
                            ? formatCurrency(
                                chartData.reduce((sum, d) => sum + (d.value || 0), 0) / chartData.length
                            )
                            : formatCurrency(0)}
                    </p>
                </div>
            </div>
        </div>
    );
}

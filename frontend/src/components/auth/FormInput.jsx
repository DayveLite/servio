'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

export const FormInput = ({
    label,
    name,
    type = 'text',
    placeholder,
    value,
    onChange,
    error,
    disabled = false,
    icon: Icon,
    showPasswordToggle = false,
}) => {
    const [showPassword, setShowPassword] = useState(false);

    const inputType =
        showPasswordToggle && showPassword
            ? 'text'
            : type;

    return (
        <div className="mb-4">
            {label && (
                <label
                    htmlFor={name}
                    className="block text-sm font-medium text-gray-700 mb-2"
                >
                    {label}
                </label>
            )}

            <div className="relative">
                {Icon && (
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                        <Icon size={18} />
                    </div>
                )}

                <input
                    id={name}
                    name={name}
                    type={inputType}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    disabled={disabled}
                    className={cn(
                        'w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2',
                        Icon ? 'pl-10' : '',
                        error
                            ? 'border-red-500 focus:ring-red-500'
                            : 'border-gray-300 focus:ring-blue-500',
                        disabled ? 'bg-gray-100 cursor-not-allowed' : 'bg-white'
                    )}
                />

                {showPasswordToggle && type === 'password' && (
                    <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                        {showPassword ? '🔓' : '🔒'}
                    </button>
                )}
            </div>

            {error && (
                <p className="mt-1 text-sm text-red-500">{error}</p>
            )}
        </div>
    );
};

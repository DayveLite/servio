'use client';

import { validatePassword } from '@/lib/utils';

export const PasswordStrength = ({ password }) => {
    const checks = validatePassword(password);

    const getColor = (check) => {
        if (!password) return 'bg-gray-300';
        return check ? 'bg-green-500' : 'bg-gray-300';
    };

    const getLevel = () => {
        const passedChecks = Object.values(checks).filter(Boolean).length;
        if (passedChecks === 0) return { text: 'No password', color: 'text-gray-500' };
        if (passedChecks === 1) return { text: 'Weak', color: 'text-red-500' };
        if (passedChecks === 2) return { text: 'Fair', color: 'text-orange-500' };
        if (passedChecks === 3) return { text: 'Good', color: 'text-yellow-500' };
        if (passedChecks === 4) return { text: 'Strong', color: 'text-lime-500' };
        return { text: 'Very Strong', color: 'text-green-500' };
    };

    const level = getLevel();

    return (
        <div className="mt-2 space-y-2">
            <div className="flex gap-1">
                <div className={`h-1 flex-1 rounded ${getColor(checks.length)}`} />
                <div className={`h-1 flex-1 rounded ${getColor(checks.uppercase && checks.lowercase)}`} />
                <div className={`h-1 flex-1 rounded ${getColor(checks.number)}`} />
                <div className={`h-1 flex-1 rounded ${getColor(checks.special)}`} />
            </div>

            <div className="text-xs space-y-1">
                <p className={level.color}>Strength: {level.text}</p>
                <ul className="text-gray-600">
                    <li className={checks.length ? 'text-green-600' : ''}>
                        {checks.length ? '✓' : '○'} At least 8 characters
                    </li>
                    <li className={checks.uppercase ? 'text-green-600' : ''}>
                        {checks.uppercase ? '✓' : '○'} Uppercase letter
                    </li>
                    <li className={checks.lowercase ? 'text-green-600' : ''}>
                        {checks.lowercase ? '✓' : '○'} Lowercase letter
                    </li>
                    <li className={checks.number ? 'text-green-600' : ''}>
                        {checks.number ? '✓' : '○'} Number
                    </li>
                    <li className={checks.special ? 'text-green-600' : ''}>
                        {checks.special ? '✓' : '○'} Special character
                    </li>
                </ul>
            </div>
        </div>
    );
};

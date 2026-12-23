// Avatar reutilizable: foto o inicial sobre un color estable por nombre,
// con indicador opcional de "en línea".

import type { JSX } from 'react';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps {
    /** URL de la foto de perfil; si falta, se muestra la inicial sobre un color. */
    src?: string;
    name?: string;
    size?: AvatarSize;
    online?: boolean;
    /** Color del ring del indicador "en línea" (debe combinar con el fondo detrás del avatar). */
    ringClass?: string;
    className?: string;
}

const COLORS = [
    'bg-indigo-600',
    'bg-sky-700',
    'bg-amber-700',
    'bg-emerald-700',
    'bg-teal-700',
    'bg-rose-700',
    'bg-stone-600',
];

const SIZES = {
    sm: 'w-9 h-9 text-sm',
    md: 'w-11 h-11 text-base',
    lg: 'w-12 h-12 text-lg',
    xl: 'w-24 h-24 text-3xl',
};

const DOT_SIZES = {
    sm: 'w-2.5 h-2.5',
    md: 'w-3 h-3',
    lg: 'w-3.5 h-3.5',
    xl: 'w-5 h-5',
};

const hash = (text: string): number => {
    let h = 0;
    for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
    return Math.abs(h);
};

export default function Avatar({ src, name = '', size = 'md', online = false, ringClass = 'ring-slate-900', className = '' }: AvatarProps): JSX.Element {
    const initial = (name || '?').trim().charAt(0).toUpperCase() || '?';
    // El módulo (%) de COLORS.length siempre cae dentro del array.
    const color = COLORS[hash(name || '?') % COLORS.length]!;

    return (
        <div className={`relative flex-shrink-0 ${SIZES[size]} ${className}`}>
            {src ? (
                <img src={src} alt={name} className="w-full h-full rounded-full object-cover" loading="lazy" />
            ) : (
                <div className={`w-full h-full rounded-full ${color} flex items-center justify-center font-semibold text-on-accent select-none`}>
                    {initial}
                </div>
            )}
            {online && (
                <span
                    className={`absolute bottom-0 right-0 ${DOT_SIZES[size]} rounded-full bg-emerald-400 ring-2 ${ringClass}`}
                    aria-label="En línea"
                />
            )}
        </div>
    );
}

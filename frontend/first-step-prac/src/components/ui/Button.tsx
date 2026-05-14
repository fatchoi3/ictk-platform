import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    loading?: boolean;
    variant?: 'primary' | 'secondary';
}

const Button = ({
    children,
    loading = false,
    variant = 'primary',
    disabled,
    className = '',
    ...props
}: ButtonProps) => {
    const base = 'w-full py-2.5 px-4 rounded-lg text-sm font-medium transition-all duration-200 flex items-center justify-center gap-2';

    const variants = {
        primary: 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 disabled:bg-blue-300',
        secondary: 'bg-gray-100 text-gray-700 hover:bg-gray-200 active:scale-95 disabled:opacity-50',
    };

    return(
        <button
            className={`${base} ${variants[variant]} ${className}`}
            disabled={disabled || loading}
            {...props}
        >
            {loading && (
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
            )}
            {children}
        </button>

    );
}

export default Button;

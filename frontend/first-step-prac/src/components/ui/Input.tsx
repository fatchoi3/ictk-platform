import type{ InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label : string;
    error? : string;
}

const Input = ({label, error, id, ...props}:InputProps) =>{
    return (
        <div>
            <label
                htmlFor={id}
                className="text-sm font-medium text-gray-700"           
            >
                {label}
            </label>
            <input
                id={id}
                className={`
                    w-full px-3 py-2.5 rouned-lg border text-sm
                    outline-none transition-all duration-200
                    placeholder:text-gray-400
                    ${error
                        ? 'border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100'
                        : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'
                    }
                `}
                {...props}
            />
            {error && (
                <p className='text-xs text-red-500 flex items-center gap-1'>
                    {error}
                </p>
            )}
        </div>
    );
};
export default Input;
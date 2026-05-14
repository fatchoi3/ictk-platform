interface BadgeProps {
  variant: 'success' | 'warning' | 'danger' | 'gray' | 'info';
  children: React.ReactNode;
  className?: string;
}

const variantStyle = {
  success: 'bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400',
  warning: 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
  danger:  'bg-red-50  text-red-700   dark:bg-red-900/30   dark:text-red-400',
  gray:    'bg-gray-100 text-gray-600 dark:bg-gray-800     dark:text-gray-400',
  info:    'bg-blue-50 text-blue-700  dark:bg-blue-900/30  dark:text-blue-400',
};

const Badge = ({ variant, children, className = '' }: BadgeProps )=> {
    return (
        <span className={`
            inline-flex items-center px-2 py-0.5
            text-xs font-medium rounded-md
            ${variantStyle[variant]} ${className}
        `}>
            {children}
        </span>
    );
}

export default Badge;
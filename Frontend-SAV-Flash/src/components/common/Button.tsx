import { ReactNode, MouseEvent } from 'react';

interface ButtonProps {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'sidebar' | 'accent' | 'info' | 'purple' | 'pink' | 'outline' | 'ghost' | 'gradient-blue' | 'gradient-green' | 'gradient-purple';
  size?: 'sm' | 'md' | 'lg';
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  loading?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  onClick?: (e?: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  title?: string;
  badge?: string | number;
}

const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  disabled = false,
  loading = false,
  icon,
  iconPosition = 'left',
  fullWidth = false,
  onClick,
  className = '',
  title,
  badge,
}: ButtonProps) => {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:transform-none disabled:hover:shadow-none group relative overflow-hidden';

  const variantClasses = {
    primary:
      'bg-accent-500 text-white hover:bg-accent-600 hover:shadow-lg hover:shadow-accent-500/25 hover:-translate-y-0.5 focus:ring-accent-500 shadow-sm border border-accent-400',
    secondary:
      'bg-graydark text-white hover:bg-boxdark hover:shadow-lg hover:shadow-gray-500/25 hover:-translate-y-0.5 focus:ring-graydark shadow-sm',
    success:
      'bg-success text-white hover:bg-green-700 hover:shadow-lg hover:shadow-success/25 hover:-translate-y-0.5 focus:ring-success shadow-sm border border-green-400',
    danger:
      'bg-danger text-white hover:bg-red-700 hover:shadow-lg hover:shadow-danger/25 hover:-translate-y-0.5 focus:ring-danger shadow-sm border border-red-400',
    warning:
      'bg-warning text-white hover:bg-amber-600 hover:shadow-lg hover:shadow-warning/25 hover:-translate-y-0.5 focus:ring-warning shadow-sm border border-amber-400',
    info:
      'bg-cyan-500 text-white hover:bg-cyan-600 hover:shadow-lg hover:shadow-cyan-500/25 hover:-translate-y-0.5 focus:ring-cyan-500 shadow-sm border border-cyan-400',
    purple:
      'bg-purple-500 text-white hover:bg-purple-600 hover:shadow-lg hover:shadow-purple-500/25 hover:-translate-y-0.5 focus:ring-purple-500 shadow-sm border border-purple-400',
    pink:
      'bg-pink-500 text-white hover:bg-pink-600 hover:shadow-lg hover:shadow-pink-500/25 hover:-translate-y-0.5 focus:ring-pink-500 shadow-sm border border-pink-400',
    sidebar:
      'bg-slate-700 text-gray-200 hover:bg-slate-600 hover:shadow-lg hover:shadow-slate-500/25 hover:-translate-y-0.5 focus:ring-slate-500 shadow-sm border border-slate-600',
    accent:
      'bg-accent-500 text-white hover:bg-accent-600 hover:shadow-lg hover:shadow-accent-500/25 hover:-translate-y-0.5 focus:ring-accent-500 shadow-sm border border-accent-400',
    'gradient-blue':
      'bg-gradient-to-r from-blue-500 to-cyan-500 text-white hover:from-blue-600 hover:to-cyan-600 hover:shadow-lg hover:shadow-blue-500/25 hover:-translate-y-0.5 focus:ring-blue-500 shadow-sm border border-blue-400',
    'gradient-green':
      'bg-gradient-to-r from-emerald-500 to-green-500 text-white hover:from-emerald-600 hover:to-green-600 hover:shadow-lg hover:shadow-emerald-500/25 hover:-translate-y-0.5 focus:ring-emerald-500 shadow-sm border border-emerald-400',
    'gradient-purple':
      'bg-gradient-to-r from-purple-500 to-indigo-500 text-white hover:from-purple-600 hover:to-indigo-600 hover:shadow-lg hover:shadow-purple-500/25 hover:-translate-y-0.5 focus:ring-purple-500 shadow-sm border border-purple-400',
    outline:
      'border-2 border-accent-500 bg-transparent text-accent-600 hover:bg-accent-50 hover:border-accent-600 hover:shadow-md hover:-translate-y-0.5 focus:ring-accent-500',
    ghost:
      'bg-transparent text-accent-600 hover:bg-accent-50 hover:shadow-md hover:-translate-y-0.5 focus:ring-accent-500',
  };

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const LoadingSpinner = () => (
    <svg
      className="h-4 w-4 animate-spin"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  );

  return (
    <div className="relative inline-block">
      <button
        type={type}
        disabled={disabled || loading}
        onClick={onClick}
        title={title}
        className={`
          ${baseClasses}
          ${variantClasses[variant]}
          ${sizeClasses[size]}
          ${fullWidth ? 'w-full' : ''}
          ${className}
        `}
      >
        {loading && <LoadingSpinner />}
        {!loading && icon && iconPosition === 'left' && icon}
        {children}
        {!loading && icon && iconPosition === 'right' && icon}
      </button>
      {badge && (
        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center shadow-lg">
          {typeof badge === 'number' && badge > 99 ? '99+' : badge}
        </span>
      )}
    </div>
  );
};

export default Button;

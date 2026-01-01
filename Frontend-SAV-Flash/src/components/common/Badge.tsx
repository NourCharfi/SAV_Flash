import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'primary' | 'success' | 'danger' | 'warning' | 'info' | 'secondary' | 'purple' | 'pink' | 'cyan' | 'orange';
  size?: 'sm' | 'md' | 'lg';
  rounded?: boolean;
  className?: string;
  dot?: boolean;
}

const Badge = ({
  children,
  variant = 'primary',
  size = 'md',
  rounded = false,
  className = '',
  dot = false,
}: BadgeProps) => {
  const baseClasses = 'inline-flex items-center font-medium transition-all duration-200';

  const variantClasses = {
    primary: 'bg-blue-100 text-blue-800 border-blue-200',
    success: 'bg-green-100 text-green-800 border-green-200',
    danger: 'bg-red-100 text-red-800 border-red-200',
    warning: 'bg-amber-100 text-amber-800 border-amber-200',
    info: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    secondary: 'bg-gray-100 text-gray-800 border-gray-200',
    purple: 'bg-purple-100 text-purple-800 border-purple-200',
    pink: 'bg-pink-100 text-pink-800 border-pink-200',
    cyan: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    orange: 'bg-orange-100 text-orange-800 border-orange-200',
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-1 text-sm',
    lg: 'px-3 py-1.5 text-base',
  };

  const roundedClass = rounded ? 'rounded-full' : 'rounded-lg';

  return (
    <span
      className={`
        ${baseClasses}
        ${variantClasses[variant]}
        ${sizeClasses[size]}
        ${roundedClass}
        border
        ${dot ? 'pl-1' : ''}
        ${className}
      `}
    >
      {dot && (
        <span className={`w-2 h-2 rounded-full mr-1.5 ${
          variant === 'success' ? 'bg-green-500' :
          variant === 'danger' ? 'bg-red-500' :
          variant === 'warning' ? 'bg-amber-500' :
          variant === 'info' ? 'bg-cyan-500' :
          variant === 'purple' ? 'bg-purple-500' :
          variant === 'pink' ? 'bg-pink-500' :
          variant === 'cyan' ? 'bg-cyan-500' :
          variant === 'orange' ? 'bg-orange-500' :
          'bg-blue-500'
        }`}></span>
      )}
      {children}
    </span>
  );
};

export default Badge;
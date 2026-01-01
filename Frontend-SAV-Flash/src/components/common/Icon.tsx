import { ReactNode } from 'react';

interface IconProps {
  children: ReactNode;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  color?: 'default' | 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'accent' | 'dark';
  className?: string;
  animated?: boolean;
}

const Icon = ({
  children,
  size = 'md',
  color = 'default',
  className = '',
  animated = false
}: IconProps) => {
  const sizeClasses = {
    xs: 'w-3 h-3',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
    xl: 'w-8 h-8',
  };

  const colorClasses = {
    default: 'text-accent-600',
    primary: 'text-accent-500',
    secondary: 'text-accent-700',
    success: 'text-green-600',
    danger: 'text-red-600',
    warning: 'text-amber-600',
    accent: 'text-accent-500',
    dark: 'text-accent-800',
  };

  const animationClasses = animated
    ? 'group-hover:scale-110 group-hover:rotate-3 transition-all duration-300'
    : '';

  return (
    <div className={`inline-flex items-center justify-center ${sizeClasses[size]} ${colorClasses[color]} ${animationClasses} ${className}`}>
      {children}
    </div>
  );
};

// Icônes prédéfinies courantes
export const Icons = {
  // Navigation
  Home: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
      </svg>
    </Icon>
  ),

  User: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
      </svg>
    </Icon>
  ),

  Settings: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    </Icon>
  ),

  // Actions
  Edit: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
      </svg>
    </Icon>
  ),

  Delete: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
      </svg>
    </Icon>
  ),

  Add: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
      </svg>
    </Icon>
  ),

  // États
  Check: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
      </svg>
    </Icon>
  ),

  CheckCircle: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </Icon>
  ),

  Close: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      </svg>
    </Icon>
  ),

  Exclamation: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
      </svg>
    </Icon>
  ),

  // Communication
  Mail: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    </Icon>
  ),

  Phone: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
      </svg>
    </Icon>
  ),

  // Localisation
  MapPin: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    </Icon>
  ),

  // Information
  Info: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </Icon>
  ),

  // Sécurité
  Lock: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
      </svg>
    </Icon>
  ),

  Key: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
      </svg>
    </Icon>
  ),

  Eye: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
      </svg>
    </Icon>
  ),

  EyeOff: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
      </svg>
    </Icon>
  ),

  Loading: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
      </svg>
    </Icon>
  ),

  // Navigation
  ChevronRight: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
      </svg>
    </Icon>
  ),

  ChevronLeft: ({ size = 'md', color = 'default', className = '', animated = false }: Omit<IconProps, 'children'>) => (
    <Icon size={size} color={color} className={className} animated={animated}>
      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
    </Icon>
  ),
};

export default Icon;
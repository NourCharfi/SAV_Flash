interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  text?: string;
  fullScreen?: boolean;
  variant?: 'logo' | 'spinner';
}

const LoadingSpinner = ({
  size = 'md',
  text = 'Chargement...',
  fullScreen = false,
  variant = 'logo'
}: LoadingSpinnerProps) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-12 h-12',
    lg: 'w-16 h-16',
  };

  const spinnerContent = variant === 'logo' ? (
    <img
      src="/logo.png"
      alt="SAV Flash Logo"
      className={`${sizeClasses[size]} object-contain animate-spin rounded-full`}
      style={{ animationDuration: '2s' }}
    />
  ) : (
    <div className={`${sizeClasses[size]} border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin`}></div>
  );

  const spinner = (
    <div className={`flex flex-col items-center justify-center gap-4 ${fullScreen ? 'min-h-screen' : 'p-8'}`}>
      <div className="relative">
        {spinnerContent}
      </div>
      {text && (
        <p className="text-sm font-medium text-bodydark2 animate-pulse">{text}</p>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/90 backdrop-blur-sm">
        {spinner}
      </div>
    );
  }

  return spinner;
};

export default LoadingSpinner;


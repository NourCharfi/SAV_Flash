import { ReactNode } from 'react';

interface CardProps {
  children: ReactNode;
  className?: string;
}

interface CardHeaderProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  className?: string;
  children?: ReactNode;
}

interface CardBodyProps {
  children: ReactNode;
  className?: string;
}

export const Card = ({ children, className = '' }: CardProps) => {
  return (
    <div className={`group relative overflow-hidden rounded-2xl border border-accent-200/50 bg-gradient-to-br from-white via-white to-accent-50/30 shadow-lg hover:shadow-2xl hover:shadow-accent-500/15 hover:border-accent-300/60 transition-all duration-500 hover:-translate-y-2 backdrop-blur-sm ${className}`}>
      {/* Effet de brillance au hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-accent-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 transform -skew-x-12 group-hover:animate-pulse"></div>

      {/* Contenu avec z-index pour être au-dessus de l'effet */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
};

export const CardHeader = ({ title, subtitle, action, className = '', children }: CardHeaderProps) => {
  // Si children est fourni, utiliser le contenu personnalisé
  if (children) {
    return (
      <div className={`border-b border-accent-200/40 bg-gradient-to-r from-accent-50/20 to-transparent px-8 py-6 backdrop-blur-sm ${className}`}>
        {children}
      </div>
    );
  }

  // Sinon, utiliser le format title/subtitle/action standard
  return (
    <div className={`flex items-center justify-between border-b border-accent-200/40 bg-gradient-to-r from-accent-50/20 to-transparent px-8 py-6 backdrop-blur-sm ${className}`}>
      <div>
        {title && <h3 className="text-xl font-bold text-accent-800 group-hover:text-accent-900 transition-colors duration-300">{title}</h3>}
        {subtitle && <p className="mt-1 text-sm text-accent-600 group-hover:text-accent-700 transition-colors duration-300">{subtitle}</p>}
      </div>
      {action && <div className="flex items-center gap-2">{action}</div>}
    </div>
  );
};

export const CardBody = ({ children, className = '' }: CardBodyProps) => {
  return (
    <div className={`px-8 py-6 text-accent-700 ${className}`}>
      {children}
    </div>
  );
};

export default Card;

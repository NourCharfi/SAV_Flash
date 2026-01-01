interface ErrorMessageProps {
  message: string;
  title?: string;
  icon?: boolean;
}

const ErrorMessage = ({ message, title = "Erreur", icon = true }: ErrorMessageProps) => {
  return (
    <div className="rounded-xl border border-red-200 bg-red-50 p-4 shadow-sm">
      <div className="flex items-start gap-3">
        {icon && (
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        )}
        <div className="flex-1">
          <h4 className="text-sm font-semibold text-red-800 mb-1">{title}</h4>
          <p className="text-sm text-red-700">{message}</p>
        </div>
      </div>
    </div>
  );
};

export default ErrorMessage;


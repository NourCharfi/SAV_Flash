import { format, parseISO } from 'date-fns';
import { fr } from 'date-fns/locale';

export const formatDate = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'dd/MM/yyyy', { locale: fr });
  } catch {
    return date.toString();
  }
};

export const formatDateTime = (date: string | Date): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, 'dd/MM/yyyy HH:mm', { locale: fr });
  } catch {
    return date.toString();
  }
};

export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
  }).format(amount);
};

export const formatTime = (time: string | Date): string => {
  try {
    if (typeof time === 'string') {
      // Si c'est déjà au format HH:mm ou HH:mm:ss
      if (time.includes(':')) {
        return time.split(':').slice(0, 2).join('h');
      }
      return time;
    }
    const dateObj = time;
    return format(dateObj, 'HH:mm', { locale: fr });
  } catch {
    return time.toString();
  }
};


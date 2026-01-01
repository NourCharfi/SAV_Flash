import { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { authApi } from '../../api/auth';

import Button from '../common/Button';
import { toast } from 'react-toastify';
import { ChangePasswordDto } from '../../types';
import { Icons } from '../common/Icon';

interface ChangePasswordFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

const ChangePasswordForm = ({ onSuccess, onCancel }: ChangePasswordFormProps) => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  const changePasswordMutation = useMutation({
    mutationFn: (data: ChangePasswordDto) => authApi.changePassword(data),
    onSuccess: () => {
      toast.success('Mot de passe changé avec succès');
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
      setErrors({});
      onSuccess?.();
    },
    onError: (error: any) => {
      if (error.response?.data?.errors) {
        const apiErrors = error.response.data.errors;
        const errorMap: Record<string, string> = {};
        apiErrors.forEach((err: string) => {
          if (err.toLowerCase().includes('actuel')) {
            errorMap.currentPassword = err;
          } else if (err.toLowerCase().includes('correspondent')) {
            errorMap.confirmPassword = err;
          } else {
            errorMap.general = err;
          }
        });
        setErrors(errorMap);
      } else {
        toast.error('Erreur lors du changement de mot de passe');
      }
    },
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const togglePasswordVisibility = (field: 'current' | 'new' | 'confirm') => {
    setShowPasswords(prev => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.currentPassword) {
      newErrors.currentPassword = 'Le mot de passe actuel est requis';
    }

    if (!formData.newPassword) {
      newErrors.newPassword = 'Le nouveau mot de passe est requis';
    } else if (formData.newPassword.length < 6) {
      newErrors.newPassword = 'Le mot de passe doit contenir au moins 6 caractères';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'La confirmation du mot de passe est requise';
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Les mots de passe ne correspondent pas';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    changePasswordMutation.mutate({
      currentPassword: formData.currentPassword,
      newPassword: formData.newPassword,
      confirmPassword: formData.confirmPassword,
    });
  };

  const getPasswordStrength = (password: string): { strength: number; label: string; color: string } => {
    let strength = 0;
    if (password.length >= 6) strength++;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return { strength, label: 'Faible', color: 'bg-red-500' };
    if (strength <= 4) return { strength, label: 'Moyen', color: 'bg-yellow-500' };
    return { strength, label: 'Fort', color: 'bg-green-500' };
  };

  const passwordStrength = getPasswordStrength(formData.newPassword);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {errors.general && (
        <div className="p-4 bg-gradient-to-r from-red-50 to-pink-50 border border-red-200 rounded-xl">
          <div className="flex items-center gap-2">
            <Icons.Exclamation className="w-5 h-5 text-red-600" />
            <p className="text-sm text-red-700 font-medium">{errors.general}</p>
          </div>
        </div>
      )}

      {/* Mot de passe actuel */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          <div className="flex items-center gap-2">
            <Icons.Lock className="w-4 h-4 text-indigo-600" />
            Mot de passe actuel
          </div>
        </label>
        <div className="relative">
          <input
            type={showPasswords.current ? 'text' : 'password'}
            name="currentPassword"
            value={formData.currentPassword}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 pl-12 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 transition-all duration-200 ${
              errors.currentPassword ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-indigo-300'
            }`}
            placeholder="Votre mot de passe actuel"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <Icons.Lock className="w-5 h-5 text-gray-400" />
          </div>
          <button
            type="button"
            onClick={() => togglePasswordVisibility('current')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPasswords.current ? (
              <Icons.EyeOff className="w-5 h-5" />
            ) : (
              <Icons.Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {errors.currentPassword && (
          <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
            <Icons.Exclamation className="w-4 h-4" />
            {errors.currentPassword}
          </p>
        )}
      </div>

      {/* Nouveau mot de passe */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          <div className="flex items-center gap-2">
            <Icons.Key className="w-4 h-4 text-emerald-600" />
            Nouveau mot de passe
          </div>
        </label>
        <div className="relative">
          <input
            type={showPasswords.new ? 'text' : 'password'}
            name="newPassword"
            value={formData.newPassword}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 pl-12 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-200 transition-all duration-200 ${
              errors.newPassword ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-emerald-300'
            }`}
            placeholder="Votre nouveau mot de passe"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <Icons.Key className="w-5 h-5 text-gray-400" />
          </div>
          <button
            type="button"
            onClick={() => togglePasswordVisibility('new')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPasswords.new ? (
              <Icons.EyeOff className="w-5 h-5" />
            ) : (
              <Icons.Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {formData.newPassword && (
          <div className="mt-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-gray-600">Force du mot de passe</span>
              <span className={`text-xs font-semibold ${
                passwordStrength.label === 'Faible' ? 'text-red-600' :
                passwordStrength.label === 'Moyen' ? 'text-yellow-600' : 'text-green-600'
              }`}>
                {passwordStrength.label}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${passwordStrength.color}`}
                style={{ width: `${(passwordStrength.strength / 6) * 100}%` }}
              ></div>
            </div>
          </div>
        )}
        {errors.newPassword && (
          <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
            <Icons.Exclamation className="w-4 h-4" />
            {errors.newPassword}
          </p>
        )}
      </div>

      {/* Confirmation du mot de passe */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-3">
          <div className="flex items-center gap-2">
            <Icons.CheckCircle className="w-4 h-4 text-blue-600" />
            Confirmer le nouveau mot de passe
          </div>
        </label>
        <div className="relative">
          <input
            type={showPasswords.confirm ? 'text' : 'password'}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleInputChange}
            className={`w-full px-4 py-3 pl-12 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-200 transition-all duration-200 ${
              errors.confirmPassword ? 'border-red-300 bg-red-50' : 'border-gray-200 bg-white hover:border-blue-300'
            }`}
            placeholder="Confirmer votre nouveau mot de passe"
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <Icons.CheckCircle className="w-5 h-5 text-gray-400" />
          </div>
          <button
            type="button"
            onClick={() => togglePasswordVisibility('confirm')}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          >
            {showPasswords.confirm ? (
              <Icons.EyeOff className="w-5 h-5" />
            ) : (
              <Icons.Eye className="w-5 h-5" />
            )}
          </button>
        </div>
        {errors.confirmPassword && (
          <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
            <Icons.Exclamation className="w-4 h-4" />
            {errors.confirmPassword}
          </p>
        )}
      </div>

      {/* Boutons d'action */}
      <div className="flex gap-4 pt-6 border-t border-gray-100">
        {onCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            className="flex-1 py-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-600 hover:to-rose-700 text-white font-semibold rounded-xl border-0"
          >
            <Icons.Close className="w-4 h-4 mr-2" />
            Annuler
          </Button>
        )}
        <Button
          type="submit"
          loading={changePasswordMutation.isPending}
          className={`flex-1 py-3 shadow-lg hover:shadow-xl transition-all duration-200 transform hover:scale-105 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold rounded-xl border-0 ${onCancel ? '' : 'w-full'}`}
        >
          {changePasswordMutation.isPending ? (
            <>
              <Icons.Loading className="w-4 h-4 mr-2 animate-spin" />
              Changement...
            </>
          ) : (
            <>
              <Icons.Check className="w-4 h-4 mr-2" />
              Changer le mot de passe
            </>
          )}
        </Button>
      </div>
    </form>
  );
};

export default ChangePasswordForm;
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { paymentsApi, Payment, PaymentStats } from '../../api/newFeatures';
import { formatDate, formatCurrency } from '../../utils/formatters';
import { toast } from 'react-toastify';
import PageHeader from '../../components/common/PageHeader';
import { Card, CardHeader, CardBody } from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatusBadge from '../../components/common/StatusBadge';
import { Icons } from '../../components/common/Icon';

const PaymentsManagementPage = () => {
  const queryClient = useQueryClient();
  const [showManualPayment, setShowManualPayment] = useState(false);
  const [manualPaymentData, setManualPaymentData] = useState({
    interventionId: '',
    clientId: '',
    montant: '',
    methode: 'Especes',
    description: '',
    numeroTransaction: '',
  });

  const { data: payments } = useQuery({
    queryKey: ['payments'],
    queryFn: async () => {
      const response = await paymentsApi.getAll();
      return response.data;
    },
  });

  const { data: stats } = useQuery({
    queryKey: ['payments', 'stats'],
    queryFn: async () => {
      const response = await paymentsApi.getStats();
      return response.data;
    },
  });

  const refundMutation = useMutation({
    mutationFn: (paymentId: number) => paymentsApi.refund(paymentId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payments', 'stats'] });
      toast.success('Remboursement effectué avec succès');
    },
    onError: () => {
      toast.error('Erreur lors du remboursement');
    },
  });

  const manualPaymentMutation = useMutation({
    mutationFn: async () => {
      const data = {
        interventionId: parseInt(manualPaymentData.interventionId),
        clientId: parseInt(manualPaymentData.clientId),
        montant: parseFloat(manualPaymentData.montant),
        methode: manualPaymentData.methode,
        description: manualPaymentData.description || undefined,
        numeroTransaction: manualPaymentData.numeroTransaction || undefined,
      };
      return paymentsApi.recordManualPayment(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['payments'] });
      queryClient.invalidateQueries({ queryKey: ['payments', 'stats'] });
      toast.success('Paiement manuel enregistré');
      setShowManualPayment(false);
      setManualPaymentData({
        interventionId: '',
        clientId: '',
        montant: '',
        methode: 'Especes',
        description: '',
        numeroTransaction: '',
      });
    },
    onError: () => {
      toast.error('Erreur lors de l\'enregistrement du paiement');
    },
  });

  const handleRefund = (payment: Payment) => {
    if (window.confirm(`Êtes-vous sûr de vouloir rembourser ${formatCurrency(payment.montant)} ?`)) {
      refundMutation.mutate(payment.id);
    }
  };


  const paymentStats = stats?.data as PaymentStats | undefined;
  const paymentsList = (payments?.data as Payment[]) || [];

  const getPaymentStatusBadge = (statut: string) => {
    return <StatusBadge status={statut} />;
  };

  return (
    <div className="mx-auto max-w-screen-2xl p-4 md:p-6 2xl:p-10">
      <PageHeader
        title="Gestion des Paiements"
        breadcrumb={[
          { label: 'Responsable', path: '/responsable' },
          { label: 'Paiements' }
        ]}
        subtitle="Suivi et gestion des paiements clients"
        icon={
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-lg shadow-green-200">
            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
            </svg>
          </div>
        }
       
      />

      {/* Statistiques */}
      {paymentStats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-green-500/10 via-green-400/5 to-green-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-green-100/50 group-hover:bg-green-200/50 transition-colors duration-300">
                  <Icons.Check size="lg" color="success" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-green-800">
                    {formatCurrency(paymentStats.totalRevenue || 0)}
                  </div>
                  <div className="text-sm text-green-600 font-medium">Revenu total</div>
                </div>
              </div>
              <div className="w-full bg-green-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-green-500 to-green-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: '85%' }}
                ></div>
              </div>
            </CardBody>
          </Card>

          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-accent-500/10 via-accent-400/5 to-accent-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-accent-100/50 group-hover:bg-accent-200/50 transition-colors duration-300">
                  <Icons.Add size="lg" color="accent" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-accent-800">
                    {formatCurrency(paymentStats.revenueThisMonth || 0)}
                  </div>
                  <div className="text-sm text-accent-600 font-medium">Ce mois</div>
                </div>
              </div>
              <div className="w-full bg-accent-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-accent-500 to-accent-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: '75%' }}
                ></div>
              </div>
            </CardBody>
          </Card>

          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-blue-400/5 to-blue-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-blue-100/50 group-hover:bg-blue-200/50 transition-colors duration-300">
                  <Icons.User size="lg" color="primary" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-blue-800">
                    {paymentStats.successfulPayments || 0}
                  </div>
                  <div className="text-sm text-blue-600 font-medium">Paiements réussis</div>
                </div>
              </div>
              <div className="w-full bg-blue-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-blue-500 to-blue-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${Math.min((paymentStats.successfulPayments || 0) / 10, 100)}%` }}
                ></div>
              </div>
            </CardBody>
          </Card>

          <Card className="group relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-amber-500/10 via-amber-400/5 to-amber-600/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            <CardBody className="relative z-10">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-xl bg-amber-100/50 group-hover:bg-amber-200/50 transition-colors duration-300">
                  <Icons.Settings size="lg" color="warning" />
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-amber-800">
                    {paymentStats.pendingPayments || 0}
                  </div>
                  <div className="text-sm text-amber-600 font-medium">En attente</div>
                </div>
              </div>
              <div className="w-full bg-amber-100 rounded-full h-2">
                <div
                  className="bg-gradient-to-r from-amber-500 to-amber-600 h-2 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${Math.min((paymentStats.pendingPayments || 0) / 5, 100)}%` }}
                ></div>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* Formulaire paiement manuel */}
      {showManualPayment && (
        <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300 mb-6">
          <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          <CardHeader className="relative">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-md">
                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900">Enregistrer un paiement manuel</h3>
            </div>
          </CardHeader>
          <CardBody className="relative">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label htmlFor="interventionId" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  </svg>
                  ID Intervention *
                </label>
                <input
                  id="interventionId"
                  type="number"
                  value={manualPaymentData.interventionId}
                  onChange={(e) => setManualPaymentData({ ...manualPaymentData, interventionId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gradient-to-r from-white to-gray-50 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 transition-all duration-200 text-gray-900 font-medium shadow-sm hover:shadow-md"
                  placeholder="Ex: 1"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="clientId" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  ID Client *
                </label>
                <input
                  id="clientId"
                  type="number"
                  value={manualPaymentData.clientId}
                  onChange={(e) => setManualPaymentData({ ...manualPaymentData, clientId: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gradient-to-r from-white to-gray-50 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/20 transition-all duration-200 text-gray-900 font-medium shadow-sm hover:shadow-md"
                  placeholder="Ex: 1"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="montant" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                  </svg>
                  Montant (€) *
                </label>
                <input
                  id="montant"
                  type="number"
                  step="0.01"
                  value={manualPaymentData.montant}
                  onChange={(e) => setManualPaymentData({ ...manualPaymentData, montant: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gradient-to-r from-white to-gray-50 focus:border-green-500 focus:ring-4 focus:ring-green-500/20 transition-all duration-200 text-gray-900 font-medium shadow-sm hover:shadow-md"
                  placeholder="Ex: 150.00"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="methode" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <svg className="w-4 h-4 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  Méthode de paiement *
                </label>
                <select
                  id="methode"
                  value={manualPaymentData.methode}
                  onChange={(e) => setManualPaymentData({ ...manualPaymentData, methode: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gradient-to-r from-white to-gray-50 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/20 transition-all duration-200 text-gray-900 font-medium shadow-sm hover:shadow-md"
                >
                  <option value="Especes">💵 Espèces</option>
                  <option value="Cheque">📝 Chèque</option>
                  <option value="Virement">🏦 Virement</option>
                  <option value="CarteBancaire">💳 Carte bancaire</option>
                </select>
              </div>
              <div className="space-y-2">
                <label htmlFor="numeroTransaction" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <svg className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                  </svg>
                  N° Transaction
                </label>
                <input
                  id="numeroTransaction"
                  type="text"
                  value={manualPaymentData.numeroTransaction}
                  onChange={(e) => setManualPaymentData({ ...manualPaymentData, numeroTransaction: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gradient-to-r from-white to-gray-50 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/20 transition-all duration-200 text-gray-900 font-medium shadow-sm hover:shadow-md"
                  placeholder="Optionnel"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="description" className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                  <svg className="w-4 h-4 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                  </svg>
                  Description
                </label>
                <input
                  id="description"
                  type="text"
                  value={manualPaymentData.description}
                  onChange={(e) => setManualPaymentData({ ...manualPaymentData, description: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border-2 border-gray-200 bg-gradient-to-r from-white to-gray-50 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/20 transition-all duration-200 text-gray-900 font-medium shadow-sm hover:shadow-md"
                  placeholder="Optionnel"
                />
              </div>
            </div>
            <div className="mt-8 flex gap-4 justify-end">
              <Button
                variant="outline"
                onClick={() => setShowManualPayment(false)}
                className="px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg border-2 border-gray-300 hover:border-gray-400"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  Annuler
                </div>
              </Button>
              <Button
                variant="primary"
                onClick={() => manualPaymentMutation.mutate()}
                disabled={manualPaymentMutation.isPending || !manualPaymentData.interventionId || !manualPaymentData.clientId || !manualPaymentData.montant}
                className="px-6 py-2.5 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg hover:shadow-xl bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 border-2 border-green-400"
              >
                <div className="flex items-center gap-2">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  {manualPaymentMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
                </div>
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Liste des paiements */}
      <Card className="group relative overflow-hidden bg-gradient-to-br from-white to-gray-50 border-0 shadow-lg hover:shadow-2xl transition-all duration-300">
        <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-emerald-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <CardHeader className="relative">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center shadow-md">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-gray-900">Historique des paiements</h3>
          </div>
        </CardHeader>
        <CardBody className="relative p-0">
          {paymentsList.length === 0 ? (
            <div className="p-12 text-center">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-gray-500 text-lg font-medium">Aucun paiement enregistré</p>
              <p className="text-gray-400 text-sm mt-1">Les paiements apparaîtront ici une fois enregistrés</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-50 to-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Intervention
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Montant
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Méthode
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Statut
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paymentsList.map((payment) => (
                    <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        #{payment.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
                            <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                            </svg>
                          </div>
                          Intervention #{payment.interventionId}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-green-700">
                        {formatCurrency(payment.montant)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          {payment.methode === 'Especes' && '💵'}
                          {payment.methode === 'Cheque' && '📝'}
                          {payment.methode === 'Virement' && '🏦'}
                          {payment.methode === 'CarteBancaire' && '💳'}
                          {payment.methode}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getPaymentStatusBadge(payment.statut)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">
                        {formatDate(payment.createdAt)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        {payment.statut === 'Reussi' && (
                          <Button
                            variant="danger"
                            size="sm"
                            onClick={() => handleRefund(payment)}
                            disabled={refundMutation.isPending}
                            className="px-3 py-1.5 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 shadow-md hover:shadow-lg bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 border border-red-400"
                          >
                            <div className="flex items-center gap-1">
                              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 15v-1a4 4 0 00-4-4H8m0 0l3 3m-3-3l3-3m9 14V5a2 2 0 00-2-2H6a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2z" />
                              </svg>
                              Rembourser
                            </div>
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};

export default PaymentsManagementPage;

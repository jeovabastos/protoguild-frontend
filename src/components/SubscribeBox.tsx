import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { fetchApi } from '../services/api';

interface Plan {
  id: 'monthly' | 'yearly';
  name: string;
  days: number;
  amount_cents: number;
}

const brl = (cents: number) =>
  (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export function SubscribeBox() {
  const { me, startCheckout, checkoutStatus } = useApp();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loadingPlan, setLoadingPlan] = useState<Plan['id'] | null>(null);

  useEffect(() => {
    if (!me) return;
    fetchApi('/billing/plans')
      .then(async (res) => {
        if (res.ok) setPlans((await res.json()) as Plan[]);
      })
      .catch(() => {});
  }, [me?.id]);

  // Visitante não vê; admin (permissão '*') não precisa assinar
  if (!me || me.permissions.includes('*')) return null;

  const expiresAt = me.subscriptionExpiresAt ? new Date(me.subscriptionExpiresAt) : null;
  const isActive = !!expiresAt && expiresAt > new Date();

  const handleClick = async (planId: Plan['id']) => {
    setLoadingPlan(planId);
    await startCheckout(planId); // redireciona para o Stripe em caso de sucesso
    setLoadingPlan(null);
  };

  return (
    <div className='subscribe_box' style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '0.5rem 0' }}>
      {isActive ? (
        <span>Membro até {expiresAt!.toLocaleDateString('pt-BR')}</span>
      ) : (
        <span>Assine para publicar e comentar</span>
      )}

      {checkoutStatus === 'waiting' && <span>Confirmando seu pagamento...</span>}
      {checkoutStatus === 'done' && <span>Pagamento confirmado!</span>}
      {checkoutStatus === 'cancelled' && <span>Pagamento cancelado.</span>}

      {plans.map((plan) => (
        <button
          key={plan.id}
          disabled={loadingPlan !== null || checkoutStatus === 'waiting'}
          onClick={() => handleClick(plan.id)}
        >
          {isActive ? 'Renovar' : 'Assinar'} {plan.id === 'monthly' ? 'mensal' : 'anual'} · {brl(plan.amount_cents)} (PIX)
        </button>
      ))}
    </div>
  );
}

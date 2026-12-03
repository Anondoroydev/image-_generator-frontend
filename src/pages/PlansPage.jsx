import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { paymentsApi } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function PlansPage() {
  const { user, refreshUser } = useAuth();
  const [searchParams] = useSearchParams();
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkoutPlan, setCheckoutPlan] = useState(null);
  const [pendingSessionId, setPendingSessionId] = useState('');
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(null);

  const confirmPayment = async (sessionId) => {
    setConfirmingPayment(true);
    setError('');

    try {
      const { data } = await paymentsApi.confirm(sessionId);
      if (data.data?.status === 'pending') {
        setPendingSessionId(sessionId);
        setNotice({
          type: 'info',
          message: data.message || 'Payment is still being processed.',
        });
        return;
      }

      const refreshResult = await refreshUser();
      setPendingSessionId('');
      setNotice({
        type: refreshResult.success ? 'success' : 'info',
        message: refreshResult.success
          ? 'Payment successful! Your credits and paid plan are now active.'
          : 'Payment confirmed. Refresh your workspace to update your balance.',
      });
    } catch (requestError) {
      setPendingSessionId(sessionId);
      setNotice({
        type: 'error',
        message: requestError.response?.data?.message || 'Payment confirmation is delayed. Please retry shortly.',
      });
    } finally {
      setConfirmingPayment(false);
    }
  };

  useEffect(() => {
    paymentsApi.listPlans()
      .then(({ data }) => setPlans(data.data))
      .catch((requestError) => {
        setError(requestError.response?.data?.message || 'Unable to load plans.');
      })
      .finally(() => setLoading(false));

    const paymentStatus = searchParams.get('payment');
    if (paymentStatus === 'success') {
      const sessionId = searchParams.get('session_id');
      if (sessionId) {
        confirmPayment(sessionId);
      } else {
        setNotice({
          type: 'error',
          message: 'Payment returned without a checkout reference. Contact support to verify it.',
        });
      }
    } else if (paymentStatus === 'fail') {
      setNotice({
        type: 'error',
        message: 'Payment did not complete. You can try again when you are ready.',
      });
    } else if (paymentStatus === 'cancel') {
      setNotice({
        type: 'info',
        message: 'Checkout was cancelled. No payment was completed.',
      });
    }
  }, []);

  const handleCheckout = async (planId) => {
    setCheckoutPlan(planId);
    setError('');

    try {
      const { data } = await paymentsApi.initiate(planId);
      if (!data.success || !data.redirectUrl) {
        throw new Error(data.message || 'Unable to start checkout.');
      }
      window.location.assign(data.redirectUrl);
    } catch (requestError) {
      setError(requestError.response?.data?.message || requestError.message || 'Unable to start checkout.');
      setCheckoutPlan(null);
    }
  };

  return (
    <main className="plans-page">
      <header className="plans-heading">
        <span className="eyebrow">AI SHORTS MEMBERSHIP</span>
        <h1>Make more than images.</h1>
        <p>Every plan includes credits for image generation and unlocks AI video creation while your subscription is active.</p>
      </header>

      {notice && (
        <div
          className={`toast ${notice.type === 'success' ? 'toast-success' : notice.type === 'info' ? 'toast-info' : 'toast-error'}`}
          role="status"
          aria-live="polite"
        >
          {notice.message}
        </div>
      )}
      {pendingSessionId && (
        <div className="payment-retry">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => confirmPayment(pendingSessionId)}
            disabled={confirmingPayment}
          >
            {confirmingPayment ? 'Checking payment…' : 'Check payment again'}
          </button>
        </div>
      )}
      {error && <div className="toast toast-error plans-error">{error}</div>}

      {user?.isPaid && (
        <section className="active-plan-card">
          <div>
            <span className="active-plan-label">CURRENT SUBSCRIPTION</span>
            <h2>{user.activeSubscription?.plan} plan</h2>
            <p>Video generation is unlocked until {new Date(user.activeSubscription.endDate).toLocaleDateString()}.</p>
          </div>
          <span className="active-status">Active</span>
        </section>
      )}

      {loading ? (
        <div className="plans-loading"><div className="spinner" /></div>
      ) : (
        <section className="plans-grid" aria-label="Subscription plans">
          {plans.map((plan) => {
            const isCurrentPlan = user?.isPaid && user.activeSubscription?.plan === plan.id;
            const isRecommended = plan.id === 'PRO';

            return (
              <article key={plan.id} className={`plan-card ${isRecommended ? 'plan-card-featured' : ''}`}>
                {isRecommended && <span className="plan-ribbon">POPULAR</span>}
                <span className="plan-name">{plan.name}</span>
                <div className="plan-price">
                  <span className="currency">৳</span>{plan.price}
                  <span className="plan-period">/ 30 days</span>
                </div>
                <p className="plan-description">A fresh set of credits for your next campaign.</p>
                <ul className="plan-features">
                  <li><strong>{plan.credits}</strong> generation credits</li>
                  <li>AI image generation</li>
                  <li>AI video generation unlocked</li>
                  <li>Active for 30 days</li>
                </ul>
                <button
                  type="button"
                  className={`btn ${isRecommended ? 'btn-primary' : 'btn-secondary'} plan-action`}
                  onClick={() => handleCheckout(plan.id)}
                  disabled={Boolean(checkoutPlan) || isCurrentPlan}
                >
                  {checkoutPlan === plan.id
                    ? 'Opening secure checkout…'
                    : isCurrentPlan
                      ? 'Current plan'
                      : user?.isPaid
                        ? 'Change plan'
                        : 'Choose plan'}
                </button>
              </article>
            );
          })}
        </section>
      )}

      <p className="plans-footnote">
        Payments are processed securely by Stripe. <Link to="/">Back to your workspace</Link>
      </p>
    </main>
  );
}

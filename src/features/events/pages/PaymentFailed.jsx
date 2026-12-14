import { useEffect, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { cancelPendingRegistration } from "@/services/eventService";
import { useAuth } from "@/hooks/useAuth";
import "@/features/events/styles/PaymentSuccess.css";

export default function PaymentFailed() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const eventId = params.get("eventId");
  const { token } = useAuth();
  const useEffectFunctionCalled = useRef(false);

  useEffect(() => {
    if (!sessionId || !token || useEffectFunctionCalled.current) return;
    useEffectFunctionCalled.current = true;
    cancelPendingRegistration(token, sessionId).catch(console.error);
  }, [sessionId, token]);

  return (
    <div className="payment-page payment-page--error">
      <section className="payment-page__card">
        <span
          className="payment-page__status-icon payment-page__status-icon--error"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none">
            <path d="m7 7 10 10M17 7 7 17" />
          </svg>
        </span>
        <p className="payment-page__eyebrow">Checkout incomplete</p>
        <h1>Payment not completed</h1>
        <p className="payment-page__message">
          Your payment was cancelled or failed. You haven’t been charged.
        </p>
        <div className="payment-page__receipt">
          <span className="payment-page__receipt-icon" aria-hidden="true">
            !
          </span>
          <p>
            You can return to the event and try registering again whenever
            you’re ready.
          </p>
        </div>
        <Link
          className="payment-page__action"
          to={eventId ? `/events/${eventId}` : "/events"}
        >
          {eventId ? "Try registering again" : "Back to events"}
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}

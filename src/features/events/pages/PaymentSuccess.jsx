import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { getPaymentStatus } from "@/services/eventService";
import { useAuth } from "@/hooks/useAuth";
import Loader from "@/components/common/Loader.jsx";
import "@/features/events/styles/PaymentSuccess.css";

const MAX_POLLS = 10;

export default function PaymentSuccess() {
  const [params] = useSearchParams();
  const sessionId = params.get("session_id");
  const { token } = useAuth();
  const [info, setInfo] = useState(null);
  const [state, setState] = useState("loading"); // loading | paid | refund | delayed | error

  useEffect(() => {
    if (!sessionId || !token) return;

    let cancelled = false;
    let polls = 0;

    const check = async () => {
      try {
        const { data } = await getPaymentStatus(token, sessionId);
        
        if (cancelled) return;

        setInfo(data);

        if (data.paymentStatus === "paid") return setState("paid");
        if (data.paymentStatus === "failed") return setState("refund");
        if (++polls >= MAX_POLLS) return setState("delayed");
        setTimeout(check, 2000);
      } catch {
        if (!cancelled) setState("error");
      }
    };

    check();
    return () => {
      cancelled = true;
    };
  }, [sessionId, token]);

  const status = !sessionId ? "error" : state;

  if (status === "loading") {
    return (
      <div className="payment-page payment-page--loading">
        <section className="payment-page__card">
          <span
            className="payment-page__status-icon payment-page__status-icon--loading"
            aria-hidden="true"
          >
            <span />
          </span>
          <p className="payment-page__eyebrow">Secure checkout</p>
          <h1>Confirming your payment</h1>
          <p className="payment-page__message">
            Your payment is being verified. Please keep this page open.
          </p>
          <Loader
            className="loader--page"
            label="Confirming your payment. Please don't close this page."
          />
        </section>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="payment-page payment-page--error">
        <section className="payment-page__card">
          <span
            className="payment-page__status-icon payment-page__status-icon--error"
            aria-hidden="true"
          >
            !
          </span>
          <p className="payment-page__eyebrow">Payment status</p>
          <h1>We couldn’t verify your payment</h1>
          <p className="payment-page__message">
            If you were charged, please contact the event organizer.
          </p>
          <Link className="payment-page__action" to="/events">
            Back to events
          </Link>
        </section>
      </div>
    );
  }

  if (status === "delayed") {
    return (
      <div className="payment-page payment-page--delayed">
        <section className="payment-page__card">
          <span
            className="payment-page__status-icon payment-page__status-icon--delayed"
            aria-hidden="true"
          >
            <span />
          </span>
          <p className="payment-page__eyebrow">Payment received</p>
          <h1>Registration is processing</h1>
          <p className="payment-page__message">
            Your voucher will be emailed to{" "}
            <strong>{info?.email}</strong> shortly.
          </p>
          <Link className="payment-page__action" to="/events">
            Back to events
          </Link>
        </section>
      </div>
    );
  }

  if (status === "refund") {
    return (
      <div className="payment-page payment-page--delayed">
        <section className="payment-page__card">
          <p className="payment-page__eyebrow">Registration unavailable</p>
          <h1>A refund has been initiated</h1>
          <p className="payment-page__message">
            The event reached capacity before your registration could be
            completed. The payment was sent for refund; your bank may take
            additional time to process it.
          </p>
          <Link className="payment-page__action" to="/events">
            Back to events
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="payment-page payment-page--success">
      <section className="payment-page__card">
        <span
          className="payment-page__status-icon payment-page__status-icon--success"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 24" fill="none">
            <path d="m6 12.5 4 4 8-9" />
          </svg>
        </span>
        <p className="payment-page__eyebrow">You’re all set</p>
        <h1>Payment successful</h1>
        <p className="payment-page__message">
          You’re registered for <strong>{info.eventTitle}</strong>.
        </p>
        <div className="payment-page__receipt">
          <span className="payment-page__receipt-icon" aria-hidden="true">✦</span>
          <p>
            Your voucher has been sent to <strong>{info.email}</strong>.
          </p>
        </div>
        <Link className="payment-page__action" to={`/events/${info.eventId}`}>
          View event
          <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}

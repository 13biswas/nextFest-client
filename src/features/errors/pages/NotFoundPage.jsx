import { Link } from "react-router-dom";
import "@/features/errors/styles/NotFoundPage.css";

export default function NotFoundPage() {
  return (
    <main className="not-found-page" aria-labelledby="not-found-title">
      <section className="not-found-page__content">
        <p className="not-found-page__eyebrow">Page not found</p>
        <h1 className="not-found-page__code" aria-hidden="true">
          404
        </h1>
        <h2 className="not-found-page__title" id="not-found-title">
          This page doesn't exist.
        </h2>
        <p className="not-found-page__message">
          The address may be incorrect, or the page may have moved.
        </p>
        <Link className="not-found-page__link" to="/events">
          Browse events
        </Link>
      </section>
    </main>
  );
}

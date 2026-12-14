import { Link } from "react-router-dom";
import "@/features/dashboard/styles/DashboardHomeButton.css";

export default function DashboardHomeButton() {
  return (
    <div className="dashboard-home-bar">
      <Link
        className="dashboard-home-button"
        to="/dashboard"
        aria-label="Back to dashboard"
        title="Back to dashboard"
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          width="22"
          height="22"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="square"
          strokeLinejoin="miter"
        >
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9v12h14V9M9 21v-7h6v7" />
        </svg>
      </Link>
    </div>
  );
}

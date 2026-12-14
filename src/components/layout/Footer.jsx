import { Link } from "react-router-dom";
import NextFestLogo from "@/components/common/NextFestLogo";
import "@/components/styles/Footer.css";

export default function Footer() {
  return (
    <footer className="site-footer">
      <Link className="site-footer__brand" to="/events">
        <NextFestLogo />
      </Link>

      <nav className="site-footer__nav" aria-label="Footer">
        <Link to="/events">Events</Link>
        <Link to="/groups">Groups</Link>
      </nav>

      <p className="site-footer__copyright">
        &copy; {new Date().getFullYear()} Copyright 2026 Shuvam Biswas. All
        Rights Reserved.
      </p>
    </footer>
  );
}

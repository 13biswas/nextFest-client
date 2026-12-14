import "@/components/styles/ProtectedFooter.css";

export default function ProtectedFooter() {
  return (
    <footer className="protected-footer">
      &copy; {new Date().getFullYear()} Copyright 2026 Shuvam Biswas. All Rights
      Reserved.
    </footer>
  );
}

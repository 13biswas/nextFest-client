import ProtectedRoute from "@/routes/ProtectedRoute.jsx";
import ProtectedFooter from "@/components/layout/ProtectedFooter.jsx";
import "@/components/styles/ProtectedPageLayout.css";

export default function ProtectedPageLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="protected-page-layout">
        <div className="protected-page-layout__content">{children}</div>
        <ProtectedFooter />
      </div>
    </ProtectedRoute>
  );
}

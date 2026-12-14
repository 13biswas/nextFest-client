import Footer from "@/components/layout/Footer.jsx";
import "@/components/styles/PublicPageLayout.css";

export default function PublicPageLayout({ children }) {
  return (
    <div className="public-page-layout">
      {children}
      <Footer />
    </div>
  );
}

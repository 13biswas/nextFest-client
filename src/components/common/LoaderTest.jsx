import { useEffect, useState } from "react";
import Button from "@/components/common/Button.jsx";
import Loader from "@/components/common/Loader.jsx";
import "@/styles/shared/LoaderTest.css";

export default function LoaderTest() {
  const [showPageLoader, setShowPageLoader] = useState(false);

  useEffect(() => {
    if (!showPageLoader) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setShowPageLoader(false);
    }, 30000);

    return () => window.clearTimeout(timeoutId);
  }, [showPageLoader]);

  return (
    <main className="loader-test">
      <h1>Loader preview</h1>
      <section className="loader-test__example">
        <h2>Inline loader</h2>
        <p>Preview the compact loader used inside buttons.</p>
        <Button type="button" disabled>
          <Loader className="loader--inline" label="Working..." />
        </Button>
      </section>

      <section className="loader-test__example">
        <h2>Full-page loader</h2>
        <p>Show the centered loader overlay for two seconds.</p>
        <Button
          type="button"
          disabled={showPageLoader}
          onClick={() => setShowPageLoader(true)}
        >
          Show full-page loader
        </Button>
      </section>

      {showPageLoader && (
        <Loader className="loader--page" label="Testing full-page loader..." />
      )}
    </main>
  );
}

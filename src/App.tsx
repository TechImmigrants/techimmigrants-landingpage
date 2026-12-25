import { BrowserRouter } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { PageError } from "./components/PageError";
import { resolveAppLocale } from "./routing/appLocale";
import { PageTitle } from "./routing/PageTitle";
import { ScrollToTop } from "./routing/ScrollToTop";

const EnglishRoutes = lazy(() => import("./english/EnglishRoutes"));
const PersianRoutes = lazy(() => import("./PersianRoutes"));

const App = () => {
  const locale = resolveAppLocale(window.location.pathname);
  const isPersian = locale === "fa";

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = isPersian ? "rtl" : "ltr";
  }, [isPersian, locale]);

  return (
    <BrowserRouter basename={isPersian ? "/fa" : undefined}>
      <PageTitle locale={locale} />
      <ScrollToTop />
      <PageError locale={locale}>
        <Suspense
          fallback={
            <div className="min-h-screen bg-background" role="status">
              <span className="sr-only">{isPersian ? "در حال باز شدن…" : "Loading Tech Immigrants"}</span>
            </div>
          }
        >
          {isPersian ? <PersianRoutes /> : <EnglishRoutes />}
        </Suspense>
      </PageError>
    </BrowserRouter>
  );
};

export default App;

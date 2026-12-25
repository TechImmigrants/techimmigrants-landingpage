import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import EnglishHomePage from "./EnglishHomePage";
import EnglishNotFound from "./EnglishNotFound";
import { siteLinks } from "./content/site";
import "./styles/index.css";

const GuestPage = lazy(() => import("@/guest/GuestPage"));
const JoinPage = lazy(() => import("@/join/JoinPage"));
const SurveyPage = lazy(() => import("@/member-survey/SurveyPage"));
const PartnersPage = lazy(() => import("@/partners/PartnersPage"));

export default function EnglishRoutes() {
  return (
    <Routes>
      <Route path="/en" element={<EnglishHomePage />} />
      {/* Only seen with `npm run dev`: the live site sends "/" to the Persian homepage. */}
      <Route path="/" element={<Navigate to={siteLinks.english} replace />} />
      <Route
        path="/en/join"
        element={
          <Suspense fallback={null}>
            <JoinPage locale="en" />
          </Suspense>
        }
      />
      <Route
        path="/en/guest"
        element={
          <Suspense fallback={null}>
            <GuestPage locale="en" />
          </Suspense>
        }
      />
      <Route
        path="/survey"
        element={
          <Suspense fallback={null}>
            <SurveyPage locale="en" />
          </Suspense>
        }
      />
      <Route
        path="/en/partners"
        element={
          <Suspense fallback={null}>
            <PartnersPage locale="en" />
          </Suspense>
        }
      />
      <Route path="*" element={<EnglishNotFound />} />
    </Routes>
  );
}

import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import EnglishHomePage from "./EnglishHomePage";
import EnglishNotFound from "./EnglishNotFound";
import "./styles/index.css";

const SurveyPage = lazy(() => import("@/member-survey/SurveyPage"));
const AudiencePage = lazy(() => import("@/member-survey/AudiencePage"));

export default function EnglishRoutes() {
  return (
    <Routes>
      <Route path="/" element={<EnglishHomePage />} />
      <Route
        path="/join"
        element={
          <Suspense fallback={null}>
            <SurveyPage locale="en" />
          </Suspense>
        }
      />
      <Route
        path="/audience"
        element={
          <Suspense fallback={null}>
            <AudiencePage />
          </Suspense>
        }
      />
      <Route path="*" element={<EnglishNotFound />} />
    </Routes>
  );
}

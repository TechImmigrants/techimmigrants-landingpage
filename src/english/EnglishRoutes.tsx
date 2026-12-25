import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import { Elsewhere } from "@/routing/Elsewhere";
import EnglishHomePage from "./EnglishHomePage";
import "./styles/index.css";

// Every address here is also in routing/pages.ts, except the last one.
const EnglishNotFound = lazy(() => import("./EnglishNotFound"));
const GuestPage = lazy(() => import("@/guest/GuestPage"));
const JoinPage = lazy(() => import("@/join/JoinPage"));
const PartnersPage = lazy(() => import("@/partners/PartnersPage"));
const SurveyPage = lazy(() => import("@/member-survey/SurveyPage"));

export default function EnglishRoutes() {
  return (
    <Routes>
      <Route path="/en" element={<EnglishHomePage />} />
      <Route path="/en/guest" element={<GuestPage locale="en" />} />
      <Route path="/en/join" element={<JoinPage locale="en" />} />
      <Route path="/en/partners" element={<PartnersPage locale="en" />} />
      <Route path="/survey" element={<SurveyPage locale="en" />} />
      <Route
        path="*"
        element={
          <Elsewhere>
            <EnglishNotFound />
          </Elsewhere>
        }
      />
    </Routes>
  );
}

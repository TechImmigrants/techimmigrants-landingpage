import { lazy } from "react";
import { Route, Routes } from "react-router-dom";
import Index from "./pages/Index";
import { Elsewhere } from "./routing/Elsewhere";

// Every address here is also in routing/pages.ts, except the last one.
const BlogPost = lazy(() => import("./pages/BlogPost"));
const Community = lazy(() => import("./pages/Community"));
const GuestPage = lazy(() => import("./guest/GuestPage"));
const JoinPage = lazy(() => import("./join/JoinPage"));
const LivesPage = lazy(() => import("./lives/LivesPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const PartnersPage = lazy(() => import("./partners/PartnersPage"));
const Resources = lazy(() => import("./pages/Resources"));
const ResumeChecklistPage = lazy(() => import("./resume-checklist/ResumeChecklistPage"));
const SurveyPage = lazy(() => import("./member-survey/SurveyPage"));
const WorkshopsPage = lazy(() => import("./workshops/WorkshopsPage"));

export default function PersianRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/lives" element={<LivesPage />} />
      <Route path="/resources" element={<Resources />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route path="/community" element={<Community />} />
      <Route path="/guest" element={<GuestPage locale="fa" />} />
      <Route path="/join" element={<JoinPage locale="fa" />} />
      <Route path="/survey" element={<SurveyPage locale="fa" />} />
      <Route path="/partners" element={<PartnersPage locale="fa" />} />
      <Route path="/resume-checklist" element={<ResumeChecklistPage />} />
      <Route path="/workshops" element={<WorkshopsPage />} />
      <Route
        path="*"
        element={
          <Elsewhere>
            <NotFound />
          </Elsewhere>
        }
      />
    </Routes>
  );
}

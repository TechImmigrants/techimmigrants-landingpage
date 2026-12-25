import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import Blog from "./pages/Blog";
import BlogPost from "./pages/BlogPost";
import Community from "./pages/Community";
import Index from "./pages/Index";
import Interviews from "./pages/Interviews";
import Mentors from "./pages/Mentors";
import NotFound from "./pages/NotFound";
import Projects from "./pages/Projects";
import Resources from "./pages/Resources";

const GuestPage = lazy(() => import("./guest/GuestPage"));
const JoinPage = lazy(() => import("./join/JoinPage"));
const LivesPage = lazy(() => import("./lives/LivesPage"));
const PartnersPage = lazy(() => import("./partners/PartnersPage"));
const ResumeChecklistPage = lazy(() => import("./resume-checklist/ResumeChecklistPage"));
const SurveyPage = lazy(() => import("./member-survey/SurveyPage"));
const WorkshopsPage = lazy(() => import("./workshops/WorkshopsPage"));
const ResumeWorkshopPage = lazy(() => import("./workshops/resume/ResumeWorkshopPage"));

export default function PersianRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Index />} />
      <Route path="/interviews" element={<Interviews />} />
      <Route
        path="/lives"
        element={
          <Suspense fallback={null}>
            <LivesPage />
          </Suspense>
        }
      />
      <Route path="/mentors" element={<Mentors />} />
      <Route path="/resources" element={<Resources />} />
      <Route path="/projects" element={<Projects />} />
      <Route path="/community" element={<Community />} />
      <Route path="/blog" element={<Blog />} />
      <Route path="/blog/:slug" element={<BlogPost />} />
      <Route
        path="/workshops"
        element={
          <Suspense fallback={null}>
            <WorkshopsPage />
          </Suspense>
        }
      />
      <Route
        path="/workshops/resume"
        element={
          <Suspense fallback={null}>
            <ResumeWorkshopPage />
          </Suspense>
        }
      />
      <Route
        path="/join"
        element={
          <Suspense fallback={null}>
            <JoinPage locale="fa" />
          </Suspense>
        }
      />
      <Route
        path="/guest"
        element={
          <Suspense fallback={null}>
            <GuestPage locale="fa" />
          </Suspense>
        }
      />
      <Route
        path="/resume-checklist"
        element={
          <Suspense fallback={null}>
            <ResumeChecklistPage />
          </Suspense>
        }
      />
      <Route
        path="/partners"
        element={
          <Suspense fallback={null}>
            <PartnersPage locale="fa" />
          </Suspense>
        }
      />
      <Route
        path="/survey"
        element={
          <Suspense fallback={null}>
            <SurveyPage locale="fa" />
          </Suspense>
        }
      />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

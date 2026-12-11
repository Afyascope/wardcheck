import { Suspense, lazy } from "react";
import { Switch, Route, Redirect, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { PageTracker } from "@/components/PageTracker";
import { NotFoundPage } from "@/components/NotFound";

import Home from "@/pages/Home";
import { FullPageLoader } from "@/components/ui/loaders";

const Search = lazy(() => import("@/pages/Search"));
const ReportedFacilities = lazy(() => import("@/pages/ReportedFacilities"));
const RegisteredFacilities = lazy(() => import("@/pages/RegisteredFacilities"));
const NoReportsFacilities = lazy(() => import("@/pages/NoReportsFacilities"));
const ReportsDirectory = lazy(() => import("@/pages/ReportsDirectory"));
const Facility = lazy(() => import("@/pages/Facility"));
const Report = lazy(() => import("@/pages/Report"));
const BlogPost = lazy(() => import("@/pages/BlogPost"));
const NewsPage = lazy(() =>
  import("@/pages/EditorialSection").then((module) => ({ default: module.NewsPage })),
);
const WorkforcePage = lazy(() =>
  import("@/pages/EditorialSection").then((module) => ({ default: module.WorkforcePage })),
);
const SalaryPage = lazy(() =>
  import("@/pages/EditorialSection").then((module) => ({ default: module.SalaryPage })),
);
const PolicyPage = lazy(() =>
  import("@/pages/EditorialSection").then((module) => ({ default: module.PolicyPage })),
);
const ResearchPage = lazy(() =>
  import("@/pages/EditorialSection").then((module) => ({ default: module.ResearchPage })),
);
const OpinionPage = lazy(() =>
  import("@/pages/EditorialSection").then((module) => ({ default: module.OpinionPage })),
);
const CareersPage = lazy(() =>
  import("@/pages/EditorialSection").then((module) => ({ default: module.CareersPage })),
);
const CategoryPage = lazy(() =>
  import("@/pages/EditorialSection").then((module) => ({ default: module.CategoryPage })),
);
const GuidesOverview = lazy(() => import("@/pages/GuidesOverview"));
const GuideList = lazy(() => import("@/pages/GuideList"));
const GuidePost = lazy(() => import("@/pages/GuidePost"));
const About = lazy(() => import("@/pages/About"));
const Privacy = lazy(() => import("@/pages/Privacy"));
const Terms = lazy(() => import("@/pages/Terms"));
const Contact = lazy(() => import("@/pages/Contact"));

const Login = lazy(() => import("@/pages/admin/Login"));
const AdminDashboard = lazy(() => import("@/pages/admin/Dashboard"));
const AdminHospitals = lazy(() => import("@/pages/admin/Hospitals"));
const AdminReports = lazy(() => import("@/pages/admin/Reports"));
const AdminNewReport = lazy(() => import("@/pages/admin/NewReport"));
const AdminImports = lazy(() => import("@/pages/admin/Imports"));

const queryClient = new QueryClient();
const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

function AdminRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return null;
  if (!isAuthenticated) return <Redirect to="/admin/login" />;

  return <Component />;
}

function AppRoutes() {
  return (
    <Suspense fallback={<FullPageLoader />}>
      <Switch>
      <Route path="/" component={Home} />
      <Route path="/search" component={Search} />
      <Route path="/reported-facilities" component={ReportedFacilities} />
      <Route path="/facilities" component={RegisteredFacilities} />
      <Route path="/no-reports" component={NoReportsFacilities} />
      <Route path="/reports" component={ReportsDirectory} />
      <Route path="/facility/:slug" component={Facility} />
      <Route path="/report" component={Report} />
      <Route path="/news" component={NewsPage} />
      <Route path="/news/:slug" component={BlogPost} />
      <Route path="/blog" component={NewsPage} />
      <Route path="/blog/:slug" component={BlogPost} />
      <Route path="/workforce" component={WorkforcePage} />
      <Route path="/salary" component={SalaryPage} />
      <Route path="/policy" component={PolicyPage} />
      <Route path="/research" component={ResearchPage} />
      <Route path="/opinion" component={OpinionPage} />
      <Route path="/careers" component={CareersPage} />
      <Route path="/category/:slug" component={CategoryPage} />
      <Route path="/guides" component={GuidesOverview} />
      <Route path="/guides/:type/:slug" component={GuidePost} />
      <Route path="/guides/:type" component={GuideList} />
      <Route path="/about" component={About} />
      <Route path="/privacy" component={Privacy} />
      <Route path="/terms" component={Terms} />
      <Route path="/contact" component={Contact} />

      <Route path="/admin/login" component={Login} />

      <Route path="/admin">
        <AdminRoute component={AdminDashboard} />
      </Route>
      <Route path="/admin/hospitals">
        <AdminRoute component={AdminHospitals} />
      </Route>
      <Route path="/admin/reports">
        <AdminRoute component={AdminReports} />
      </Route>
      <Route path="/admin/new-report">
        <AdminRoute component={AdminNewReport} />
      </Route>
      <Route path="/admin/imports">
        <AdminRoute component={AdminImports} />
      </Route>

        <Route>
          <NotFoundPage />
        </Route>
      </Switch>
    </Suspense>
  );
}

function App() {
  return (
    <WouterRouter base={basePath}>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <TooltipProvider>
            <PageTracker />
            <AppRoutes />
            <Toaster />
          </TooltipProvider>
        </QueryClientProvider>
      </AuthProvider>
    </WouterRouter>
  );
}

export default App;

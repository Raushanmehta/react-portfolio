import { BrowserRouter as Router, Routes, Route, Outlet } from "react-router-dom";
import "./App.css";
import { lazy, Suspense } from "react";
import Loader from "./components/loader/Loader";
import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import WelcomeSignatureModal from "./components/WelcomeSignatureModal";
import { ThemeProvider } from "./components/ui/theme-provider";
import { Toaster } from "./components/ui/sonner";
import ErrorPage from "./pages/error/ErrorPage";
import { AdminAuthProvider } from "./admin/AdminAuthContext";

const Home = lazy(() => import("./pages/Home"));
const Abouts = lazy(() => import("./pages/about/Abouts"));
const Contact = lazy(() => import("./pages/contact/Contact"));
const Project = lazy(() => import("./pages/project/Project"));
const ProjectView = lazy(() => import("./pages/project/ProjectView"));
const Articles = lazy(() => import("./pages/article/Articles"));

// Lazy-loaded Admin Dashboard (zero bundle cost for regular portfolio visitors)
const AdminLayout = lazy(() => import("./admin/components/AdminLayout"));
const AdminLogin = lazy(() => import("./admin/pages/AdminLogin"));
const AdminResetPassword = lazy(() => import("./admin/pages/AdminResetPassword"));
const AdminOverview = lazy(() => import("./admin/pages/AdminOverview"));
const AdminProjects = lazy(() => import("./admin/pages/AdminProjects"));
const AdminArticles = lazy(() => import("./admin/pages/AdminArticles"));
const AdminSkills = lazy(() => import("./admin/pages/AdminSkills"));
const AdminTimeline = lazy(() => import("./admin/pages/AdminTimeline"));
const AdminApplications = lazy(() => import("./admin/pages/AdminApplications"));
const AdminMessages = lazy(() => import("./admin/pages/AdminMessages"));
const AdminProfile = lazy(() => import("./admin/pages/AdminProfile"));
const AdminUpdateProfile = lazy(() => import("./admin/pages/AdminUpdateProfile"));
const AdminUpdatePassword = lazy(() => import("./admin/pages/AdminUpdatePassword"));
const AdminSettings = lazy(() => import("./admin/pages/AdminSettings"));

const PublicLayout = () => (
  <>
    <WelcomeSignatureModal />
    <Navbar />
    <Outlet />
    <Footer />
  </>
);

const AdminRoot = () => (
  <AdminAuthProvider>
    <Outlet />
  </AdminAuthProvider>
);

const App = () => {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <Loader />
          </div>
        }
      >
        <Router>
          <Routes>
            {/* Public Portfolio Routes */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/project/:id" element={<ProjectView />} />
              <Route path="/about/" element={<Abouts />} />
              <Route path="/project/" element={<Project />} />
              <Route path="/article/:slug" element={<Articles />} />
              <Route path="/contact/" element={<Contact />} />
              <Route path="*" element={<ErrorPage />} />
            </Route>

            {/* Password Reset Route (matches email link /password/reset/:token) */}
            <Route path="/password/reset/:token" element={<AdminRoot />}>
              <Route index element={<AdminResetPassword />} />
            </Route>

            {/* Admin Dashboard Routes */}
            <Route path="/admin" element={<AdminRoot />}>
              <Route path="login" element={<AdminLogin />} />
              <Route path="password/reset/:token" element={<AdminResetPassword />} />
              <Route element={<AdminLayout />}>
                <Route index element={<AdminOverview />} />
                <Route path="projects" element={<AdminProjects />} />
                <Route path="articles" element={<AdminArticles />} />
                <Route path="skills" element={<AdminSkills />} />
                <Route path="timeline" element={<AdminTimeline />} />
                <Route path="applications" element={<AdminApplications />} />
                <Route path="messages" element={<AdminMessages />} />
                <Route path="settings" element={<AdminProfile />} />
                <Route path="settings/profile" element={<AdminProfile />} />
                <Route path="settings/profile/update" element={<AdminUpdateProfile />} />
                <Route path="settings/password/update" element={<AdminUpdatePassword />} />
                <Route path="settings/cache" element={<AdminSettings />} />
              </Route>
            </Route>
          </Routes>
        </Router>
        <Toaster position="bottom-right" theme="dark" />
      </Suspense>
    </ThemeProvider>
  );
};

export default App;

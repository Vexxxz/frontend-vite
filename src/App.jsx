import React, { useMemo, useCallback, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { AuthProvider } from "./context/AuthContext";
import { useAuth } from "./hooks/useAuth";
import PageTransitions from "./components/PageTransition";
import LoadingTransition from "./components/LoadingTransition";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import VerificationGuard from "./components/VerifGuard";
import GuestRoute from "./components/GuestRoute";
import Register from "./pages/Register";
import Login from "./pages/Login";
import LandingPage from "./pages/LandingPage";
import HomePageUser from "./pages/Home";
import EditProfile from "./pages/EditProfile";
import MyDonations from "./pages/MyDonations";
import History from "./pages/History";
import ApprovalPage from "./pages/ApprovalPage";
import BrowseItems from "./pages/BrowseItems";
import ItemDetails from "./pages/ItemDetails";
import AddItems from "./pages/CreateItems";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import TermsAndConditions from "./pages/TermsAndCondition";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import AboutUs from "./pages/AboutUs";
import UserProfile from "./pages/UserProfile";
import EditItems from "./pages/EditItems";
import EmailVerification from "./pages/EmailVerif";
import PhoneVerification from "./pages/PhoneVerification";
import NotificationPage from "./pages/NotifPage";
import AdminVerifications from "./pages/admin/VerificationDashboard";
import RatingPage from "./pages/RatingPage";
import Wishlist from "./pages/Wishlist";

const HIDDEN_LAYOUT_PATHS = [
  "/sign-in",
  "/sign-up",
  "/forgot-password",
  "/reset-password",
  "/verify-email",
  "/verify-phone",
];

const MOTION_CONFIG = {
  initial: { y: -100 },
  animate: { y: 0 },
  exit: { y: -100 },
  transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
};

const TOASTER_CONFIG = {
  position: "top-right",
  toastOptions: {
    duration: 4000,
    success: { style: { background: "#10B981", color: "white" } },
    error: { style: { background: "#EF4444", color: "white" } },
  },
};

const ROUTE_CONFIG = {
  guest: [{ path: "/", component: LandingPage }],
  public: [
    { path: "/about", component: AboutUs },
    { path: "/browse", component: BrowseItems },
    { path: "/item/:id", component: ItemDetails },
    { path: "/user/:userId", component: UserProfile },
    { path: "/terms", component: TermsAndConditions },
    { path: "/privacy", component: PrivacyPolicy },
  ],
  auth: [
    { path: "/sign-in", component: Login },
    { path: "/sign-up", component: Register },
    { path: "/forgot-password", component: ForgotPassword },
    { path: "/reset-password", component: ResetPassword },
  ],
  verification: [
    { path: "/verify-email", component: EmailVerification },
    { path: "/verify-phone", component: PhoneVerification },
  ],
  protected: [
    { path: "/dashboard", component: HomePageUser },
    { path: "/home", component: HomePageUser },
    { path: "/edit-profile", component: EditProfile },
    { path: "/my-donations", component: MyDonations },
    { path: "/approvals", component: ApprovalPage },
    { path: "/history", component: History },
    { path: "/notifications", component: NotificationPage },
    { path: "/rate/:requestId", component: RatingPage },
    { path: "/wishlist", component: Wishlist },
  ],
  kyc: [
    { path: "/add-item", component: AddItems },
    { path: "/edit-item/:id", component: EditItems },
  ],
  admin: [{ path: "/admin/verifications", component: AdminVerifications }],
  redirects: [
    { from: "/create-item", to: "/add-item" },
    { from: "/edit-item", to: "/my-donations" },
    { from: "/register", to: "/sign-up" },
    { from: "/login", to: "/sign-in" },
  ],
};

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorId: null };
  }
  static getDerivedStateFromError(error) {
    const errorId = `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    return { hasError: true, error, errorId };
  }
  componentDidCatch(error, errorInfo) {
    console.error(
      "App Error:",
      {
        message:
          typeof error?.message === "string"
            ? error.message.slice(0, 200)
            : "Unknown error",
        stack:
          typeof error?.stack === "string"
            ? error.stack.slice(0, 500)
            : "No stack trace",
        errorId: this.state.errorId,
      },
      errorInfo,
    );
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="max-w-md mx-auto text-center p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-red-600 mb-4">
              Something went wrong
            </h2>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800">
              Refresh
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const NotFoundPage = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="max-w-md mx-auto text-center p-6">
      <h2 className="text-2xl font-bold text-gray-900 mb-4">
        Halaman Tidak Ditemukan
      </h2>
      <button
        onClick={() => window.history.back()}
        className="w-full px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 cursor-pointer">
        Kembali
      </button>
    </div>
  </div>
);

const PublicGuard = ({ children }) =>
  localStorage.getItem("token") || sessionStorage.getItem("token") ? (
    <Navigate to="/" replace />
  ) : (
    children
  );

const SecureRoute = ({ children, ...props }) => {
  const token =
    localStorage.getItem("token") || sessionStorage.getItem("token");
  const sanitizedProps = useMemo(() => {
    const safe = {};
    Object.keys(props).forEach(
      (k) =>
        (typeof props[k] === "boolean" || typeof props[k] === "string") &&
        (safe[k] = props[k]),
    );
    return safe;
  }, [props]);
  return !token ? (
    <Navigate to="/sign-in" replace />
  ) : (
    <VerificationGuard {...sanitizedProps}>{children}</VerificationGuard>
  );
};

const AnimatedRoutes = () => {
  const location = useLocation();
  const securePathValidation = useCallback(
    (p) =>
      typeof p === "string" &&
      /^\/[a-zA-Z0-9\-_/:]*$/.test(p) &&
      p.length < 100,
    [],
  );

  return (
    <PageTransitions>
      <Routes location={location} key={location.pathname}>
        {ROUTE_CONFIG.guest.map(
          (r) =>
            securePathValidation(r.path) && (
              <Route
                key={r.path}
                path={r.path}
                element={
                  <VerificationGuard requiresAuth={false} redirectIfAuth={true}>
                    <r.component />
                  </VerificationGuard>
                }
              />
            ),
        )}
        {ROUTE_CONFIG.public.map(
          (r) =>
            securePathValidation(r.path) && (
              <Route key={r.path} path={r.path} element={<r.component />} />
            ),
        )}
        {ROUTE_CONFIG.auth.map(
          (r) =>
            securePathValidation(r.path) && (
              <Route
                key={r.path}
                path={r.path}
                element={
                  <PublicGuard>
                    <GuestRoute>
                      <r.component />
                    </GuestRoute>
                  </PublicGuard>
                }
              />
            ),
        )}
        {ROUTE_CONFIG.verification.map(
          (r) =>
            securePathValidation(r.path) && (
              <Route key={r.path} path={r.path} element={<r.component />} />
            ),
        )}
        {ROUTE_CONFIG.protected.map(
          (r) =>
            securePathValidation(r.path) && (
              <Route
                key={r.path}
                path={r.path}
                element={
                  <SecureRoute>
                    <r.component />
                  </SecureRoute>
                }
              />
            ),
        )}
        {ROUTE_CONFIG.kyc.map(
          (r) =>
            securePathValidation(r.path) && (
              <Route
                key={r.path}
                path={r.path}
                element={
                  <SecureRoute requiresKYC={true}>
                    <r.component />
                  </SecureRoute>
                }
              />
            ),
        )}
        {ROUTE_CONFIG.admin.map(
          (r) =>
            securePathValidation(r.path) && (
              <Route
                key={r.path}
                path={r.path}
                element={
                  <SecureRoute requiresAdmin={true}>
                    <r.component />
                  </SecureRoute>
                }
              />
            ),
        )}
        {ROUTE_CONFIG.redirects.map((r) =>
          securePathValidation(r.from) && securePathValidation(r.to) ? (
            <Route
              key={r.from}
              path={r.from}
              element={<Navigate to={r.to} replace />}
            />
          ) : null,
        )}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </PageTransitions>
  );
};

const AppLayout = ({ children }) => {
  const { loading } = useAuth();
  const { pathname } = useLocation();
  const isHidden = HIDDEN_LAYOUT_PATHS.includes(pathname);
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return (
    <LoadingTransition isLoading={loading}>
      <div className="min-h-screen bg-gray-50">
        <AnimatePresence mode="wait">
          {!isHidden && (
            <motion.div key="navbar" {...MOTION_CONFIG}>
              <Navbar />
            </motion.div>
          )}
        </AnimatePresence>
        <main className={isHidden ? "" : "pt-16"}>{children}</main>
        <AnimatePresence mode="wait">
          {!isHidden && (
            <motion.div
              key="footer"
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              transition={MOTION_CONFIG.transition}>
              <Footer />
            </motion.div>
          )}
        </AnimatePresence>
        <Toaster {...TOASTER_CONFIG} />
      </div>
    </LoadingTransition>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <AppLayout>
            <AnimatedRoutes />
          </AppLayout>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

import React, { useMemo, useCallback } from "react";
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

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorId: null };
  }

  static getDerivedStateFromError(error) {
    const errorId = `error_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    return { hasError: true, error, errorId };
  }

  componentDidCatch(error, errorInfo) {
    const sanitizedError = {
      message:
        typeof error?.message === "string"
          ? error.message.slice(0, 200)
          : "Unknown error",
      stack:
        typeof error?.stack === "string"
          ? error.stack.slice(0, 500)
          : "No stack trace",
      errorId: this.state.errorId,
    };
    console.error("App Error:", sanitizedError, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="max-w-md mx-auto text-center p-6 bg-white rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-red-600 mb-4">
              Something went wrong
            </h2>
            <p className="text-gray-600 mb-6">Silakan refresh halaman</p>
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
      <p className="text-gray-600 mb-6">
        Halaman yang kamu cari tidak tersedia.
      </p>
      <div className="space-y-3">
        <button
          onClick={() => window.history.back()}
          className="w-full px-4 py-2 bg-green-700 text-white rounded-lg hover:bg-green-800 cursor-pointer">
          Kembali
        </button>
        <a
          href="/"
          className="block w-full px-4 py-2 border border-green-700 text-green-700 rounded-lg hover:bg-green-50">
          Ke Beranda
        </a>
      </div>
    </div>
  </div>
);

const SecureRoute = ({ children, ...props }) => {
  const sanitizedProps = useMemo(() => {
    const safe = {};
    Object.keys(props).forEach((key) => {
      if (typeof props[key] === "boolean" || typeof props[key] === "string") {
        safe[key] = props[key];
      }
    });
    return safe;
  }, [props]);

  return <VerificationGuard {...sanitizedProps}>{children}</VerificationGuard>;
};

const AnimatedRoutes = () => {
  const location = useLocation();

  const routeConfig = useMemo(() => {
    const guestRoutes = [
      { path: "/", component: LandingPage },
      { path: "/terms", component: TermsAndConditions },
      { path: "/privacy", component: PrivacyPolicy },
      { path: "/about", component: AboutUs },
    ];

    const publicRoutes = [
      { path: "/browse", component: BrowseItems },
      { path: "/item/:id", component: ItemDetails },
      { path: "/user/:userId", component: UserProfile },
    ];

    const authRoutes = [
      { path: "/sign-in", component: Login },
      { path: "/sign-up", component: Register },
      { path: "/forgot-password", component: ForgotPassword },
      { path: "/reset-password", component: ResetPassword },
    ];

    const verificationRoutes = [
      { path: "/verify-email", component: EmailVerification },
      { path: "/verify-phone", component: PhoneVerification },
    ];

    const protectedRoutes = [
      { path: "/dashboard", component: HomePageUser },
      { path: "/home", component: HomePageUser },
      { path: "/edit-profile", component: EditProfile },
      { path: "/my-donations", component: MyDonations },
      { path: "/approvals", component: ApprovalPage },
      { path: "/history", component: History },
      { path: "/notifications", component: NotificationPage },
      { path: "/rate/:requestId", component: RatingPage },
    ];

    const kycRoutes = [
      { path: "/add-item", component: AddItems },
      { path: "/edit-item/:id", component: EditItems },
    ];

    const adminRoutes = [
      { path: "/admin/verifications", component: AdminVerifications },
    ];

    const redirects = [
      { from: "/create-item", to: "/add-item" },
      { from: "/edit-item", to: "/my-donations" },
      { from: "/register", to: "/sign-up" },
      { from: "/login", to: "/sign-in" },
    ];

    return {
      guestRoutes,
      publicRoutes,
      authRoutes,
      verificationRoutes,
      protectedRoutes,
      kycRoutes,
      adminRoutes,
      redirects,
    };
  }, []);

  const securePathValidation = useCallback((path) => {
    const validPathPattern = /^\/[a-zA-Z0-9\-_/:]*$/;
    return (
      typeof path === "string" &&
      validPathPattern.test(path) &&
      path.length < 100
    );
  }, []);

  return (
    <PageTransitions>
      <Routes location={location} key={location.pathname}>
        {routeConfig.guestRoutes.map(({ path, component }) => {
          const RouteComponent = component;
          return (
            securePathValidation(path) && (
              <Route
                key={path}
                path={path}
                element={
                  <VerificationGuard requiresAuth={false} redirectIfAuth={true}>
                    <RouteComponent />
                  </VerificationGuard>
                }
              />
            )
          );
        })}

        {routeConfig.publicRoutes.map(({ path, component }) => {
          const RouteComponent = component;
          return (
            securePathValidation(path) && (
              <Route key={path} path={path} element={<RouteComponent />} />
            )
          );
        })}

        {routeConfig.authRoutes.map(({ path, component }) => {
          const RouteComponent = component;
          return (
            securePathValidation(path) && (
              <Route
                key={path}
                path={path}
                element={
                  <GuestRoute>
                    <RouteComponent />
                  </GuestRoute>
                }
              />
            )
          );
        })}

        {routeConfig.verificationRoutes.map(({ path, component }) => {
          const RouteComponent = component;
          return (
            securePathValidation(path) && (
              <Route key={path} path={path} element={<RouteComponent />} />
            )
          );
        })}

        {routeConfig.protectedRoutes.map(({ path, component }) => {
          const RouteComponent = component;
          return (
            securePathValidation(path) && (
              <Route
                key={path}
                path={path}
                element={
                  <SecureRoute>
                    <RouteComponent />
                  </SecureRoute>
                }
              />
            )
          );
        })}

        {routeConfig.kycRoutes.map(({ path, component }) => {
          const RouteComponent = component;
          return (
            securePathValidation(path) && (
              <Route
                key={path}
                path={path}
                element={
                  <SecureRoute requiresKYC={true}>
                    <RouteComponent />
                  </SecureRoute>
                }
              />
            )
          );
        })}

        {routeConfig.adminRoutes.map(({ path, component }) => {
          const RouteComponent = component;
          return (
            securePathValidation(path) && (
              <Route
                key={path}
                path={path}
                element={
                  <SecureRoute requiresAdmin={true}>
                    <RouteComponent />
                  </SecureRoute>
                }
              />
            )
          );
        })}

        {routeConfig.redirects.map(({ from, to }) =>
          securePathValidation(from) && securePathValidation(to) ? (
            <Route
              key={from}
              path={from}
              element={<Navigate to={to} replace />}
            />
          ) : null
        )}

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </PageTransitions>
  );
};

const AppLayout = ({ children }) => {
  const { loading } = useAuth();
  const location = useLocation();

  const hideNavbar = useMemo(
    () =>
      [
        "/sign-in",
        "/sign-up",
        "/forgot-password",
        "/reset-password",
        "/verify-email",
        "/verify-phone",
        "/",
      ].includes(location.pathname),
    [location.pathname]
  );

  const hideFooter = useMemo(
    () =>
      [
        "/sign-in",
        "/sign-up",
        "/forgot-password",
        "/reset-password",
        "/verify-email",
        "/verify-phone",
      ].includes(location.pathname),
    [location.pathname]
  );

  const motionConfig = useMemo(
    () => ({
      initial: { y: -100 },
      animate: { y: 0 },
      exit: { y: -100 },
      transition: { duration: 0.3, ease: [0.25, 0.1, 0.25, 1] },
    }),
    []
  );

  const toasterConfig = useMemo(
    () => ({
      position: "top-right",
      toastOptions: {
        duration: 4000,
        success: { style: { background: "#10B981", color: "white" } },
        error: { style: { background: "#EF4444", color: "white" } },
      },
    }),
    []
  );

  return (
    <LoadingTransition isLoading={loading}>
      <div className="min-h-screen bg-gray-50">
        <AnimatePresence mode="wait">
          {!hideNavbar && (
            <motion.div key="navbar" {...motionConfig}>
              <Navbar />
            </motion.div>
          )}
        </AnimatePresence>

        <main className={hideNavbar ? "" : "pt-16"}>{children}</main>

        <AnimatePresence mode="wait">
          {!hideFooter && (
            <motion.div
              key="footer"
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              transition={motionConfig.transition}>
              <Footer />
            </motion.div>
          )}
        </AnimatePresence>

        <Toaster {...toasterConfig} />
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

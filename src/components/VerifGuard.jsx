import React, { useEffect, useMemo, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function VerificationGuard({
  children,
  requiresKYC = false,
  requiresAdmin = false,
  requiresAuth = true,
  redirectIfAuth = false,
}) {
  const { user, loading, refreshUserData, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const sanitizeInput = useCallback((input, maxLength = 100) => {
    if (typeof input !== "string") return "";
    return input
      .slice(0, maxLength)
      .replace(/[<>"'&]/g, "")
      .trim();
  }, []);

  const validatePath = useCallback(
    (path) => {
      const sanitized = sanitizeInput(path, 50);
      return /^\/[a-zA-Z0-9\-_/]*$/.test(sanitized) ? sanitized : "/";
    },
    [sanitizeInput],
  );

  const secureNavigate = useCallback(
    (path, options = {}) => {
      const validPath = validatePath(path);
      const secureOptions = {
        replace: true,
        state: {
          from: validatePath(location.pathname),
          timestamp: Date.now(),
          ...options.state,
        },
      };
      navigate(validPath, secureOptions);
    },
    [navigate, location.pathname, validatePath],
  );

  const userValidation = useMemo(() => {
    if (!requiresAuth) return { valid: true, sanitized: null };
    if (!user || typeof user !== "object")
      return { valid: false, sanitized: null };

    const roleValue =
      typeof user.role === "string"
        ? sanitizeInput(user.role.toLowerCase())
        : "user";
    const statusValue =
      typeof user.status === "string"
        ? sanitizeInput(user.status.toLowerCase())
        : "pending";

    const sanitized = {
      role: roleValue || "user",
      email_verified: Boolean(
        user.email_verified === true ||
        user.email_verified === 1 ||
        user.email_verified === "1",
      ),
      phone_verified: Boolean(
        user.phone_verified === true ||
        user.phone_verified === 1 ||
        user.phone_verified === "1",
      ),
      status: statusValue || "pending",
      id: sanitizeInput(String(user.id || ""), 20),
      lastActivity: Date.now(),
    };

    return { valid: true, sanitized };
  }, [user, sanitizeInput, requiresAuth]);

  const forceUserRefresh = useCallback(async () => {
    if (!refreshUserData) return false;
    try {
      await refreshUserData();
      return true;
    } catch (error) {
      console.error("User refresh failed:", error);
      return false;
    }
  }, [refreshUserData]);

  useEffect(() => {
    if (loading) return;

    if (redirectIfAuth && isAuthenticated) {
      secureNavigate("/home");
      return;
    }

    if (redirectIfAuth && !isAuthenticated) return;

    if (requiresAuth && !isAuthenticated) {
      secureNavigate("/");
      return;
    }

    if (!requiresAuth) return;
    if (!userValidation.valid) return;

    const { sanitized: u } = userValidation;
    const currentPath = validatePath(location.pathname);
    const verificationPaths = ["/verify-email", "/verify-phone"];
    if (verificationPaths.includes(currentPath)) return;

    const handleRedirect = async () => {
      if (requiresAdmin && u.role !== "admin") {
        secureNavigate("/");
        return;
      }

      if (!requiresAdmin) {
        const needsRefresh = !u.email_verified || !u.phone_verified;
        if (needsRefresh && refreshUserData) {
          const refreshed = await forceUserRefresh();
          if (!refreshed) {
            console.warn("Failed to refresh user data, using cached data");
          }
        }

        if (!u.email_verified) {
          secureNavigate("/verify-email", {
            state: {
              from: currentPath,
              reason: "email_verification_required",
            },
          });
          return;
        }

        if (!u.phone_verified) {
          secureNavigate("/verify-phone", {
            state: {
              from: currentPath,
              reason: "phone_verification_required",
            },
          });
          return;
        }
      }
    };

    handleRedirect();
  }, [
    userValidation,
    loading,
    isAuthenticated,
    location.pathname,
    requiresAdmin,
    requiresAuth,
    redirectIfAuth,
    secureNavigate,
    validatePath,
    forceUserRefresh,
    refreshUserData,
  ]);

  const LoadingScreen = useMemo(
    () => (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-green-700 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    ),
    [],
  );

  const AccessDeniedScreen = useCallback(
    ({ role }) => (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center p-6 bg-white rounded-lg shadow-md">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.464 0L4.351 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-red-600 mb-4">
            Access Denied
          </h2>
          <p className="text-gray-600 mb-6">
            You need admin privileges to access this page.
          </p>
          <div className="space-y-3">
            <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-800">
                Current Role:{" "}
                <span className="font-medium capitalize">
                  {sanitizeInput(role, 20)}
                </span>
              </p>
            </div>
            <p className="text-sm text-gray-500">
              Contact administrator if you believe this is an error.
            </p>
          </div>
        </div>
      </div>
    ),
    [sanitizeInput],
  );

  const PendingScreen = useMemo(
    () => (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="max-w-md mx-auto text-center p-6 bg-white rounded-lg shadow-md">
          <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">⏳</span>
          </div>
          <h2 className="text-2xl font-bold text-yellow-600 mb-4">
            Account Review Pending
          </h2>
          <p className="text-gray-600 mb-6">
            Your account is being reviewed by admin. You can browse items but
            cannot make requests or donations yet.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-700">
              <strong>Processing time:</strong> 1-3 business days
            </p>
          </div>
        </div>
      </div>
    ),
    [],
  );

  if (loading) return LoadingScreen;
  if (redirectIfAuth && isAuthenticated) return null;
  if (redirectIfAuth && !isAuthenticated) return children;
  if (requiresAuth && !isAuthenticated) return null;
  if (!requiresAuth) return children;
  if (!userValidation.valid) return null;

  const { sanitized: u } = userValidation;
  const currentPath = validatePath(location.pathname);
  const verificationPaths = ["/verify-email", "/verify-phone"];

  if (requiresAdmin && u.role !== "admin")
    return <AccessDeniedScreen role={u.role} />;
  if (
    !requiresAdmin &&
    !u.email_verified &&
    !verificationPaths.includes(currentPath)
  )
    return null;
  if (
    !requiresAdmin &&
    u.email_verified &&
    !u.phone_verified &&
    currentPath !== "/verify-phone"
  )
    return null;
  if (requiresKYC && u.status !== "verified") return PendingScreen;

  return children;
}

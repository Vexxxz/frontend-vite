import React, {
  createContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import axios from "axios";

const AuthContext = createContext(null);

const getApiBaseUrl = () => {
  if (import.meta.env.PROD) {
    return (
      import.meta.env.VITE_API_URL_PRODUCTION ||
      "https://your-backend.railway.app"
    );
  }
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;

  if (typeof window !== "undefined") {
    const { protocol, hostname } = window.location;
    const isProductionHost =
      hostname.includes("vercel.app") ||
      hostname.includes("netlify.app") ||
      hostname.includes("herokuapp.com") ||
      hostname.includes("railway.app") ||
      (!hostname.includes("localhost") && !hostname.includes("127.0.0.1"));
    if (isProductionHost) return `${protocol}//${hostname}`;
    return `${protocol}//${hostname}:${
      import.meta.env.VITE_API_PORT || "5000"
    }`;
  }
  return "";
};

axios.defaults.baseURL = getApiBaseUrl();
axios.defaults.headers.common["Content-Type"] = "application/json";
axios.defaults.timeout = 30000;

let isInitializing = true;
let performanceMetrics = { totalRequests: 0, failedRequests: 0 };

const updatePerformanceMetrics = (success = true) => {
  performanceMetrics.totalRequests++;
  if (!success) performanceMetrics.failedRequests++;
};

const sanitizeInput = (input, maxLength = 200) => {
  if (typeof input !== "string") return "";
  return input.slice(0, maxLength).trim();
};

const secureStorage = {
  setItem: (key, value, useLocal = false) => {
    try {
      const storage = useLocal ? localStorage : sessionStorage;
      const sanitizedKey = sanitizeInput(key, 50);
      const sanitizedValue =
        typeof value === "string"
          ? sanitizeInput(value, 10000)
          : JSON.stringify(value);
      storage.setItem(sanitizedKey, sanitizedValue);
    } catch {
      console.warn("Storage operation failed");
    }
  },
  getItem: (key, useLocal = false) => {
    try {
      const storage = useLocal ? localStorage : sessionStorage;
      return storage.getItem(sanitizeInput(key, 50));
    } catch {
      return null;
    }
  },
  removeItem: (key, useLocal = false) => {
    try {
      const storage = useLocal ? localStorage : sessionStorage;
      storage.removeItem(sanitizeInput(key, 50));
    } catch {
      console.warn("Storage removal failed");
    }
  },
};

const convertMysqlBooleans = (user) => {
  if (!user || typeof user !== "object") return user;
  const booleanFields = [
    "email_verified",
    "phone_verified",
    "is_active",
    "is_admin",
  ];
  const converted = { ...user };
  booleanFields.forEach((field) => {
    if (field in converted) converted[field] = Boolean(converted[field]);
  });
  return converted;
};

axios.interceptors.request.use(
  (config) => {
    const token =
      secureStorage.getItem("token", true) || secureStorage.getItem("token");
    if (token && typeof token === "string" && token.length < 2000) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    const authEndpoints = [
      "/auth/login",
      "/auth/register",
      "/auth/forgot-password",
      "/auth/reset-password",
      "/auth/verify-email",
      "/auth/resend-verification",
    ];
    config.isAuthRequest = authEndpoints.some((endpoint) =>
      config.url?.includes(endpoint)
    );

    if (config.url?.includes("/upload") || config.data instanceof FormData) {
      config.timeout = 60000;
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

axios.interceptors.response.use(
  (response) => {
    updatePerformanceMetrics(true);
    return response;
  },
  (error) => {
    updatePerformanceMetrics(false);
    if (
      error.response?.status === 401 &&
      !error.config?.isAuthRequest &&
      !isInitializing
    ) {
      const currentPath = window.location.pathname;
      const authPages = [
        "/sign-in",
        "/sign-up",
        "/forgot-password",
        "/reset-password",
        "/verify-email",
      ];
      const publicPages = [
        "/",
        "/browse",
        "/terms",
        "/privacy",
        "/about",
        "/contact",
      ];
      const isProtectedPage =
        !authPages.includes(currentPath) &&
        !publicPages.includes(currentPath) &&
        !currentPath.startsWith("/item/") &&
        !currentPath.startsWith("/category/");

      if (isProtectedPage) {
        ["token", "user", "rememberMe"].forEach((item) => {
          secureStorage.removeItem(item, true);
          secureStorage.removeItem(item);
        });
        window.location.href = "/sign-in";
      }
    }
    return Promise.reject(error);
  }
);

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authError, setAuthError] = useState(null);
  const [sessionInfo, setSessionInfo] = useState({
    startTime: null,
    lastActivity: null,
    loginAttempts: 0,
    maxLoginAttempts: 5,
    sessionId: null,
    deviceInfo: null,
  });
  const [connectionStatus, setConnectionStatus] = useState("online");
  const [permissionCache, setPermissionCache] = useState({});
  const [securityFlags, setSecurityFlags] = useState({
    suspiciousActivity: false,
    multipleDevices: false,
    recentPasswordChange: false,
  });

  const processAvatarUrl = useCallback((avatarPath) => {
    if (!avatarPath || typeof avatarPath !== "string") return null;
    const sanitizedPath = sanitizeInput(avatarPath, 500);
    if (sanitizedPath.startsWith("http") || sanitizedPath.includes("/uploads/"))
      return sanitizedPath;
    return `/uploads/avatars/${sanitizedPath}`;
  }, []);

  const clearAuth = useCallback(() => {
    setUser(null);
    setIsAuthenticated(false);
    setAuthError(null);
    setSessionInfo({
      startTime: null,
      lastActivity: null,
      loginAttempts: 0,
      maxLoginAttempts: 5,
      sessionId: null,
      deviceInfo: null,
    });
    setPermissionCache({});
    setSecurityFlags({
      suspiciousActivity: false,
      multipleDevices: false,
      recentPasswordChange: false,
    });

    ["token", "user", "rememberMe", "sessionId"].forEach((item) => {
      secureStorage.removeItem(item, true);
      secureStorage.removeItem(item);
    });
    delete axios.defaults.headers.common["Authorization"];
  }, []);

  const logoutFunction = useCallback(() => {
    clearAuth();
    window.location.href = "/";
  }, [clearAuth]);

  const updateUserState = useCallback(
    (userData, token = null) => {
      const processedUser = convertMysqlBooleans(userData);
      if (processedUser.avatar)
        processedUser.avatar = processAvatarUrl(processedUser.avatar);

      setUser(processedUser);
      setIsAuthenticated(true);

      const rememberMe = secureStorage.getItem("rememberMe", true) === "true";
      secureStorage.setItem("user", JSON.stringify(processedUser), rememberMe);

      if (token) {
        secureStorage.setItem("token", token, rememberMe);
        axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
      }

      return processedUser;
    },
    [processAvatarUrl]
  );

  const verifyToken = useCallback(async () => {
    try {
      const response = await axios.get("/api/auth/me");
      const processedUser = updateUserState(response.data.user);
      setAuthError(null);
      return { success: true, user: processedUser };
    } catch {
      return { success: false, error: "Token verification failed" };
    }
  }, [updateUserState]);

  const login = useCallback(
    async (credentials, rememberMe = false) => {
      try {
        setAuthError(null);
        setSessionInfo((prev) => ({
          ...prev,
          loginAttempts: prev.loginAttempts + 1,
        }));

        if (sessionInfo.loginAttempts >= sessionInfo.maxLoginAttempts) {
          return {
            success: false,
            error: "Too many login attempts. Please try again later.",
          };
        }

        const sanitizedCredentials = {
          email: credentials.email.trim().toLowerCase(),
          password: credentials.password,
        };
        const response = await axios.post(
          "/api/auth/login",
          sanitizedCredentials
        );
        const {
          token,
          user: loggedUser,
          message,
          needsVerification,
        } = response.data;

        if (needsVerification) {
          return {
            success: true,
            needsVerification: true,
            message: message || "Email verification required",
            user: loggedUser,
          };
        }

        if (token && loggedUser) {
          secureStorage.setItem("rememberMe", rememberMe.toString(), true);
          if (rememberMe)
            secureStorage.setItem(
              "savedEmail",
              sanitizedCredentials.email,
              true
            );

          const processedUser = updateUserState(loggedUser, token);
          setSessionInfo((prev) => ({
            ...prev,
            startTime: Date.now(),
            lastActivity: Date.now(),
            loginAttempts: 0,
          }));

          return {
            success: true,
            token,
            user: processedUser,
            message: message || "Login successful",
          };
        }

        throw new Error(message || "Invalid response from server");
      } catch (loginError) {
        const errorMessages = {
          401: "Invalid email or password",
          403: "Account is pending verification or has been suspended",
          429: "Too many login attempts. Please try again later",
          NETWORK_ERROR: "Network error. Please check your connection",
        };

        const errorMessage =
          errorMessages[loginError.response?.status] ||
          errorMessages[loginError.code] ||
          loginError.response?.data?.error ||
          loginError.response?.data?.message ||
          "Login failed";

        setAuthError(sanitizeInput(errorMessage, 200));
        return { success: false, error: errorMessage };
      }
    },
    [sessionInfo.loginAttempts, sessionInfo.maxLoginAttempts, updateUserState]
  );

  const updateUser = useCallback(
    (updatedUserData) => {
      setUser((currentUser) => {
        const newUserData = convertMysqlBooleans({
          ...currentUser,
          ...updatedUserData,
        });
        if (newUserData.avatar)
          newUserData.avatar = processAvatarUrl(newUserData.avatar);

        const rememberMe = secureStorage.getItem("rememberMe", true) === "true";
        secureStorage.setItem("user", JSON.stringify(newUserData), rememberMe);
        return newUserData;
      });
    },
    [processAvatarUrl]
  );

  const refreshUserData = useCallback(async () => {
    try {
      const response = await axios.get("/api/auth/me");
      const processedUser = updateUserState(response.data.user);
      return { success: true, user: processedUser };
    } catch {
      return { success: false, error: "Failed to refresh user data" };
    }
  }, [updateUserState]);

  const authActions = useMemo(
    () => ({
      register: async (userData) => {
        try {
          setAuthError(null);
          const formData = new FormData();

          [
            "email",
            "password",
            "confirmPassword",
            "fullname",
            "gender",
            "identityNumber",
            "address",
          ].forEach((field) => {
            if (userData[field]) {
              formData.append(
                field,
                field === "dateOfBirth"
                  ? new Date(userData.dateOfBirth).toISOString().split("T")[0]
                  : userData[field]
              );
            }
          });

          if (!userData.ktpFile || !userData.selfieFile)
            throw new Error("KTP and Selfie files are required");

          formData.append("ktpUpload", userData.ktpFile);
          formData.append("selfieUpload", userData.selfieFile);

          const response = await axios.post("/api/auth/register", formData);
          const {
            token,
            user: newUser,
            message,
            requiresVerification,
          } = response.data;

          if (response.status === 200 || response.status === 201) {
            if (requiresVerification || !token) {
              return {
                success: true,
                needsVerification: true,
                message:
                  message ||
                  "Registration successful. Please check your email for verification.",
                email: userData.email,
              };
            }

            if (token && newUser) {
              updateUserState(newUser, token);
              setSessionInfo((prev) => ({
                ...prev,
                startTime: Date.now(),
                lastActivity: Date.now(),
                loginAttempts: 0,
              }));
              return {
                success: true,
                needsVerification: false,
                user: newUser,
                message: message || "Registration and login successful.",
              };
            }
          }

          throw new Error(message || "Registration failed");
        } catch (registerError) {
          const errorMessage =
            registerError.response?.status === 409 ||
            registerError.response?.data?.error?.includes("already")
              ? "Email sudah terdaftar. Silakan login atau lakukan verifikasi email jika belum."
              : registerError.response?.data?.error ||
                registerError.response?.data?.message ||
                registerError.message ||
                "Registration failed";

          setAuthError(sanitizeInput(errorMessage, 200));
          return {
            success: false,
            error: errorMessage,
            isEmailExists: registerError.response?.status === 409,
          };
        }
      },

      logout: logoutFunction,

      updateProfile: async (profileData) => {
        try {
          const config = {
            headers: {
              Authorization: `Bearer ${
                secureStorage.getItem("token", true) ||
                secureStorage.getItem("token")
              }`,
            },
            timeout: 60000,
          };

          if (!(profileData instanceof FormData))
            config.headers["Content-Type"] = "application/json";

          const response = await axios.put(
            "/api/users/profile",
            profileData,
            config
          );
          updateUser(response.data.user);
          return {
            success: true,
            user: response.data.user,
            message: response.data.message || "Profile updated successfully",
          };
        } catch (profileError) {
          return {
            success: false,
            error:
              profileError.response?.data?.error ||
              profileError.response?.data?.message ||
              "Failed to update profile",
          };
        }
      },

      changePassword: async (passwordData) => {
        try {
          const response = await axios.put("/api/auth/change-password", {
            currentpassword: passwordData.currentPassword,
            newpassword: passwordData.newPassword,
          });
          setSecurityFlags((prev) => ({ ...prev, recentPasswordChange: true }));
          return { success: true, message: response.data.message };
        } catch (passwordError) {
          return {
            success: false,
            error:
              passwordError.response?.data?.error ||
              "Failed to change password",
          };
        }
      },

      requestEmailVerification: async () => {
        try {
          const response = await axios.post("/api/auth/resend-verification");
          return { success: true, message: response.data.message };
        } catch (emailError) {
          return {
            success: false,
            error:
              emailError.response?.data?.error ||
              "Failed to send verification email",
          };
        }
      },

      forgotPassword: async (email) => {
        try {
          const response = await axios.post("/api/auth/forgot-password", {
            email: email.trim().toLowerCase(),
          });
          return { success: true, message: response.data.message };
        } catch (forgotError) {
          return {
            success: false,
            error:
              forgotError.response?.data?.error || "Failed to send reset email",
          };
        }
      },

      resetPassword: async (resetData) => {
        try {
          const response = await axios.post("/api/auth/reset-password", {
            token: resetData.token,
            password: resetData.password,
          });
          return { success: true, message: response.data.message };
        } catch (resetError) {
          return {
            success: false,
            error:
              resetError.response?.data?.error || "Failed to reset password",
          };
        }
      },

      deleteAccount: async (password) => {
        try {
          await axios.delete("/api/auth/delete-account", {
            data: { password },
          });
          clearAuth();
          return { success: true, message: "Account deleted successfully" };
        } catch (deleteError) {
          return {
            success: false,
            error:
              deleteError.response?.data?.error || "Failed to delete account",
          };
        }
      },
    }),
    [updateUserState, updateUser, clearAuth, logoutFunction]
  );

  const utilityFunctions = useMemo(
    () => ({
      checkPermission: (permission) => {
        if (!user || typeof permission !== "string") return false;
        if (permissionCache[permission] !== undefined)
          return permissionCache[permission];

        const permissions = {
          "user.read": true,
          "user.edit": true,
          "items.create": user.status === "verified",
          "items.edit": user.status === "verified",
          "items.delete": true,
          "admin.access": user.role === "admin",
          "admin.users": user.role === "admin",
          "admin.moderate": user.role === "admin",
          "profile.edit": true,
          "profile.delete": true,
          "donations.create": user.status === "verified",
          "donations.view": true,
        };

        const hasPermission = permissions[permission] || false;
        setPermissionCache((prev) => ({
          ...prev,
          [permission]: hasPermission,
        }));
        return hasPermission;
      },

      checkAuthStatus: () => {
        const tokenLocal = secureStorage.getItem("token", true);
        const tokenSession = secureStorage.getItem("token");
        const storedUserLocal = secureStorage.getItem("user", true);
        const storedUserSession = secureStorage.getItem("user");

        return {
          isAuthenticated: Boolean(
            (tokenLocal || tokenSession) &&
              (storedUserLocal || storedUserSession) &&
              user
          ),
          hasToken: Boolean(tokenLocal || tokenSession),
          hasUser: Boolean(user),
          isVerified: user?.status === "verified",
          isAdmin: user?.role === "admin",
          rememberMe: secureStorage.getItem("rememberMe", true) === "true",
          sessionDuration: sessionInfo.startTime
            ? Date.now() - sessionInfo.startTime
            : 0,
          lastActivity: sessionInfo.lastActivity,
          connectionStatus,
          securityFlags,
          performanceMetrics,
        };
      },

      getUserRole: () => user?.role || "user",
      isAdmin: () => user?.role === "admin",
      isVerified: () => user?.status === "verified",

      getUserStats: () => ({
        totalDonations: user?.totaldonations || 0,
        totalReceived: user?.totalreceived || 0,
        rating: user?.rating || 0,
        joinDate: user?.createdat || null,
        loginAttempts: sessionInfo.loginAttempts,
        sessionDuration: sessionInfo.startTime
          ? Date.now() - sessionInfo.startTime
          : 0,
        requestCount: performanceMetrics.totalRequests,
        failureRate:
          performanceMetrics.totalRequests > 0
            ? (
                (performanceMetrics.failedRequests /
                  performanceMetrics.totalRequests) *
                100
              ).toFixed(2)
            : 0,
      }),

      getSavedCredentials: () => {
        const savedEmail = secureStorage.getItem("savedEmail", true);
        const rememberMe = secureStorage.getItem("rememberMe", true) === "true";
        return rememberMe && savedEmail
          ? { email: savedEmail, password: "", rememberMe: true }
          : null;
      },

      formatUserDisplayName: (userData = user) => {
        if (!userData) return "Anonymous";
        return (
          userData.fullname || userData.username || userData.email || "User"
        );
      },

      getUserInitials: (userData = user) => {
        if (!userData) return "U";
        const name =
          userData.fullname || userData.username || userData.email || "User";
        return name
          .split(" ")
          .map((n) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);
      },

      getAuthHeaders: () => {
        const token =
          secureStorage.getItem("token", true) ||
          secureStorage.getItem("token");
        return token ? { Authorization: `Bearer ${token}` } : {};
      },

      isTokenValid: () => {
        const token =
          secureStorage.getItem("token", true) ||
          secureStorage.getItem("token");
        if (!token) return false;
        try {
          const payload = JSON.parse(atob(token.split(".")[1]));
          return payload.exp * 1000 > Date.now();
        } catch {
          return false;
        }
      },
    }),
    [user, permissionCache, sessionInfo, connectionStatus, securityFlags]
  );

  useEffect(() => {
    const initializeAuth = async () => {
      isInitializing = true;
      setLoading(true);

      try {
        const rememberMe = secureStorage.getItem("rememberMe", true) === "true";
        const token = rememberMe
          ? secureStorage.getItem("token", true)
          : secureStorage.getItem("token");
        const storedUser = rememberMe
          ? secureStorage.getItem("user", true)
          : secureStorage.getItem("user");

        if (token && storedUser) {
          try {
            const userData = JSON.parse(storedUser);
            updateUserState(userData, token);
            setSessionInfo((prev) => ({
              ...prev,
              startTime: Date.now(),
              lastActivity: Date.now(),
            }));
            verifyToken().catch(() => clearAuth());
          } catch {
            clearAuth();
          }
        }
      } catch {
        clearAuth();
      } finally {
        isInitializing = false;
        setLoading(false);
      }
    };

    const sessionId = `session_${Date.now()}_${Math.random()
      .toString(36)
      .substr(2, 9)}`;
    secureStorage.setItem("sessionId", sessionId);
    setSessionInfo((prev) => ({ ...prev, sessionId }));

    initializeAuth();
  }, [updateUserState, verifyToken, clearAuth]);

  useEffect(() => {
    const handleOnline = () => setConnectionStatus("online");
    const handleOffline = () => setConnectionStatus("offline");
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    let timeoutId;
    let lastActivityTime = Date.now();

    const updateLastActivity = () => {
      lastActivityTime = Date.now();
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => {
        setSessionInfo((prev) => ({ ...prev, lastActivity: lastActivityTime }));
      }, 5000);
    };

    [
      "mousedown",
      "mousemove",
      "keypress",
      "scroll",
      "touchstart",
      "click",
    ].forEach((event) => {
      document.addEventListener(event, updateLastActivity, { passive: true });
    });

    return () => {
      clearTimeout(timeoutId);
      [
        "mousedown",
        "mousemove",
        "keypress",
        "scroll",
        "touchstart",
        "click",
      ].forEach((event) => {
        document.removeEventListener(event, updateLastActivity);
      });
    };
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const deviceInfo = {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screenResolution: `${screen.width}x${screen.height}`,
    };
    setSessionInfo((prev) => ({ ...prev, deviceInfo }));
  }, [isAuthenticated]);

  useEffect(() => {
    const handleStorageSync = (event) => {
      if (event.storageArea !== localStorage) return;

      if (event.key === "token" && event.newValue && !isAuthenticated) {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            updateUserState(JSON.parse(storedUser), event.newValue);
            setSessionInfo((prev) => ({
              ...prev,
              startTime: Date.now(),
              lastActivity: Date.now(),
            }));
          } catch {
            console.warn("Cross-tab login sync failed");
          }
        }
      }

      if (event.key === "token" && !event.newValue && isAuthenticated)
        clearAuth();

      if (event.key === "user" && event.newValue && isAuthenticated) {
        try {
          setUser(convertMysqlBooleans(JSON.parse(event.newValue)));
        } catch {
          console.warn("Cross-tab user sync failed");
        }
      }
    };

    window.addEventListener("storage", handleStorageSync);
    return () => window.removeEventListener("storage", handleStorageSync);
  }, [isAuthenticated, updateUserState, clearAuth]);

  const value = useMemo(
    () => ({
      state: {
        user,
        loading,
        isAuthenticated,
        authError,
        sessionInfo,
        connectionStatus,
        securityFlags,
        performanceMetrics,
      },
      actions: {
        login,
        updateUser,
        refreshUserData,
        verifyToken,
        clearAuth,
        setAuthError,
        ...authActions,
        ...utilityFunctions,
      },
    }),
    [
      user,
      loading,
      isAuthenticated,
      authError,
      sessionInfo,
      connectionStatus,
      securityFlags,
      login,
      updateUser,
      refreshUserData,
      verifyToken,
      clearAuth,
      authActions,
      utilityFunctions,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { AuthProvider };
export default AuthContext;

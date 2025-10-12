import React, { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

const TokenValidator = ({ children }) => {
  const [searchParams] = useSearchParams();
  const [validating, setValidating] = useState(true);
  const [isValid, setIsValid] = useState(false);
  const navigate = useNavigate();

  const token = searchParams.get("token");

  useEffect(() => {
    const validateToken = async () => {
      if (!token) {
        navigate("/forgot-password");
        return;
      }

      try {
        const response = await fetch("/api/auth/verify-reset-token", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ token }),
        });

        const data = await response.json();

        if (data.success) {
          setIsValid(true);
        } else {
          navigate("/forgot-password?error=invalid-token");
        }
      } catch (error) {
        console.error("Token validation error:", error);
        navigate("/forgot-password?error=network-error");
      } finally {
        setValidating(false);
      }
    };

    validateToken();
  }, [token, navigate]);

  if (validating) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-green-700 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">
            Verifying Reset Link
          </h2>
          <p className="text-gray-500">
            Please wait while we validate your password reset request...
          </p>
        </div>
      </div>
    );
  }

  if (!isValid) {
    return null;
  }

  return children;
};

export default TokenValidator;

import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

export const PageTransition = () => {
  const location = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);

  useEffect(() => {
    setIsNavigating(true);
    const timer = setTimeout(() => setIsNavigating(false), 300);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  const getTransitionType = (pathname) => {
    if (pathname === "/") return "landing";
    if (
      ["/sign-in", "/sign-up", "/forgot-password", "/reset-password"].includes(
        pathname
      )
    )
      return "auth";
    if (pathname === "/home") return "home";
    if (pathname.startsWith("/item/")) return "detail";
    if (["/add-item", "/edit-item"].includes(pathname)) return "form";
    return "default";
  };

  return {
    isNavigating,
    transitionType: getTransitionType(location.pathname),
    location,
  };
};

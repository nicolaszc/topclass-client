// useIsMobile.ts (use client directive at the top if in App Router)
"use client";

import { useState, useEffect } from "react";

const useIsMobile = (breakpoint = 768) => {
  const [isMobile, setIsMobile] = useState(false); // Default to false for SSR safety

  useEffect(() => {
    const query = window.matchMedia(`(max-width: ${breakpoint - 1}px)`);
    const handleChange = () => {
      setIsMobile(query.matches);
    };

    handleChange(); // Set initial value
    if (typeof query.addEventListener === "function") {
      query.addEventListener("change", handleChange);
      return () => {
        query.removeEventListener("change", handleChange);
      };
    }

    query.addListener(handleChange);
    return () => {
      query.removeListener(handleChange);
    };
  }, [breakpoint]);

  return isMobile;
};

export default useIsMobile;

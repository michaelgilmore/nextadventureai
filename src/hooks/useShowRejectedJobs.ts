import { useCallback, useEffect, useState } from "react";

const SHOW_REJECTED_JOBS_KEY = "nextadventure:show-rejected-jobs";

export function useShowRejectedJobs() {
  const [showRejected, setShowRejected] = useState(false);

  useEffect(() => {
    try {
      setShowRejected(window.localStorage.getItem(SHOW_REJECTED_JOBS_KEY) === "true");
    } catch {
      // Storage can be unavailable in privacy-restricted browsers.
    }
  }, []);

  const updateShowRejected = useCallback((value: boolean) => {
    setShowRejected(value);
    try {
      window.localStorage.setItem(SHOW_REJECTED_JOBS_KEY, String(value));
    } catch {
      // Keep the in-memory setting working when storage is unavailable.
    }
  }, []);

  return [showRejected, updateShowRejected] as const;
}

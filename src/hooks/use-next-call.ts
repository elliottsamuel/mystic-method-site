import { useEffect, useState } from "react";
import { CALL_CHANGE_AT, getNextCall } from "@/lib/call-schedule";

/** Stable first render for hydration; refresh at the deadline and after backgrounding. */
export function useNextCall() {
  const [call, setCall] = useState(() => getNextCall(CALL_CHANGE_AT - 1));
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const update = () => {
      clearTimeout(timer);
      setCall(getNextCall());
      const remaining = CALL_CHANGE_AT - Date.now();
      if (remaining > 0) timer = setTimeout(update, Math.min(remaining, 2_147_483_647));
    };
    update();
    window.addEventListener("focus", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("focus", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return call;
}
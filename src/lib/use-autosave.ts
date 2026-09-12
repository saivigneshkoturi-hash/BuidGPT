import { useEffect, useRef } from "react";

export function useAutosave(
  payload: unknown,
  save: () => void,
  enabled: boolean,
  delay = 1600,
) {
  const skip = useRef(true);
  const saveRef = useRef(save);
  saveRef.current = save;

  useEffect(() => {
    if (!enabled) return;
    if (skip.current) {
      skip.current = false;
      return;
    }
    const id = window.setTimeout(() => saveRef.current(), delay);
    return () => window.clearTimeout(id);
  }, [payload, enabled, delay]);
}

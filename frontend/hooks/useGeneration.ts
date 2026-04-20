"use client";
import { useState, useEffect, useRef, useCallback } from "react";
import { api } from "@/lib/api";
import { GenerationStatus } from "@/lib/types";

export function useGeneration(applicationId: string | null) {
  const [status, setStatus] = useState<GenerationStatus | null>(null);
  const [isPolling, setIsPolling] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    setIsPolling(false);
  }, []);

  const poll = useCallback(async () => {
    if (!applicationId) return;
    try {
      const s = await api.applications.getStatus(applicationId);
      setStatus(s);
      if (s.status === "draft" || s.status === "reviewed" || s.status === "exported" || s.status === "error") {
        stopPolling();
      }
    } catch {
      // Silently continue polling on network errors
    }
  }, [applicationId, stopPolling]);

  const startPolling = useCallback(() => {
    if (!applicationId) return;
    setIsPolling(true);
    poll(); // immediate
    intervalRef.current = setInterval(poll, 2000);
  }, [applicationId, poll]);

  useEffect(() => {
    if (applicationId) {
      startPolling();
    }
    return stopPolling;
  }, [applicationId, startPolling, stopPolling]);

  const isComplete =
    status?.status === "draft" ||
    status?.status === "reviewed" ||
    status?.status === "exported";
  const isError = status?.status === "error";
  const progress =
    status ? Math.round((status.generation_step / status.total_steps) * 100) : 0;

  return { status, isPolling, isComplete, isError, progress, startPolling, stopPolling };
}

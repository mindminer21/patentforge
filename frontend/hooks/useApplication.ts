"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Application, Claim, Figure, ValidationReport, ClaimTreeNode } from "@/lib/types";

export function useApplication(id: string) {
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.applications.get(id);
      setApplication(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load application");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const updateSection = useCallback(
    async (section: string, content: string) => {
      const updated = await api.applications.updateSection(id, section, content);
      setApplication(updated);
      return updated;
    },
    [id]
  );

  const validate = useCallback(async (): Promise<ValidationReport> => {
    return api.applications.validate(id);
  }, [id]);

  const exportDocx = useCallback(async () => {
    const blob = await api.applications.exportDocx(id);
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `patent-application-${id.slice(0, 8)}.docx`;
    a.click();
    URL.revokeObjectURL(url);
  }, [id]);

  return { application, loading, error, refresh: fetch, updateSection, validate, exportDocx };
}

export function useClaims(applicationId: string) {
  const [claims, setClaims] = useState<Claim[]>([]);
  const [claimTree, setClaimTree] = useState<ClaimTreeNode[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const [claimList, tree] = await Promise.all([
        api.claims.list(applicationId),
        api.claims.tree(applicationId),
      ]);
      setClaims(claimList);
      setClaimTree(tree as ClaimTreeNode[]);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const updateClaim = useCallback(
    async (claimNum: number, data: Partial<Claim>) => {
      const updated = await api.claims.update(applicationId, claimNum, data);
      setClaims((prev) =>
        prev.map((c) => (c.claim_number === claimNum ? updated : c))
      );
      return updated;
    },
    [applicationId]
  );

  return { claims, claimTree, loading, refresh: fetch, updateClaim };
}

export function useFigures(applicationId: string) {
  const [figures, setFigures] = useState<Figure[]>([]);
  const [loading, setLoading] = useState(true);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.figures.list(applicationId);
      setFigures(data);
    } finally {
      setLoading(false);
    }
  }, [applicationId]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const regenerate = useCallback(
    async (figNum: number) => {
      await api.figures.regenerate(applicationId, figNum);
      fetch();
    },
    [applicationId, fetch]
  );

  return { figures, loading, refresh: fetch, regenerate };
}

"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Component, ComponentCreate } from "@/lib/types";

export function useComponents() {
  const [components, setComponents] = useState<Component[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchComponents = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.components.list();
      setComponents(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load components");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchComponents();
  }, [fetchComponents]);

  const createComponent = useCallback(async (data: ComponentCreate) => {
    const created = await api.components.create(data);
    setComponents((prev) => [...prev, created]);
    return created;
  }, []);

  const updateComponent = useCallback(async (id: string, data: Partial<ComponentCreate>) => {
    const updated = await api.components.update(id, data);
    setComponents((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  }, []);

  const deleteComponent = useCallback(async (id: string) => {
    await api.components.delete(id);
    setComponents((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const analyzeComponent = useCallback(async (id: string) => {
    const updated = await api.components.analyze(id);
    setComponents((prev) => prev.map((c) => (c.id === id ? updated : c)));
    return updated;
  }, []);

  return { components, loading, error, fetchComponents, createComponent, updateComponent, deleteComponent, analyzeComponent };
}

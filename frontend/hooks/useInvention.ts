"use client";
import { useState, useEffect, useCallback } from "react";
import { api } from "@/lib/api";
import { Invention, InventionCreate } from "@/lib/types";

export function useInventions() {
  const [inventions, setInventions] = useState<Invention[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchInventions = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.inventions.list();
      setInventions(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load inventions");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInventions();
  }, [fetchInventions]);

  const createInvention = useCallback(async (data: InventionCreate) => {
    const created = await api.inventions.create(data);
    setInventions((prev) => [...prev, created]);
    return created;
  }, []);

  const deleteInvention = useCallback(async (id: string) => {
    await api.inventions.delete(id);
    setInventions((prev) => prev.filter((i) => i.id !== id));
  }, []);

  return { inventions, loading, error, fetchInventions, createInvention, deleteInvention };
}

export function useInvention(id: string) {
  const [invention, setInvention] = useState<Invention | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch = useCallback(async () => {
    try {
      setLoading(true);
      const data = await api.inventions.get(id);
      setInvention(data);
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load invention");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetch();
  }, [fetch]);

  const synthesize = useCallback(async () => {
    const updated = await api.inventions.synthesize(id);
    setInvention(updated);
    return updated;
  }, [id]);

  const generate = useCallback(async () => {
    const result = await api.inventions.generate(id);
    return result;
  }, [id]);

  return { invention, loading, error, refresh: fetch, synthesize, generate };
}

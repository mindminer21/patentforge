import {
  Component,
  ComponentCreate,
  Invention,
  InventionCreate,
  Application,
  GenerationStatus,
  Claim,
  Figure,
  ValidationReport,
} from "./types";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...options?.headers },
    ...options,
  });
  if (!res.ok) {
    const error = await res.text();
    throw new Error(`API error ${res.status}: ${error}`);
  }
  return res.json();
}

// ─── Components ────────────────────────────────────────────────────────────
export const api = {
  components: {
    list: () => apiFetch<Component[]>("/api/components"),
    get: (id: string) => apiFetch<Component>(`/api/components/${id}`),
    create: (data: ComponentCreate) =>
      apiFetch<Component>("/api/components", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<ComponentCreate>) =>
      apiFetch<Component>(`/api/components/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<{ ok: boolean }>(`/api/components/${id}`, { method: "DELETE" }),
    analyze: (id: string) =>
      apiFetch<Component>(`/api/components/${id}/analyze`, { method: "POST" }),
  },

  // ─── Inventions ──────────────────────────────────────────────────────────
  inventions: {
    list: () => apiFetch<Invention[]>("/api/inventions"),
    get: (id: string) => apiFetch<Invention>(`/api/inventions/${id}`),
    create: (data: InventionCreate) =>
      apiFetch<Invention>("/api/inventions", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    update: (id: string, data: Partial<InventionCreate> & { status?: string }) =>
      apiFetch<Invention>(`/api/inventions/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    delete: (id: string) =>
      apiFetch<{ ok: boolean }>(`/api/inventions/${id}`, { method: "DELETE" }),
    synthesize: (id: string) =>
      apiFetch<Invention>(`/api/inventions/${id}/synthesize`, { method: "POST" }),
    generate: (id: string) =>
      apiFetch<{ application_id: string; status: string }>(
        `/api/inventions/${id}/generate`,
        { method: "POST" }
      ),
  },

  // ─── Applications ─────────────────────────────────────────────────────────
  applications: {
    get: (id: string) => apiFetch<Application>(`/api/applications/${id}`),
    getStatus: (id: string) =>
      apiFetch<GenerationStatus>(`/api/applications/${id}/status`),
    updateSection: (id: string, section: string, content: string) =>
      apiFetch<Application>(`/api/applications/${id}/sections/${section}`, {
        method: "PUT",
        body: JSON.stringify({ content }),
      }),
    validate: (id: string) =>
      apiFetch<ValidationReport>(`/api/applications/${id}/validate`, {
        method: "POST",
      }),
    exportDocx: (id: string) =>
      fetch(`${API_BASE}/api/applications/${id}/export`, { method: "POST" }).then(
        (r) => r.blob()
      ),
  },

  // ─── Claims ──────────────────────────────────────────────────────────────
  claims: {
    list: (applicationId: string) =>
      apiFetch<Claim[]>(`/api/applications/${applicationId}/claims`),
    tree: (applicationId: string) =>
      apiFetch<unknown[]>(`/api/applications/${applicationId}/claims/tree`),
    update: (applicationId: string, claimNum: number, data: Partial<Claim>) =>
      apiFetch<Claim>(`/api/applications/${applicationId}/claims/${claimNum}`, {
        method: "PUT",
        body: JSON.stringify(data),
      }),
    validate: (applicationId: string) =>
      apiFetch<ValidationReport>(
        `/api/applications/${applicationId}/claims/validate`,
        { method: "POST" }
      ),
  },

  // ─── Figures ─────────────────────────────────────────────────────────────
  figures: {
    list: (applicationId: string) =>
      apiFetch<Figure[]>(`/api/applications/${applicationId}/figures`),
    generate: (applicationId: string) =>
      apiFetch<unknown>(`/api/applications/${applicationId}/figures/generate`, {
        method: "POST",
      }),
    regenerate: (applicationId: string, figNum: number) =>
      apiFetch<Figure>(
        `/api/applications/${applicationId}/figures/${figNum}/regenerate`,
        { method: "POST" }
      ),
    imageUrl: (applicationId: string, figNum: number) =>
      `${API_BASE}/api/applications/${applicationId}/figures/${figNum}/image`,
  },
};

"use client";
import { useState } from "react";
import { Component, ComponentCreate } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface ComponentEditorProps {
  initial?: Component;
  onSave: (data: ComponentCreate) => Promise<void>;
  onCancel: () => void;
}

export function ComponentEditor({ initial, onSave, onCancel }: ComponentEditorProps) {
  const [form, setForm] = useState<ComponentCreate>({
    name: initial?.name ?? "",
    problem: initial?.problem ?? "",
    solution: initial?.solution ?? "",
    prior_art_notes: initial?.prior_art_notes ?? "",
    embodiment_details: initial?.embodiment_details ?? "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.problem || !form.solution) {
      setError("Name, Problem, and Solution are required.");
      return;
    }
    try {
      setSaving(true);
      await onSave(form);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-1">Component Name *</label>
        <Input
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          placeholder="e.g., Smart Temperature Control"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-red-700">
          Problem (what this solves) *
        </label>
        <p className="text-xs text-slate-500 mb-1">
          Slusky: Begin from the problem, not the embodiment.
        </p>
        <Textarea
          value={form.problem}
          onChange={(e) => setForm({ ...form, problem: e.target.value })}
          placeholder="Describe the specific problem this component addresses..."
          rows={3}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-green-700">
          Solution (how it solves the problem) *
        </label>
        <p className="text-xs text-slate-500 mb-1">
          Slusky: Separate WHAT solves the problem from HOW it's implemented.
        </p>
        <Textarea
          value={form.solution}
          onChange={(e) => setForm({ ...form, solution: e.target.value })}
          placeholder="Describe how this component solves the problem..."
          rows={3}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-slate-600">
          Prior Art Notes (optional)
        </label>
        <Textarea
          value={form.prior_art_notes}
          onChange={(e) => setForm({ ...form, prior_art_notes: e.target.value })}
          placeholder="Known prior art relevant to this component..."
          rows={2}
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1 text-slate-600">
          Embodiment Details (optional)
        </label>
        <Textarea
          value={form.embodiment_details}
          onChange={(e) => setForm({ ...form, embodiment_details: e.target.value })}
          placeholder="Specific implementation details (these go in dependent claims/spec, not independent claims)..."
          rows={2}
        />
      </div>
      {error && <p className="text-red-600 text-sm">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={saving}>
          {saving ? "Saving..." : initial ? "Update Component" : "Create Component"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </form>
  );
}

"use client";
import { useState } from "react";
import { Component } from "@/lib/types";
import { useComponents } from "@/hooks/useComponents";
import { ComponentCard } from "@/components/ComponentCard";
import { ComponentEditor } from "@/components/ComponentEditor";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export default function ComponentsPage() {
  const { components, loading, error, createComponent, updateComponent, deleteComponent, analyzeComponent } = useComponents();
  const [editing, setEditing] = useState<Component | null | "new">(null);
  const [analyzing, setAnalyzing] = useState<string | null>(null);

  const handleAnalyze = async (id: string) => {
    setAnalyzing(id);
    try {
      await analyzeComponent(id);
    } catch (e) {
      alert("Analysis failed: " + (e instanceof Error ? e.message : "Unknown error"));
    } finally {
      setAnalyzing(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this component?")) return;
    try {
      await deleteComponent(id);
    } catch (e) {
      alert("Delete failed: " + (e instanceof Error ? e.message : "Unknown error"));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Component Library</h1>
          <p className="text-slate-600 text-sm mt-1">
            Each component is a problem-solution pair — the foundation of Slusky's methodology.
          </p>
        </div>
        <Button onClick={() => setEditing("new")}>
          + New Component
        </Button>
      </div>

      {loading && <p className="text-slate-500">Loading components...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && components.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-xl">
          <p className="text-slate-500 text-lg mb-2">No components yet</p>
          <p className="text-slate-400 text-sm mb-4">
            Start by defining invention components as problem-solution pairs.
          </p>
          <Button onClick={() => setEditing("new")}>Create First Component</Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {components.map((c) => (
          <div key={c.id} className={analyzing === c.id ? "opacity-60 pointer-events-none" : ""}>
            <ComponentCard
              component={c}
              onEdit={() => setEditing(c)}
              onDelete={handleDelete}
              onAnalyze={handleAnalyze}
            />
            {analyzing === c.id && (
              <p className="text-xs text-blue-600 text-center mt-1">Running Slusky analysis...</p>
            )}
          </div>
        ))}
      </div>

      <Dialog open={editing !== null} onOpenChange={() => setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing === "new" ? "Create New Component" : "Edit Component"}
            </DialogTitle>
          </DialogHeader>
          <ComponentEditor
            initial={editing !== "new" && editing !== null ? editing : undefined}
            onSave={async (data) => {
              if (editing === "new") {
                await createComponent(data);
              } else if (editing) {
                await updateComponent(editing.id, data);
              }
              setEditing(null);
            }}
            onCancel={() => setEditing(null)}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

"use client";
import { useState } from "react";
import { Component } from "@/lib/types";
import { ComponentCard } from "@/components/ComponentCard";
import { HashtagInput } from "@/components/HashtagInput";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface InventionComposerProps {
  availableComponents: Component[];
  onGenerate: (name: string, componentIds: string[], hashtags: string[]) => Promise<void>;
  generating?: boolean;
}

export function InventionComposer({ availableComponents, onGenerate, generating }: InventionComposerProps) {
  const [name, setName] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleGenerate = async () => {
    if (!name) { setError("Please enter an invention name."); return; }
    if (selectedIds.length === 0) { setError("Please select at least one component."); return; }
    if (hashtags.length === 0) { setError("Please add at least one hashtag to help the AI understand the invention context."); return; }
    setError(null);
    await onGenerate(name, selectedIds, hashtags);
  };

  const selectedComponents = availableComponents.filter((c) => selectedIds.includes(c.id));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left: Component Library */}
      <div className="lg:col-span-1">
        <h3 className="font-semibold text-slate-800 mb-3">
          Component Library ({availableComponents.length})
        </h3>
        <p className="text-xs text-slate-500 mb-3">Click components to add to your invention</p>
        <div className="space-y-3 max-h-[600px] overflow-y-auto pr-1">
          {availableComponents.length === 0 ? (
            <p className="text-slate-400 text-sm">No components yet. Create some first.</p>
          ) : (
            availableComponents.map((c) => (
              <ComponentCard
                key={c.id}
                component={c}
                selectable
                selected={selectedIds.includes(c.id)}
                onToggleSelect={toggleSelect}
              />
            ))
          )}
        </div>
      </div>

      {/* Center + Right: Composition Area */}
      <div className="lg:col-span-2 space-y-5">
        <div>
          <label className="block text-sm font-medium mb-1">Invention Name *</label>
          <Input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Intelligent Beverage Temperature Management System"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Selected Components ({selectedIds.length})
          </label>
          {selectedComponents.length === 0 ? (
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center text-slate-400">
              Click components on the left to compose your invention
            </div>
          ) : (
            <div className="space-y-2">
              {selectedComponents.map((c, idx) => (
                <div key={c.id} className="flex items-center gap-3 p-3 border rounded-lg bg-slate-50">
                  <span className="text-slate-400 text-sm w-6 text-center">{idx + 1}</span>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{c.name}</p>
                    <p className="text-xs text-slate-500">{c.problem_solution_statement || c.problem}</p>
                  </div>
                  <button
                    onClick={() => toggleSelect(c.id)}
                    className="text-slate-400 hover:text-red-500 text-lg"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">
            Context Hashtags *
          </label>
          <p className="text-xs text-slate-500 mb-1">
            Add tags to help AI select terminology, claim types, and figure styles.
            E.g. #iot #consumer-electronics #machine-learning
          </p>
          <HashtagInput
            tags={hashtags}
            onChange={setHashtags}
            placeholder="#iot, #machine-learning, #consumer-electronics..."
          />
        </div>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <Button
          size="lg"
          className="w-full"
          onClick={handleGenerate}
          disabled={generating || selectedIds.length === 0}
        >
          {generating ? "Generating Patent Application..." : "⚡ Generate Patent Application"}
        </Button>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
          <p className="text-xs text-amber-700 font-medium">Slusky Methodology Pipeline:</p>
          <p className="text-xs text-amber-600 mt-1">
            Component Analysis → Invention Synthesis → Dual-Track Claim Generation →
            Slusky Validation → Specification Writing → Figure Planning → Figure Generation → Final Assembly
          </p>
        </div>
      </div>
    </div>
  );
}

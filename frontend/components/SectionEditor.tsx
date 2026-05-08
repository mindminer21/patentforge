"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const SLUSKY_PRINCIPLES: Record<string, string> = {
  background: "Slusky §7.2: High-level, conclusory. Create dramatic tension. DO NOT give away inventor's discoveries. NO drawing references.",
  summary: "Slusky §7.3: One-sentence solution first. Close the loop. Inverted pyramid. Qualify optional features with 'may', 'optionally'. NEVER call optional features 'the invention'.",
  detailed_description: "Slusky §7.4: Point out inventive departure explicitly. Be detailed where invention lives. Add make/use support, examples, variations, and reference numerals.",
  abstract: "MPEP §608.01(b): One paragraph, <150 words. No legal phrases ('comprising', 'said'). Plain language.",
  title: "Slusky: Descriptive but not limiting. Derived from master problem-solution statement. Avoids narrowing language.",
};

interface SectionEditorProps {
  sectionKey: string;
  label: string;
  content: string;
  onSave: (content: string) => Promise<void>;
  onRegenerate?: () => Promise<void>;
}

export function SectionEditor({ sectionKey, label, content, onSave, onRegenerate }: SectionEditorProps) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(content);
  const [saving, setSaving] = useState(false);
  const [regenerating, setRegenerating] = useState(false);

  const principle = SLUSKY_PRINCIPLES[sectionKey];

  const handleSave = async () => {
    try {
      setSaving(true);
      await onSave(value);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleRegenerate = async () => {
    if (!onRegenerate) return;
    try {
      setRegenerating(true);
      await onRegenerate();
    } finally {
      setRegenerating(false);
    }
  };

  return (
    <div className="border border-slate-200 rounded-lg overflow-hidden">
      <div className="bg-slate-50 px-4 py-3 flex items-center justify-between border-b border-slate-200">
        <h3 className="font-semibold text-slate-800">{label}</h3>
        <div className="flex gap-2">
          {onRegenerate && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleRegenerate}
              disabled={regenerating}
            >
              {regenerating ? "Regenerating..." : "↻ Regenerate"}
            </Button>
          )}
          <Button
            size="sm"
            variant={editing ? "default" : "outline"}
            onClick={() => {
              if (editing) {
                handleSave();
              } else {
                setValue(content);
                setEditing(true);
              }
            }}
            disabled={saving}
          >
            {saving ? "Saving..." : editing ? "Save" : "Edit"}
          </Button>
          {editing && (
            <Button size="sm" variant="ghost" onClick={() => setEditing(false)}>
              Cancel
            </Button>
          )}
        </div>
      </div>
      {principle && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
          <p className="text-xs text-amber-700">{principle}</p>
        </div>
      )}
      <div className="p-4">
        {editing ? (
          <Textarea
            value={value}
            onChange={(e) => setValue(e.target.value)}
            rows={10}
            className="font-mono text-sm"
          />
        ) : (
          <div className="prose prose-sm max-w-none">
            {content ? (
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed">
                {content}
              </pre>
            ) : (
              <p className="text-slate-400 italic">No content generated yet.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

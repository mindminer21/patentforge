"use client";
import { use } from "react";
import Link from "next/link";
import { useFigures } from "@/hooks/useApplication";
import { FigureGallery } from "@/components/FigureGallery";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useState } from "react";

export default function FiguresPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { figures, loading, refresh, regenerate } = useFigures(id);
  const [generating, setGenerating] = useState(false);

  const handleGenerateAll = async () => {
    setGenerating(true);
    try {
      await api.figures.generate(id);
      refresh();
    } catch (e) {
      alert("Figure generation failed: " + (e instanceof Error ? e.message : "Unknown error"));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Patent Figures</h1>
          <p className="text-slate-600 text-sm mt-1">
            MPEP-compliant patent figures generated via Nano Banana Pro (Gemini 3 Pro Image).
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleGenerateAll} disabled={generating}>
            {generating ? "Generating..." : "Generate All Figures"}
          </Button>
          <Link href={`/applications/${id}`}>
            <Button variant="outline">← Back</Button>
          </Link>
        </div>
      </div>

      {loading ? (
        <p className="text-slate-500">Loading figures...</p>
      ) : (
        <FigureGallery figures={figures} applicationId={id} onRegenerate={regenerate} />
      )}

      <div className="bg-slate-50 rounded-lg p-4 text-sm text-slate-600">
        <p className="font-medium mb-1">Patent Figure Requirements (MPEP §608.02)</p>
        <ul className="list-disc list-inside space-y-0.5 text-xs">
          <li>Black and white line drawings (no color)</li>
          <li>Reference numerals consistent across all figures</li>
          <li>Every reference numeral mentioned in description</li>
          <li>2K resolution for legibility at 2/3 reduction</li>
          <li>100-series callouts for FIG. 1, 200-series for FIG. 2, etc.</li>
          <li>Even numbers preferred (room for amendments)</li>
        </ul>
      </div>
    </div>
  );
}

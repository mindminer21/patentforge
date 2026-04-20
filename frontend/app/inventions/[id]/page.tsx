"use client";
import { use, useState } from "react";
import { useRouter } from "next/navigation";
import { useInvention } from "@/hooks/useInvention";
import { useComponents } from "@/hooks/useComponents";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { InventionComposer } from "@/components/InventionComposer";
import { api } from "@/lib/api";

export default function InventionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { invention, loading, error, synthesize } = useInvention(id);
  const { components } = useComponents();
  const [synthesizing, setSynthesizing] = useState(false);
  const [generating, setGenerating] = useState(false);

  const handleSynthesize = async () => {
    setSynthesizing(true);
    try {
      await synthesize();
    } catch (e) {
      alert("Synthesis failed: " + (e instanceof Error ? e.message : "Unknown error"));
    } finally {
      setSynthesizing(false);
    }
  };

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      if (!invention?.master_problem_solution_statement) {
        await api.inventions.synthesize(id);
      }
      const { application_id } = await api.inventions.generate(id);
      router.push(`/applications/generate?id=${application_id}`);
    } catch (e) {
      alert("Generation failed: " + (e instanceof Error ? e.message : "Unknown error"));
      setGenerating(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!invention) return <p>Invention not found.</p>;

  const inventionComponents = components.filter((c) => invention.component_ids.includes(c.id));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{invention.name}</h1>
          <div className="flex gap-1 mt-1">
            {invention.hashtags.map((tag) => (
              <span key={tag} className="text-xs text-slate-500">#{tag}</span>
            ))}
          </div>
        </div>
        <Badge>{invention.status}</Badge>
      </div>

      {invention.master_problem_solution_statement && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-slate-600 uppercase tracking-wide">Master Problem-Solution Statement</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-slate-800 italic">{invention.master_problem_solution_statement}</p>
            {invention.inventive_departure && (
              <div className="mt-3">
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Inventive Departure</p>
                <p className="text-slate-700 text-sm mt-1">{invention.inventive_departure}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      <div className="space-y-2">
        <h2 className="font-semibold">Components ({inventionComponents.length})</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {inventionComponents.map((c, i) => (
            <div key={c.id} className="border rounded-lg p-3 bg-white">
              <div className="flex gap-2 items-center mb-1">
                <span className="text-xs text-slate-400">{i + 1}</span>
                <p className="font-medium text-sm">{c.name}</p>
              </div>
              <p className="text-xs text-slate-500">{c.problem_solution_statement || c.problem}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        {!invention.master_problem_solution_statement && (
          <Button variant="outline" onClick={handleSynthesize} disabled={synthesizing}>
            {synthesizing ? "Synthesizing..." : "Run Synthesis First"}
          </Button>
        )}
        <Button size="lg" onClick={handleGenerate} disabled={generating}>
          {generating ? "Starting generation..." : "⚡ Generate Patent Application"}
        </Button>
      </div>
    </div>
  );
}

"use client";
import { useRouter } from "next/navigation";
import { useComponents } from "@/hooks/useComponents";
import { useInventions } from "@/hooks/useInvention";
import { InventionComposer } from "@/components/InventionComposer";
import { api } from "@/lib/api";
import { useState } from "react";

export default function NewInventionPage() {
  const router = useRouter();
  const { components, loading } = useComponents();
  const { createInvention } = useInventions();
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async (name: string, componentIds: string[], hashtags: string[]) => {
    setGenerating(true);
    try {
      const inv = await createInvention({ name, hashtags, component_ids: componentIds });
      // Synthesize invention first
      await api.inventions.synthesize(inv.id);
      // Start generation
      const { application_id } = await api.inventions.generate(inv.id);
      router.push(`/applications/generate?id=${application_id}`);
    } catch (e) {
      alert("Failed to start generation: " + (e instanceof Error ? e.message : "Unknown error"));
      setGenerating(false);
    }
  };

  if (loading) return <p className="text-slate-500">Loading components...</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">New Invention</h1>
        <p className="text-slate-600 text-sm mt-1">
          Select components and add context hashtags to compose your invention, then generate a complete patent application.
        </p>
      </div>
      <InventionComposer
        availableComponents={components}
        onGenerate={handleGenerate}
        generating={generating}
      />
    </div>
  );
}

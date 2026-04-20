"use client";
import Link from "next/link";
import { useInventions } from "@/hooks/useInvention";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function InventionsPage() {
  const { inventions, loading, error, deleteInvention } = useInventions();

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this invention and all associated data?")) return;
    try {
      await deleteInvention(id);
    } catch (e) {
      alert("Delete failed: " + (e instanceof Error ? e.message : "Unknown error"));
    }
  };

  const statusColor: Record<string, string> = {
    draft: "secondary",
    generating: "warning",
    review: "default",
    finalized: "default",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Inventions</h1>
          <p className="text-slate-600 text-sm mt-1">
            Compose inventions from components and generate patent applications.
          </p>
        </div>
        <Link href="/inventions/new">
          <Button>+ New Invention</Button>
        </Link>
      </div>

      {loading && <p className="text-slate-500">Loading inventions...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && inventions.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-xl">
          <p className="text-slate-500 text-lg mb-2">No inventions yet</p>
          <p className="text-slate-400 text-sm mb-4">
            Create components first, then compose them into an invention.
          </p>
          <Link href="/inventions/new">
            <Button>Create First Invention</Button>
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {inventions.map((inv) => (
          <Card key={inv.id}>
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between">
                <CardTitle className="text-base">{inv.name}</CardTitle>
                <Badge variant={(statusColor[inv.status] as any) || "secondary"}>
                  {inv.status}
                </Badge>
              </div>
              <div className="flex flex-wrap gap-1 mt-1">
                {inv.hashtags.map((tag) => (
                  <span key={tag} className="text-xs text-slate-500">#{tag}</span>
                ))}
              </div>
            </CardHeader>
            <CardContent>
              {inv.master_problem_solution_statement && (
                <p className="text-sm text-slate-600 italic mb-3 line-clamp-2">
                  {inv.master_problem_solution_statement}
                </p>
              )}
              <p className="text-xs text-slate-400 mb-3">
                {inv.component_ids.length} component{inv.component_ids.length !== 1 ? "s" : ""}
              </p>
              <div className="flex gap-2">
                <Link href={`/inventions/${inv.id}`}>
                  <Button size="sm">View / Generate</Button>
                </Link>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => handleDelete(inv.id)}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

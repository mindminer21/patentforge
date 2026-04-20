"use client";
import { Figure } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";

interface FigureGalleryProps {
  figures: Figure[];
  applicationId: string;
  onRegenerate?: (figNum: number) => Promise<void>;
}

export function FigureGallery({ figures, applicationId, onRegenerate }: FigureGalleryProps) {
  if (!figures.length) {
    return (
      <div className="text-center text-slate-500 py-12">
        <p className="text-lg">No figures generated yet.</p>
        <p className="text-sm mt-1">Figures are generated during the application generation process.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {figures.map((fig) => (
        <Card key={fig.id}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">FIG. {fig.figure_number}</CardTitle>
              <Badge variant="outline">{fig.figure_type.replace(/_/g, " ")}</Badge>
            </div>
            {fig.description && (
              <p className="text-xs text-slate-500">{fig.description}</p>
            )}
          </CardHeader>
          <CardContent>
            {fig.image_path ? (
              <div className="border rounded overflow-hidden mb-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={api.figures.imageUrl(applicationId, fig.figure_number)}
                  alt={`FIG. ${fig.figure_number}`}
                  className="w-full h-48 object-contain bg-white"
                  onError={(e) => {
                    const t = e.target as HTMLImageElement;
                    t.style.display = "none";
                    t.nextElementSibling?.removeAttribute("style");
                  }}
                />
                <p className="text-slate-400 text-xs p-2 hidden">Image not available</p>
              </div>
            ) : (
              <div className="border rounded bg-slate-50 flex items-center justify-center h-48 mb-3">
                <p className="text-slate-400 text-sm">No image generated</p>
              </div>
            )}
            {fig.callouts && fig.callouts.length > 0 && (
              <div className="space-y-1">
                <p className="text-xs font-medium text-slate-600 uppercase tracking-wide">Callouts</p>
                <div className="grid grid-cols-2 gap-1">
                  {fig.callouts.map((c) => (
                    <div key={c.number} className="flex gap-1 text-xs">
                      <span className="font-mono font-bold text-slate-800">{c.number}</span>
                      <span className="text-slate-600">{c.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {onRegenerate && (
              <Button
                size="sm"
                variant="outline"
                className="mt-3 w-full"
                onClick={() => onRegenerate(fig.figure_number)}
              >
                ↻ Regenerate Figure
              </Button>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

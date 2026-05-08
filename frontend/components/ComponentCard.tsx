"use client";
import { Component } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface ComponentCardProps {
  component: Component;
  onEdit?: (component: Component) => void;
  onDelete?: (id: string) => void;
  onAnalyze?: (id: string) => void;
  selectable?: boolean;
  selected?: boolean;
  onToggleSelect?: (id: string) => void;
}

export function ComponentCard({
  component,
  onEdit,
  onDelete,
  onAnalyze,
  selectable,
  selected,
  onToggleSelect,
}: ComponentCardProps) {
  return (
    <Card
      className={`transition-all ${selectable ? "cursor-pointer" : ""} ${selected ? "ring-2 ring-slate-900" : ""}`}
      onClick={selectable && onToggleSelect ? () => onToggleSelect(component.id) : undefined}
    >
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{component.name}</CardTitle>
          {selectable && (
            <div className={`h-5 w-5 rounded border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${selected ? "bg-slate-900 border-slate-900" : "border-slate-300"}`}>
              {selected && <span className="text-white text-xs">✓</span>}
            </div>
          )}
        </div>
        {component.problem_solution_statement && (
          <p className="text-xs text-slate-500 italic mt-1">{component.problem_solution_statement}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div>
            <span className="text-xs font-medium text-red-600 uppercase tracking-wide">Problem</span>
            <p className="text-sm text-slate-700 mt-0.5 line-clamp-2">{component.problem}</p>
          </div>
          <div>
            <span className="text-xs font-medium text-green-600 uppercase tracking-wide">Solution</span>
            <p className="text-sm text-slate-700 mt-0.5 line-clamp-2">{component.solution}</p>
          </div>
          {component.what_analysis && (
            <div>
              <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">WHAT (support this)</span>
              <p className="text-sm text-slate-700 mt-0.5 line-clamp-2">{component.what_analysis}</p>
            </div>
          )}
        </div>
        {!selectable && (
          <div className="flex gap-2 mt-4">
            {onAnalyze && (
              <Button size="sm" variant="outline" onClick={() => onAnalyze(component.id)}>
                Analyze
              </Button>
            )}
            {onEdit && (
              <Button size="sm" variant="ghost" onClick={() => onEdit(component)}>
                Edit
              </Button>
            )}
            {onDelete && (
              <Button size="sm" variant="destructive" onClick={() => onDelete(component.id)}>
                Delete
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

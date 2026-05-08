"use client";
import { useState } from "react";
import { ClaimTreeNode } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

interface ClaimNodeProps {
  claim: ClaimTreeNode;
  onEdit?: (claim: ClaimTreeNode) => void;
  depth?: number;
}

function ClaimNode({ claim, onEdit, depth = 0 }: ClaimNodeProps) {
  const [expanded, setExpanded] = useState(true);

  const validationFlags = claim.validation_flags as { summary?: { overall_assessment?: string } } | null;
  const assessment = validationFlags?.summary?.overall_assessment;

  const statusColor =
    assessment === "pass" ? "bg-green-100 border-green-300"
    : assessment === "needs_revision" ? "bg-yellow-100 border-yellow-300"
    : assessment === "critical_issues" ? "bg-red-100 border-red-300"
    : "bg-white border-slate-200";

  const badgeVariant =
    claim.claim_type === "omnibus" || claim.claim_type === "independent" ? "default" : "secondary";

  return (
    <div className={depth > 0 ? "ml-6 border-l-2 border-slate-200 pl-4" : ""}>
      <div className={`border rounded-lg p-3 mb-2 ${statusColor}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className="font-bold text-sm">Claim {claim.claim_number}</span>
          <Badge variant={badgeVariant} className="text-xs">
            {claim.claim_type}
          </Badge>
          <Badge variant="outline" className="text-xs">
            {claim.statutory_class}
          </Badge>
          {claim.planned_retreat_level > 0 && (
            <Badge variant="outline" className="text-xs text-blue-700 border-blue-300">
              Level {claim.planned_retreat_level}
            </Badge>
          )}
          {claim.children && claim.children.length > 0 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="ml-auto text-xs text-slate-500 hover:text-slate-700"
            >
              {expanded ? "▼" : "▶"} {claim.children.length} dependent
            </button>
          )}
          {onEdit && (
            <button
              onClick={() => onEdit(claim)}
              className="ml-auto text-xs text-blue-600 hover:underline"
            >
              Edit
            </button>
          )}
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">{claim.claim_text}</p>
        {claim.slusky_basis && (
          <p className="text-xs text-slate-400 mt-1">
            Slusky basis: {claim.slusky_basis.replace(/_/g, " ")}
          </p>
        )}
      </div>
      {expanded && claim.children?.map((child) => (
        <ClaimNode key={child.id} claim={child} onEdit={onEdit} depth={depth + 1} />
      ))}
    </div>
  );
}

interface ClaimTreeProps {
  tree: ClaimTreeNode[];
  onEdit?: (claim: ClaimTreeNode) => void;
}

export function ClaimTree({ tree, onEdit }: ClaimTreeProps) {
  if (!tree.length) {
    return (
      <div className="text-center text-slate-500 py-8">
        No claim generated yet.
      </div>
    );
  }
  return (
    <div className="space-y-2">
      {tree.map((claim) => (
        <ClaimNode key={claim.id} claim={claim} onEdit={onEdit} />
      ))}
    </div>
  );
}

"use client";
import { use, useState } from "react";
import Link from "next/link";
import { useClaims } from "@/hooks/useApplication";
import { ClaimTree } from "@/components/ClaimTree";
import { Button } from "@/components/ui/button";
import { ClaimTreeNode } from "@/lib/types";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";

export default function ClaimsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { claimTree, loading, refresh, updateClaim } = useClaims(id);
  const [editing, setEditing] = useState<ClaimTreeNode | null>(null);
  const [editText, setEditText] = useState("");
  const [saving, setSaving] = useState(false);
  const [validating, setValidating] = useState(false);
  const [report, setReport] = useState<any>(null);

  const handleEdit = (claim: ClaimTreeNode) => {
    setEditing(claim);
    setEditText(claim.claim_text);
  };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await updateClaim(editing.claim_number, { claim_text: editText });
      setEditing(null);
      refresh();
    } catch (e) {
      alert("Save failed: " + (e instanceof Error ? e.message : "Unknown error"));
    } finally {
      setSaving(false);
    }
  };

  const handleValidate = async () => {
    setValidating(true);
    try {
      const r = await api.claims.validate(id);
      setReport(r);
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Omnibus Claim</h1>
          <p className="text-slate-600 text-sm mt-1">
            The provisional package uses exactly one fixed claim for priority-focused drafting.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleValidate} disabled={validating}>
            {validating ? "Validating..." : "Validate Claim Policy"}
          </Button>
          <Link href={`/applications/${id}`}>
            <Button variant="outline">← Back</Button>
          </Link>
        </div>
      </div>

      {report && (
        <div className={`border rounded-lg p-4 ${
          report.summary.overall_assessment === "pass" ? "bg-green-50 border-green-200" :
          report.summary.overall_assessment === "critical_issues" ? "bg-red-50 border-red-200" :
          "bg-yellow-50 border-yellow-200"
        }`}>
          <p className="font-medium">
            {report.summary.overall_assessment === "pass" ? "All checks pass" :
             report.summary.overall_assessment === "critical_issues" ? `${report.summary.critical_count} critical issues` :
             `${report.summary.warning_count} warnings`}
          </p>
          {report.issues.slice(0, 3).map((issue: any, i: number) => (
            <p key={i} className="text-sm mt-1">
              • {issue.claim_number ? `Claim ${issue.claim_number}: ` : ""}{issue.description}
            </p>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-slate-500">Loading claim...</p>
      ) : (
        <ClaimTree tree={claimTree} onEdit={handleEdit} />
      )}

      <Dialog open={editing !== null} onOpenChange={() => setEditing(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Edit Claim {editing?.claim_number}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <p className="text-xs text-amber-700 bg-amber-50 p-2 rounded">
              This drafting mode requires the exact text: "The invention as described herein."
            </p>
            <Textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              rows={8}
              className="font-mono text-sm"
            />
            <div className="flex gap-2">
              <Button onClick={handleSave} disabled={saving}>
                {saving ? "Saving..." : "Save Claim"}
              </Button>
              <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

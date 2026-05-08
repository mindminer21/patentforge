"use client";
import { use, useState } from "react";
import Link from "next/link";
import { useApplication } from "@/hooks/useApplication";
import { SectionEditor } from "@/components/SectionEditor";
import { ValidationReportView } from "@/components/ValidationReport";
import { ExportDialog } from "@/components/ExportDialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const SECTIONS = [
  { key: "title", label: "Title of the Invention" },
  { key: "background", label: "Background of the Invention" },
  { key: "summary", label: "Summary of the Invention" },
  { key: "brief_description_of_drawings", label: "Brief Description of the Drawings" },
  { key: "detailed_description", label: "Detailed Description of Preferred Embodiments" },
  { key: "abstract", label: "Abstract of the Disclosure" },
];

export default function ApplicationPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { application, loading, error, updateSection, validate, exportDocx } = useApplication(id);
  const [validationReport, setValidationReport] = useState<any>(null);
  const [validating, setValidating] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);

  const handleValidate = async () => {
    setValidating(true);
    try {
      const report = await validate();
      setValidationReport(report);
    } catch (e) {
      alert("Validation failed: " + (e instanceof Error ? e.message : "Unknown error"));
    } finally {
      setValidating(false);
    }
  };

  if (loading) return <p className="text-slate-500">Loading application...</p>;
  if (error) return <p className="text-red-600">{error}</p>;
  if (!application) return <p>Application not found.</p>;

  const statusColor: Record<string, string> = {
    generating: "warning",
    draft: "secondary",
    reviewed: "default",
    exported: "default",
    error: "destructive",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {application.title || "Patent Application"}
          </h1>
          <p className="text-slate-500 text-sm">Application ID: {id.slice(0, 8)}...</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={(statusColor[application.status] as any) || "secondary"}>
            {application.status}
          </Badge>
          <Link href={`/applications/${id}/claims`}>
            <Button variant="outline" size="sm">View Claim</Button>
          </Link>
          <Link href={`/applications/${id}/figures`}>
            <Button variant="outline" size="sm">View Figures</Button>
          </Link>
          <Button
            variant="outline"
            size="sm"
            onClick={handleValidate}
            disabled={validating}
          >
            {validating ? "Validating..." : "Validate Priority Support"}
          </Button>
          <Button onClick={() => setExportOpen(true)}>Export DOCX</Button>
        </div>
      </div>

      {validationReport && (
        <div>
          <h2 className="font-semibold mb-3">Priority Support Report</h2>
          <ValidationReportView report={validationReport} />
        </div>
      )}

      <div className="space-y-4">
        {SECTIONS.map(({ key, label }) => (
          <SectionEditor
            key={key}
            sectionKey={key}
            label={label}
            content={(application as any)[key] || ""}
            onSave={async (content) => { await updateSection(key, content); }}
          />
        ))}
      </div>

      <ExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        onExportDocx={exportDocx}
        applicationTitle={application.title || undefined}
      />
    </div>
  );
}

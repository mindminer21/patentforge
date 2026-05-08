"use client";
import { ValidationReport, ValidationIssue } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function IssueBadge({ severity }: { severity: ValidationIssue["severity"] }) {
  return (
    <Badge
      variant={
        severity === "critical" ? "destructive"
        : severity === "warning" ? "warning"
        : "secondary"
      }
    >
      {severity}
    </Badge>
  );
}

interface ValidationReportProps {
  report: ValidationReport;
}

export function ValidationReportView({ report }: ValidationReportProps) {
  const { summary, issues } = report;

  const overallColor =
    summary.overall_assessment === "pass" ? "text-green-700 bg-green-50 border-green-200"
    : summary.overall_assessment === "needs_revision" ? "text-yellow-700 bg-yellow-50 border-yellow-200"
    : "text-red-700 bg-red-50 border-red-200";

  return (
    <div className="space-y-4">
      <div className={`border rounded-lg p-4 ${overallColor}`}>
        <div className="flex items-center justify-between">
          <div>
            <span className="font-bold text-lg">
              {summary.overall_assessment === "pass" ? "Priority Support Checks Pass"
               : summary.overall_assessment === "needs_revision" ? "Needs Revision"
               : "Critical Issues Found"}
            </span>
          </div>
          <div className="flex gap-2">
            {summary.critical_count > 0 && (
              <Badge variant="destructive">{summary.critical_count} critical</Badge>
            )}
            {summary.warning_count > 0 && (
              <Badge variant="warning">{summary.warning_count} warnings</Badge>
            )}
            {summary.suggestion_count > 0 && (
              <Badge variant="secondary">{summary.suggestion_count} suggestions</Badge>
            )}
          </div>
        </div>
      </div>

      {issues.length === 0 ? (
        <p className="text-green-700 text-center py-4">All priority support checks passed.</p>
      ) : (
        <div className="space-y-3">
          {issues.map((issue, i) => (
            <Card key={i} className={
              issue.severity === "critical" ? "border-red-200"
              : issue.severity === "warning" ? "border-yellow-200"
              : "border-slate-200"
            }>
              <CardContent className="pt-4">
                <div className="flex items-start gap-3">
                  <IssueBadge severity={issue.severity} />
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      {issue.claim_number && (
                        <span className="text-xs font-medium text-slate-500">
                          Claim {issue.claim_number}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">
                        {issue.category.replace(/_/g, " ")}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-slate-800">{issue.description}</p>
                    {issue.location && (
                      <p className="text-xs font-mono bg-slate-100 rounded px-2 py-1 text-slate-600">
                        "{issue.location}"
                      </p>
                    )}
                    <p className="text-xs text-slate-500 italic">{issue.slusky_principle}</p>
                    <div className="bg-blue-50 rounded px-2 py-1">
                      <p className="text-xs text-blue-700">
                        <strong>Fix:</strong> {issue.suggested_fix}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

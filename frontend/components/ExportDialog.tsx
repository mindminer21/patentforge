"use client";
import { useState } from "react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface ExportDialogProps {
  open: boolean;
  onClose: () => void;
  onExportDocx: () => Promise<void>;
  applicationTitle?: string;
}

export function ExportDialog({ open, onClose, onExportDocx, applicationTitle }: ExportDialogProps) {
  const [exporting, setExporting] = useState(false);
  const [done, setDone] = useState(false);

  const handleExport = async () => {
    try {
      setExporting(true);
      await onExportDocx();
      setDone(true);
    } catch (e) {
      alert("Export failed: " + (e instanceof Error ? e.message : "Unknown error"));
    } finally {
      setExporting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Export Patent Application</DialogTitle>
          <DialogDescription>
            {applicationTitle || "Patent Application"} — Export to USPTO-formatted DOCX
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="bg-slate-50 rounded-lg p-4 text-sm space-y-1">
            <p className="font-medium">DOCX Format includes:</p>
            <ul className="list-disc list-inside text-slate-600 space-y-0.5">
              <li>Times New Roman 12pt, double-spaced</li>
              <li>1.5" left margin (USPTO binding)</li>
              <li>Numbered paragraphs ([0001], [0002]...)</li>
              <li>All sections in USPTO order</li>
              <li>Single omnibus claim: "1. The invention as described herein."</li>
              <li>Figures inserted at end (if generated)</li>
            </ul>
          </div>
          {done ? (
            <div className="bg-green-50 border border-green-200 rounded p-3">
              <p className="text-green-700 text-sm">Download started. Check your Downloads folder.</p>
            </div>
          ) : null}
          <div className="flex gap-2">
            <Button onClick={handleExport} disabled={exporting || done} className="flex-1">
              {exporting ? "Generating DOCX..." : done ? "Downloaded!" : "Download DOCX"}
            </Button>
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

/**
 * InspectionPdfButton
 * 
 * Button component that generates and downloads a PDF report for a field inspection.
 * Fetches inspection data and attachments, then generates a professional PDF.
 */
import { useState, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { FileDown, Loader2 } from "lucide-react";
import { downloadInspectionPdf, type InspectionReportData } from "@/lib/inspectionPdfReport";

interface InspectionPdfButtonProps {
  inspection: {
    id: number;
    applicationId: number;
    applicationNumber?: string;
    inspectorName?: string;
    inspectorTitle?: string;
    applicantName?: string;
    scheduledDate?: string | Date;
    completedDate?: string | Date;
    location?: string;
    locationProvince?: string;
    locationDistrict?: string;
    locationLat?: number;
    locationLng?: number;
    result?: string;
    resultNotes?: string;
    signatureUrl?: string;
    signedByName?: string;
    signedAt?: string | Date;
    notes?: string;
    status?: string;
  };
  serviceType?: string;
  className?: string;
  variant?: "default" | "outline" | "ghost" | "secondary";
  size?: "default" | "sm" | "lg" | "icon";
}

export default function InspectionPdfButton({
  inspection,
  serviceType,
  className,
  variant = "outline",
  size = "sm",
}: InspectionPdfButtonProps) {
  const [generating, setGenerating] = useState(false);

  const { data: attachments } = trpc.inspection.getAttachments.useQuery(
    { inspectionId: inspection.id },
    { enabled: !!inspection.id }
  );

  const handleGeneratePdf = useCallback(async () => {
    if (generating) return;
    setGenerating(true);

    try {
      // Parse result notes into findings/conditions/recommendations
      let findings = "";
      let conditions = "";
      let recommendations = "";

      if (inspection.resultNotes) {
        const parts = inspection.resultNotes.split("\n");
        const findingsParts: string[] = [];
        for (const part of parts) {
          if (part.startsWith("เงื่อนไข: ")) {
            conditions = part.replace("เงื่อนไข: ", "");
          } else if (part.startsWith("ข้อเสนอแนะ: ")) {
            recommendations = part.replace("ข้อเสนอแนะ: ", "");
          } else {
            findingsParts.push(part);
          }
        }
        findings = findingsParts.join("\n");
      }

      // Filter photo attachments
      const photos = (attachments || [])
        .filter((a: any) => a.fileType?.startsWith("image/") && !a.fileName?.startsWith("signature"))
        .map((a: any) => ({
          url: a.fileUrl || a.url,
          fileName: a.fileName,
        }));

      const reportData: InspectionReportData = {
        inspectionId: inspection.id,
        applicationNumber: inspection.applicationNumber || `APP-${inspection.applicationId}`,
        applicationId: inspection.applicationId,
        serviceType,
        inspectorName: inspection.inspectorName || "-",
        inspectorTitle: inspection.inspectorTitle,
        applicantName: inspection.applicantName,
        scheduledDate: inspection.scheduledDate
          ? new Date(inspection.scheduledDate).toLocaleDateString("th-TH", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          : "-",
        completedDate: inspection.completedDate
          ? new Date(inspection.completedDate).toLocaleDateString("th-TH", {
              year: "numeric",
              month: "long",
              day: "numeric",
            })
          : undefined,
        location: inspection.location,
        locationProvince: inspection.locationProvince,
        locationDistrict: inspection.locationDistrict,
        locationLat: inspection.locationLat,
        locationLng: inspection.locationLng,
        result: (inspection.result as "passed" | "failed" | "conditional") || "passed",
        resultNotes: inspection.resultNotes,
        findings,
        conditions,
        recommendations,
        photos,
        signatureUrl: inspection.signatureUrl,
        signedByName: inspection.signedByName,
        signedAt: inspection.signedAt ? String(inspection.signedAt) : undefined,
        notes: inspection.notes,
      };

      await downloadInspectionPdf(reportData);
      toast.success("ดาวน์โหลดรายงาน PDF สำเร็จ");
    } catch (err: any) {
      console.error("PDF generation error:", err);
      toast.error("ไม่สามารถสร้างรายงาน PDF ได้: " + (err?.message || "Unknown error"));
    } finally {
      setGenerating(false);
    }
  }, [inspection, attachments, serviceType, generating]);

  // Only show for completed inspections
  if (inspection.status !== "completed") return null;

  return (
    <Button
      size={size}
      variant={variant}
      onClick={handleGeneratePdf}
      disabled={generating}
      className={`gap-1 ${className || ""}`}
    >
      {generating ? (
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
      ) : (
        <FileDown className="h-3.5 w-3.5" />
      )}
      {generating ? "กำลังสร้าง PDF..." : "รายงาน PDF"}
    </Button>
  );
}

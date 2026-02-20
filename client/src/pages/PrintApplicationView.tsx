import { useEffect, useMemo, useState } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { useParams } from "wouter";
import { CheckCircle2, XCircle, Loader2, MinusCircle, Shield, FileText } from "lucide-react";
import { toast } from "sonner";

// ─── Print-friendly Application View ───
// This page renders a clean, print-optimized summary of an application
// including all verification results (qualification, legal, document checks).

export default function PrintApplicationView() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const params = useParams<{ id: string }>();
  const appId = parseInt(params.id || "0");

  const { data: app, isLoading } = trpc.application.getById.useQuery({ id: appId }, { enabled: appId > 0 });
  const { data: checklistItems } = trpc.checklist.get.useQuery({ applicationId: appId }, { enabled: appId > 0 });
  const { data: reverifyLogs } = trpc.checklist.getReverifyLogs.useQuery({ applicationId: appId }, { enabled: appId > 0 });
  const { data: docSignature } = trpc.documentSignature.get.useQuery(
    { applicationId: appId, documentType: "verification_report" },
    { enabled: appId > 0 }
  );

  const [pdfGenerating, setPdfGenerating] = useState(false);
  const generatePdfMutation = trpc.documentSignature.generatePdf.useMutation({
    onSuccess: (result) => {
      setPdfGenerating(false);
      const a = document.createElement("a");
      a.href = result.url;
      a.download = result.fileName;
      a.target = "_blank";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      toast.success(isTh ? "สร้าง PDF สำเร็จ" : "PDF generated successfully");
    },
    onError: (err) => {
      setPdfGenerating(false);
      toast.error(err.message);
    },
  });

  // Auto-trigger print dialog after data loads
  useEffect(() => {
    if (app && checklistItems) {
      const timer = setTimeout(() => window.print(), 800);
      return () => clearTimeout(timer);
    }
  }, [app, checklistItems]);

  const formData = app?.formData as any;
  const qualResult = app?.qualificationResult as any;

  // Group checklist items by category
  const grouped = useMemo(() => {
    if (!checklistItems) return {};
    const groups: Record<string, any[]> = {};
    for (const item of checklistItems as any[]) {
      const cat = item.category || "other";
      if (!groups[cat]) groups[cat] = [];
      groups[cat].push(item);
    }
    return groups;
  }, [checklistItems]);

  const categoryLabels: Record<string, { th: string; en: string }> = {
    qualification_check: { th: "ตรวจสอบคุณสมบัติผู้ยื่นคำขอ", en: "Applicant Qualification Check" },
    legal_checks: { th: "ตรวจสอบตามกฎหมาย (ข้อมูลพื้นที่)", en: "Legal Compliance Check (Area)" },
    required_documents: { th: "ตรวจสอบเอกสารประกอบ", en: "Required Documents Verification" },
    identity_documents: { th: "เอกสารแสดงตัวตน", en: "Identity Documents" },
    property_documents: { th: "เอกสารที่ดิน/พื้นที่", en: "Property/Area Documents" },
    legal_documents: { th: "เอกสารทางกฎหมาย", en: "Legal Documents" },
    other: { th: "อื่นๆ", en: "Other" },
  };

  const statusLabels: Record<string, { th: string; en: string }> = {
    pending: { th: "รอตรวจสอบ", en: "Pending" },
    submitted: { th: "ยื่นแล้ว", en: "Submitted" },
    under_review: { th: "อยู่ระหว่างพิจารณา", en: "Under Review" },
    additional_docs_required: { th: "ขอเอกสารเพิ่มเติม", en: "Additional Docs Required" },
    approved: { th: "อนุมัติ", en: "Approved" },
    rejected: { th: "ปฏิเสธ", en: "Rejected" },
    permit_issued: { th: "ออกใบอนุญาตแล้ว", en: "Permit Issued" },
    cancelled: { th: "ยกเลิก", en: "Cancelled" },
    expired: { th: "หมดอายุ", en: "Expired" },
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-green-600" />
        <span className="ml-2 text-gray-500">{isTh ? "กำลังโหลดข้อมูล..." : "Loading..."}</span>
      </div>
    );
  }

  if (!app) {
    return (
      <div className="text-center py-20">
        <p className="text-gray-500">{isTh ? "ไม่พบข้อมูลคำขอ" : "Application not found"}</p>
      </div>
    );
  }

  const appStatus = statusLabels[app.status] || { th: app.status, en: app.status };

  return (
    <>
      {/* Print-specific styles */}
      <style>{`
        @media print {
          body { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
          .no-print { display: none !important; }
          .print-page { page-break-after: always; }
          @page { size: A4; margin: 15mm; }
        }
        @media screen {
          .print-container { max-width: 800px; margin: 0 auto; padding: 24px; }
        }
      `}</style>

      <div className="print-container bg-white text-gray-900 text-sm">
        {/* Header */}
        <div className="text-center border-b-2 border-green-700 pb-4 mb-6">
          <h1 className="text-xl font-bold text-green-800">
            {isTh ? "กรมป่าไม้ — ระบบบริการอัจฉริยะ" : "Royal Forest Department — Smart Service Platform"}
          </h1>
          <h2 className="text-lg font-semibold mt-1">
            {isTh ? "รายงานสรุปผลการตรวจสอบคำขอ" : "Application Verification Summary Report"}
          </h2>
          <p className="text-xs text-gray-500 mt-1">
            {isTh ? "พิมพ์เมื่อ" : "Printed on"}: {new Date().toLocaleString(isTh ? "th-TH" : "en-US")}
          </p>
        </div>

        {/* Application Info */}
        <section className="mb-6">
          <h3 className="text-base font-bold text-green-800 border-b border-green-200 pb-1 mb-3">
            {isTh ? "ข้อมูลคำขอ" : "Application Information"}
          </h3>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="py-1.5 text-gray-500 w-40">{isTh ? "เลขที่คำขอ" : "Application No."}</td>
                <td className="py-1.5 font-medium">{app.applicationNumber}</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-1.5 text-gray-500">{isTh ? "ประเภทบริการ" : "Service Type"}</td>
                <td className="py-1.5 font-medium">{t(`service.${app.serviceType}`)}</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-1.5 text-gray-500">{isTh ? "สถานะ" : "Status"}</td>
                <td className="py-1.5 font-semibold">{isTh ? appStatus.th : appStatus.en}</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-1.5 text-gray-500">{isTh ? "วันที่ยื่น" : "Submitted"}</td>
                <td className="py-1.5">{app.createdAt ? new Date(app.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}</td>
              </tr>
            </tbody>
          </table>
        </section>

        {/* Applicant Info */}
        <section className="mb-6">
          <h3 className="text-base font-bold text-green-800 border-b border-green-200 pb-1 mb-3">
            {isTh ? "ข้อมูลผู้ยื่นคำขอ" : "Applicant Information"}
          </h3>
          <table className="w-full text-sm">
            <tbody>
              <tr className="border-b border-gray-100">
                <td className="py-1.5 text-gray-500 w-40">{isTh ? "ชื่อ-สกุล" : "Full Name"}</td>
                <td className="py-1.5 font-medium">{app.applicantName || "-"}</td>
              </tr>
              <tr className="border-b border-gray-100">
                <td className="py-1.5 text-gray-500">{isTh ? "ประเภทผู้ยื่น" : "Applicant Type"}</td>
                <td className="py-1.5">{app.applicantType === "juristic" ? (isTh ? "นิติบุคคล" : "Juristic Person") : (isTh ? "บุคคลธรรมดา" : "Individual")}</td>
              </tr>
              {app.companyName && (
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-500">{isTh ? "ชื่อบริษัท" : "Company"}</td>
                  <td className="py-1.5">{app.companyName}</td>
                </tr>
              )}
              {formData?.citizenId && (
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-500">{isTh ? "เลขบัตรประชาชน" : "Citizen ID"}</td>
                  <td className="py-1.5">{formData.citizenId}</td>
                </tr>
              )}
              {formData?.province && (
                <tr className="border-b border-gray-100">
                  <td className="py-1.5 text-gray-500">{isTh ? "จังหวัด" : "Province"}</td>
                  <td className="py-1.5">{formData.province}</td>
                </tr>
              )}
            </tbody>
          </table>
        </section>

        {/* Auto-Verification Result */}
        {qualResult && (
          <section className="mb-6">
            <h3 className="text-base font-bold text-green-800 border-b border-green-200 pb-1 mb-3">
              {isTh ? "ผลการตรวจสอบคุณสมบัติอัตโนมัติ" : "Automated Qualification Verification Result"}
            </h3>
            <div className={`px-3 py-2 rounded text-sm font-medium mb-3 ${
              qualResult.overallPassed ? "bg-green-50 text-green-800 border border-green-200" : "bg-red-50 text-red-800 border border-red-200"
            }`}>
              {qualResult.overallPassed
                ? (isTh ? "✓ ผ่านการตรวจสอบคุณสมบัติอัตโนมัติ" : "✓ Passed automated qualification verification")
                : (isTh ? "✗ ไม่ผ่านการตรวจสอบคุณสมบัติอัตโนมัติ" : "✗ Failed automated qualification verification")
              }
            </div>
            {qualResult.verifiedAt && (
              <p className="text-xs text-gray-500 mb-2">
                {isTh ? "ตรวจสอบเมื่อ" : "Verified at"}: {new Date(qualResult.verifiedAt).toLocaleString(isTh ? "th-TH" : "en-US")}
              </p>
            )}
            {qualResult.results && (
              <table className="w-full text-xs border border-gray-200 rounded">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left px-2 py-1.5 border-b">{isTh ? "รายการ" : "Check Item"}</th>
                    <th className="text-center px-2 py-1.5 border-b w-20">{isTh ? "ผล" : "Result"}</th>
                    <th className="text-left px-2 py-1.5 border-b">{isTh ? "รายละเอียด" : "Details"}</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.entries(qualResult.results).map(([key, val]: [string, any]) => (
                    <tr key={key} className="border-b border-gray-100">
                      <td className="px-2 py-1.5 font-medium">{key}</td>
                      <td className="px-2 py-1.5 text-center">
                        {val.passed ? (
                          <span className="text-green-600 font-semibold">{isTh ? "ผ่าน" : "Pass"}</span>
                        ) : (
                          <span className="text-red-600 font-semibold">{isTh ? "ไม่ผ่าน" : "Fail"}</span>
                        )}
                      </td>
                      <td className="px-2 py-1.5 text-gray-600">{val.message || "-"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        )}

        {/* Checklist Verification Results */}
        {Object.keys(grouped).length > 0 && (
          <section className="mb-6">
            <h3 className="text-base font-bold text-green-800 border-b border-green-200 pb-1 mb-3">
              {isTh ? "ผลการตรวจสอบ Checklist" : "Checklist Verification Results"}
            </h3>

            {Object.entries(grouped).map(([category, items]) => {
              const catLabel = categoryLabels[category] || { th: category, en: category };
              const passed = items.filter((i: any) => i.status === "passed").length;
              const failed = items.filter((i: any) => i.status === "failed").length;
              const pending = items.filter((i: any) => i.status === "pending").length;

              return (
                <div key={category} className="mb-4">
                  <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-t border border-gray-200">
                    <h4 className="text-sm font-semibold text-gray-800">
                      {isTh ? catLabel.th : catLabel.en}
                    </h4>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-green-600">✓ {passed}</span>
                      <span className="text-red-600">✗ {failed}</span>
                      <span className="text-gray-400">○ {pending}</span>
                    </div>
                  </div>
                  <table className="w-full text-xs border border-t-0 border-gray-200">
                    <thead>
                      <tr className="bg-gray-50/50">
                        <th className="text-left px-2 py-1.5 border-b w-8">#</th>
                        <th className="text-left px-2 py-1.5 border-b">{isTh ? "รายการ" : "Item"}</th>
                        <th className="text-center px-2 py-1.5 border-b w-16">{isTh ? "ผล" : "Result"}</th>
                        <th className="text-left px-2 py-1.5 border-b w-32">{isTh ? "ผู้ตรวจ" : "Reviewer"}</th>
                        <th className="text-left px-2 py-1.5 border-b w-28">{isTh ? "วันที่" : "Date"}</th>
                        <th className="text-left px-2 py-1.5 border-b">{isTh ? "หมายเหตุ" : "Remarks"}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item: any, idx: number) => (
                        <tr key={item.id} className="border-b border-gray-100">
                          <td className="px-2 py-1.5 text-gray-400">{idx + 1}</td>
                          <td className="px-2 py-1.5 font-medium">{item.checkItemLabel}</td>
                          <td className="px-2 py-1.5 text-center">
                            {item.status === "passed" ? (
                              <span className="text-green-600 font-semibold">{isTh ? "ผ่าน" : "Pass"}</span>
                            ) : item.status === "failed" ? (
                              <span className="text-red-600 font-semibold">{isTh ? "ไม่ผ่าน" : "Fail"}</span>
                            ) : (
                              <span className="text-gray-400">{isTh ? "รอ" : "Pending"}</span>
                            )}
                          </td>
                          <td className="px-2 py-1.5 text-gray-600">{item.reviewerName || "-"}</td>
                          <td className="px-2 py-1.5 text-gray-500">
                            {item.reviewedAt ? new Date(item.reviewedAt).toLocaleDateString(isTh ? "th-TH" : "en-US") : "-"}
                          </td>
                          <td className="px-2 py-1.5 text-gray-600 max-w-[150px] truncate">{item.remarks || "-"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })}
          </section>
        )}

        {/* Re-verification Audit Log */}
        {reverifyLogs && (reverifyLogs as any[]).length > 0 && (
          <section className="mb-6">
            <h3 className="text-base font-bold text-green-800 border-b border-green-200 pb-1 mb-3">
              {isTh ? "ประวัติการตรวจสอบซ้ำ (Audit Log)" : "Re-verification Audit Log"}
            </h3>
            <table className="w-full text-xs border border-gray-200">
              <thead>
                <tr className="bg-gray-50">
                  <th className="text-left px-2 py-1.5 border-b">{isTh ? "วันที่" : "Date"}</th>
                  <th className="text-left px-2 py-1.5 border-b">{isTh ? "ผู้ดำเนินการ" : "User"}</th>
                  <th className="text-left px-2 py-1.5 border-b">{isTh ? "การดำเนินการ" : "Action"}</th>
                  <th className="text-left px-2 py-1.5 border-b">{isTh ? "เหตุผล" : "Reason"}</th>
                </tr>
              </thead>
              <tbody>
                {(reverifyLogs as any[])
                  .filter(log => log.action === "reverify_unlock" || log.action === "unauthorized_reverify_attempt")
                  .map((log: any) => {
                    const details = typeof log.details === "string" ? JSON.parse(log.details) : log.details;
                    return (
                      <tr key={log.id} className="border-b border-gray-100">
                        <td className="px-2 py-1.5">
                          {new Date(log.createdAt).toLocaleString(isTh ? "th-TH" : "en-US", {
                            year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                          })}
                        </td>
                        <td className="px-2 py-1.5 font-medium">{log.userName || "-"}</td>
                        <td className="px-2 py-1.5">
                          {log.action === "reverify_unlock"
                            ? (isTh ? "ปลดล็อกตรวจสอบซ้ำ" : "Unlocked for re-verification")
                            : (isTh ? "พยายามปลดล็อก (ไม่มีสิทธิ์)" : "Unauthorized unlock attempt")
                          }
                        </td>
                        <td className="px-2 py-1.5 text-gray-600">{details?.reason || "-"}</td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </section>
        )}

        {/* Digital Signature Section */}
        {(docSignature as any) && (
          <section className="mb-6 mt-8">
            <h3 className="text-base font-bold text-green-800 border-b border-green-200 pb-1 mb-4">
              {isTh ? "ลายมือชื่อดิจิทัล (Digital Signature)" : "Digital Signature"}
            </h3>
            <div className="border-2 border-green-200 rounded-lg p-5 bg-green-50/30">
              <div className="flex items-start justify-between gap-6">
                {/* Signature Info */}
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2 mb-3">
                    <Shield className="h-5 w-5 text-green-700" />
                    <span className="text-sm font-bold text-green-800">
                      {isTh ? "เอกสารนี้ได้รับการลงนามดิจิทัลแล้ว" : "This document has been digitally signed"}
                    </span>
                  </div>

                  <table className="text-xs">
                    <tbody>
                      <tr>
                        <td className="py-1 pr-4 text-gray-500 font-medium">{isTh ? "ผู้ลงนาม" : "Signed by"}</td>
                        <td className="py-1 font-semibold text-gray-800">{(docSignature as any).signedByName}</td>
                      </tr>
                      {(docSignature as any).signedByPosition && (
                        <tr>
                          <td className="py-1 pr-4 text-gray-500 font-medium">{isTh ? "ตำแหน่ง" : "Position"}</td>
                          <td className="py-1 text-gray-800">{(docSignature as any).signedByPosition}</td>
                        </tr>
                      )}
                      <tr>
                        <td className="py-1 pr-4 text-gray-500 font-medium">{isTh ? "วันที่ลงนาม" : "Signed on"}</td>
                        <td className="py-1 text-gray-800">
                          {new Date((docSignature as any).createdAt).toLocaleString(isTh ? "th-TH" : "en-US", {
                            year: "numeric", month: "long", day: "numeric",
                            hour: "2-digit", minute: "2-digit",
                          })}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1 pr-4 text-gray-500 font-medium">{isTh ? "รหัสยืนยัน" : "Verification Code"}</td>
                        <td className="py-1 font-mono font-bold text-green-800 tracking-wider text-sm">
                          {(docSignature as any).verificationCode}
                        </td>
                      </tr>
                      <tr>
                        <td className="py-1 pr-4 text-gray-500 font-medium">{isTh ? "ลายเซ็นดิจิทัล (SHA-256)" : "Digital Hash (SHA-256)"}</td>
                        <td className="py-1 font-mono text-[9px] text-gray-600 break-all">
                          {(docSignature as any).signatureHash}
                        </td>
                      </tr>
                    </tbody>
                  </table>

                  {/* Signature Image */}
                  {(docSignature as any).signatureImageUrl && (
                    <div className="mt-3 pt-3 border-t border-green-200">
                      <p className="text-[10px] text-gray-500 mb-1">{isTh ? "ลายเซ็น:" : "Signature:"}</p>
                      <img
                        src={(docSignature as any).signatureImageUrl}
                        alt="Digital Signature"
                        className="h-16 object-contain"
                      />
                    </div>
                  )}
                </div>

                {/* QR Code */}
                {(docSignature as any).qrCodeDataUrl && (
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <img
                      src={(docSignature as any).qrCodeDataUrl}
                      alt="QR Verification Code"
                      className="w-32 h-32 border border-green-200 rounded-lg"
                    />
                    <p className="text-[9px] text-gray-500 text-center max-w-[130px]">
                      {isTh
                        ? "สแกน QR Code เพื่อตรวจสอบความถูกต้องของเอกสาร"
                        : "Scan QR Code to verify document authenticity"}
                    </p>
                  </div>
                )}
              </div>

              {/* Legal notice */}
              <div className="mt-4 pt-3 border-t border-green-200">
                <p className="text-[9px] text-gray-500 italic">
                  {isTh
                    ? "เอกสารนี้ได้รับการลงนามดิจิทัลตาม พ.ร.บ.ว่าด้วยธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ. 2544 สามารถตรวจสอบความถูกต้องได้โดยสแกน QR Code หรือเข้าเว็บไซต์ระบบบริการอัจฉริยะ กรมป่าไม้"
                    : "This document has been digitally signed under the Electronic Transactions Act B.E. 2544. Verify authenticity by scanning the QR Code or visiting the Forest Smart Service Platform."}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Unsigned notice */}
        {!(docSignature as any) && (
          <section className="mb-6 mt-8">
            <div className="border-2 border-dashed border-amber-300 rounded-lg p-4 bg-amber-50/30 text-center">
              <p className="text-sm text-amber-700 font-medium">
                {isTh
                  ? "⚠ เอกสารนี้ยังไม่ได้รับการลงนามดิจิทัล"
                  : "⚠ This document has not been digitally signed"}
              </p>
              <p className="text-xs text-amber-600 mt-1">
                {isTh
                  ? "กรุณาติดต่อเจ้าหน้าที่เพื่อลงนามรับรองเอกสาร"
                  : "Please contact an officer to sign and certify this document"}
              </p>
            </div>
          </section>
        )}

        {/* Footer */}
        <div className="border-t-2 border-green-700 pt-3 mt-8 text-center text-xs text-gray-500">
          <p>{isTh ? "เอกสารนี้สร้างจากระบบบริการอัจฉริยะ กรมป่าไม้" : "This document was generated by the Forest Smart Service Platform"}</p>
          <p className="mt-0.5">{isTh ? "เลขที่คำขอ" : "Application"}: {app.applicationNumber} | {isTh ? "พิมพ์เมื่อ" : "Printed"}: {new Date().toLocaleString(isTh ? "th-TH" : "en-US")}</p>
        </div>

        {/* Print & PDF buttons (no-print) */}
        <div className="no-print fixed bottom-6 right-6 flex gap-2">
          <button
            onClick={() => {
              setPdfGenerating(true);
              generatePdfMutation.mutate({ applicationId: appId });
            }}
            disabled={pdfGenerating}
            className="bg-blue-600 text-white px-5 py-3 rounded-lg shadow-lg hover:bg-blue-700 transition font-medium text-sm flex items-center gap-2 disabled:opacity-60"
          >
            {pdfGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
            {pdfGenerating ? (isTh ? "กำลังสร้าง..." : "Generating...") : (isTh ? "📥 ดาวน์โหลด PDF" : "📥 Download PDF")}
          </button>
          <button
            onClick={() => window.print()}
            className="bg-green-700 text-white px-6 py-3 rounded-lg shadow-lg hover:bg-green-800 transition font-medium text-sm"
          >
            {isTh ? "🖨️ พิมพ์รายงาน" : "🖨️ Print Report"}
          </button>
          <button
            onClick={() => window.history.back()}
            className="bg-gray-600 text-white px-4 py-3 rounded-lg shadow-lg hover:bg-gray-700 transition text-sm"
          >
            {isTh ? "← กลับ" : "← Back"}
          </button>
        </div>
      </div>
    </>
  );
}

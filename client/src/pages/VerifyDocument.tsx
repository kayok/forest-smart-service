import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { useParams } from "wouter";
import { useState } from "react";
import { Shield, CheckCircle2, XCircle, AlertTriangle, Loader2, Search, FileText, User, Calendar, Hash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function VerifyDocument() {
  const { language } = useI18n();
  const isTh = language === "th";
  const params = useParams<{ code?: string }>();
  const [manualCode, setManualCode] = useState(params.code || "");
  const [searchCode, setSearchCode] = useState(params.code || "");

  const { data: result, isLoading, error } = trpc.documentSignature.verify.useQuery(
    { code: searchCode },
    { enabled: !!searchCode && searchCode.length > 5 }
  );

  const handleSearch = () => {
    if (manualCode.trim()) {
      setSearchCode(manualCode.trim());
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-emerald-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-800 to-emerald-900 text-white">
        <div className="max-w-3xl mx-auto px-4 py-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <Shield className="h-8 w-8" />
            <h1 className="text-2xl font-bold">
              {isTh ? "ตรวจสอบเอกสารดิจิทัล" : "Document Verification"}
            </h1>
          </div>
          <p className="text-green-200 text-sm">
            {isTh
              ? "ระบบตรวจสอบความถูกต้องของเอกสาร กรมป่าไม้"
              : "Royal Forest Department — Document Authenticity Verification"}
          </p>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8">
        {/* Search Box */}
        <div className="bg-white rounded-xl shadow-lg border p-6 mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {isTh ? "กรอกรหัสยืนยันเอกสาร" : "Enter Document Verification Code"}
          </label>
          <div className="flex gap-2">
            <Input
              value={manualCode}
              onChange={(e) => setManualCode(e.target.value)}
              placeholder="RFD-XXXX-XXXX-XXXX"
              className="font-mono text-lg tracking-wider"
              onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            <Button
              onClick={handleSearch}
              className="bg-green-700 hover:bg-green-800 text-white px-6"
            >
              <Search className="h-4 w-4 mr-2" />
              {isTh ? "ตรวจสอบ" : "Verify"}
            </Button>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div className="text-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-green-600 mx-auto mb-3" />
            <p className="text-gray-500">{isTh ? "กำลังตรวจสอบ..." : "Verifying..."}</p>
          </div>
        )}

        {/* Result */}
        {result && !isLoading && (
          <div className="bg-white rounded-xl shadow-lg border overflow-hidden">
            {/* Status Banner */}
            <div className={`p-6 ${
              result.valid
                ? "bg-gradient-to-r from-green-50 to-emerald-50 border-b-2 border-green-200"
                : result.revoked
                  ? "bg-gradient-to-r from-red-50 to-orange-50 border-b-2 border-red-200"
                  : "bg-gradient-to-r from-amber-50 to-yellow-50 border-b-2 border-amber-200"
            }`}>
              <div className="flex items-center gap-4">
                {result.valid ? (
                  <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  </div>
                ) : result.revoked ? (
                  <div className="w-14 h-14 rounded-full bg-red-100 flex items-center justify-center">
                    <XCircle className="h-8 w-8 text-red-600" />
                  </div>
                ) : (
                  <div className="w-14 h-14 rounded-full bg-amber-100 flex items-center justify-center">
                    <AlertTriangle className="h-8 w-8 text-amber-600" />
                  </div>
                )}
                <div>
                  <h2 className={`text-xl font-bold ${
                    result.valid ? "text-green-800" : result.revoked ? "text-red-800" : "text-amber-800"
                  }`}>
                    {result.valid
                      ? (isTh ? "เอกสารถูกต้อง" : "Document is Valid")
                      : result.revoked
                        ? (isTh ? "ลายเซ็นถูกเพิกถอน" : "Signature Revoked")
                        : (isTh ? "ไม่พบเอกสาร" : "Document Not Found")
                    }
                  </h2>
                  <p className={`text-sm mt-0.5 ${
                    result.valid ? "text-green-600" : result.revoked ? "text-red-600" : "text-amber-600"
                  }`}>
                    {result.valid
                      ? (isTh ? "เอกสารนี้ได้รับการลงนามดิจิทัลอย่างถูกต้อง" : "This document has been digitally signed and verified")
                      : result.revoked
                        ? (isTh ? "ลายเซ็นดิจิทัลของเอกสารนี้ถูกเพิกถอนแล้ว" : "The digital signature of this document has been revoked")
                        : (isTh ? "ไม่พบรหัสยืนยันนี้ในระบบ" : "This verification code was not found in the system")
                    }
                  </p>
                </div>
              </div>
            </div>

            {/* Signature Details */}
            {result.signature && (
              <div className="p-6 space-y-6">
                {/* Signer Info */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <User className="h-4 w-4 text-green-600" />
                    {isTh ? "ข้อมูลผู้ลงนาม" : "Signer Information"}
                  </h3>
                  <div className="grid grid-cols-2 gap-y-2 text-sm bg-gray-50 rounded-lg p-4">
                    <span className="text-gray-500">{isTh ? "ชื่อผู้ลงนาม" : "Signed by"}</span>
                    <span className="font-semibold">{result.signature.signedByName}</span>
                    {result.signature.signedByPosition && (
                      <>
                        <span className="text-gray-500">{isTh ? "ตำแหน่ง" : "Position"}</span>
                        <span>{result.signature.signedByPosition}</span>
                      </>
                    )}
                    {result.signature.signedByRole && (
                      <>
                        <span className="text-gray-500">{isTh ? "บทบาท" : "Role"}</span>
                        <span className="capitalize">{result.signature.signedByRole}</span>
                      </>
                    )}
                    <span className="text-gray-500">{isTh ? "วันที่ลงนาม" : "Signed on"}</span>
                    <span>
                      {new Date(result.signature.createdAt).toLocaleString(isTh ? "th-TH" : "en-US", {
                        year: "numeric", month: "long", day: "numeric",
                        hour: "2-digit", minute: "2-digit",
                      })}
                    </span>
                  </div>
                </div>

                {/* Verification Details */}
                <div>
                  <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                    <Hash className="h-4 w-4 text-green-600" />
                    {isTh ? "รายละเอียดการยืนยัน" : "Verification Details"}
                  </h3>
                  <div className="bg-gray-50 rounded-lg p-4 space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <span className="text-gray-500 shrink-0 w-32">{isTh ? "รหัสยืนยัน" : "Code"}</span>
                      <span className="font-mono font-bold text-green-800 tracking-wider">
                        {result.signature.verificationCode}
                      </span>
                    </div>
                    {result.signature.signatureHash && (
                      <div className="flex items-start gap-2">
                        <span className="text-gray-500 shrink-0 w-32">SHA-256</span>
                        <span className="font-mono text-xs text-gray-600 break-all">
                          {result.signature.signatureHash}
                        </span>
                      </div>
                    )}
                    {result.signature.documentType && (
                      <div className="flex items-start gap-2">
                        <span className="text-gray-500 shrink-0 w-32">{isTh ? "ประเภทเอกสาร" : "Document Type"}</span>
                        <span>
                          {result.signature.documentType === "verification_report"
                            ? (isTh ? "รายงานผลการตรวจสอบ" : "Verification Report")
                            : result.signature.documentType === "inspection_report"
                              ? (isTh ? "รายงานการตรวจสอบพื้นที่" : "Inspection Report")
                              : (isTh ? "ใบอนุญาต" : "Permit Certificate")
                          }
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Application Info */}
                {result.application && (
                  <div>
                    <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                      <FileText className="h-4 w-4 text-green-600" />
                      {isTh ? "ข้อมูลคำขอ" : "Application Information"}
                    </h3>
                    <div className="grid grid-cols-2 gap-y-2 text-sm bg-gray-50 rounded-lg p-4">
                      <span className="text-gray-500">{isTh ? "เลขที่คำขอ" : "Application No."}</span>
                      <span className="font-mono font-semibold">{result.application.applicationNumber}</span>
                      <span className="text-gray-500">{isTh ? "ผู้ยื่นคำขอ" : "Applicant"}</span>
                      <span>{result.application.applicantName}</span>
                      <span className="text-gray-500">{isTh ? "สถานะ" : "Status"}</span>
                      <span className="capitalize">{result.application.status?.replace(/_/g, " ")}</span>
                      <span className="text-gray-500">{isTh ? "วันที่ยื่น" : "Submitted"}</span>
                      <span>
                        {new Date(result.application.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US", {
                          year: "numeric", month: "long", day: "numeric",
                        })}
                      </span>
                    </div>
                  </div>
                )}

                {/* Revoked Reason */}
                {result.revoked && result.signature.revokedReason && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <h3 className="text-sm font-semibold text-red-700 mb-1">
                      {isTh ? "เหตุผลการเพิกถอน" : "Revocation Reason"}
                    </h3>
                    <p className="text-sm text-red-600">{result.signature.revokedReason}</p>
                  </div>
                )}
              </div>
            )}

            {/* Not Found */}
            {!result.signature && !result.valid && (
              <div className="p-8 text-center">
                <AlertTriangle className="h-12 w-12 text-amber-400 mx-auto mb-3" />
                <p className="text-gray-600">
                  {isTh
                    ? "ไม่พบรหัสยืนยันนี้ในระบบ กรุณาตรวจสอบรหัสอีกครั้ง"
                    : "This verification code was not found. Please check the code and try again."}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Initial state - no search yet */}
        {!result && !isLoading && !searchCode && (
          <div className="text-center py-12">
            <Shield className="h-16 w-16 text-green-200 mx-auto mb-4" />
            <p className="text-gray-500">
              {isTh
                ? "กรอกรหัสยืนยันเอกสารหรือสแกน QR Code จากเอกสารที่ต้องการตรวจสอบ"
                : "Enter the document verification code or scan the QR Code from the document you want to verify"}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-gray-400">
          <p>{isTh ? "ระบบบริการอัจฉริยะ กรมป่าไม้" : "Forest Smart Service Platform — Royal Forest Department"}</p>
          <p className="mt-1">
            {isTh
              ? "ลายเซ็นดิจิทัลตาม พ.ร.บ.ว่าด้วยธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ. 2544"
              : "Digital signatures under the Electronic Transactions Act B.E. 2544"}
          </p>
        </div>
      </div>
    </div>
  );
}

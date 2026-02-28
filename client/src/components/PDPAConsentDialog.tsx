import { useState, useRef, useEffect } from "react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Shield, FileText, ScrollText, ExternalLink, AlertTriangle } from "lucide-react";

interface PDPAConsentDialogProps {
  open: boolean;
  onConsent: () => void;
  onDecline: () => void;
  onClose: () => void;
}

export default function PDPAConsentDialog({ open, onConsent, onDecline, onClose }: PDPAConsentDialogProps) {
  const { language } = useI18n();
  const isTh = language === "th";
  const [hasReadPrivacy, setHasReadPrivacy] = useState(false);
  const [hasReadTerms, setHasReadTerms] = useState(false);
  const [agreedPrivacy, setAgreedPrivacy] = useState(false);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [showDeclineWarning, setShowDeclineWarning] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const [scrolledToBottom, setScrolledToBottom] = useState(false);

  // Reset state when dialog opens
  useEffect(() => {
    if (open) {
      setHasReadPrivacy(false);
      setHasReadTerms(false);
      setAgreedPrivacy(false);
      setAgreedTerms(false);
      setShowDeclineWarning(false);
      setScrolledToBottom(false);
    }
  }, [open]);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollRef.current;
      if (scrollTop + clientHeight >= scrollHeight - 20) {
        setScrolledToBottom(true);
      }
    }
  };

  const canConsent = agreedPrivacy && agreedTerms;

  const handleDecline = () => {
    if (!showDeclineWarning) {
      setShowDeclineWarning(true);
      return;
    }
    onDecline();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-2xl max-h-[90vh] flex flex-col p-0">
        <DialogHeader className="px-6 pt-6 pb-4 border-b shrink-0">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <Shield className="h-5 w-5 text-emerald-600" />
            {isTh ? "ความยินยอมในการเก็บรวบรวมข้อมูลส่วนบุคคล" : "Personal Data Collection Consent"}
          </DialogTitle>
          <DialogDescription>
            {isTh
              ? "กรุณาอ่านและให้ความยินยอมก่อนดำเนินการยื่นคำขอ ตาม พ.ร.บ. คุ้มครองข้อมูลส่วนบุคคล พ.ศ. 2562 (PDPA)"
              : "Please read and provide your consent before submitting an application, per the Personal Data Protection Act B.E. 2562 (PDPA)"}
          </DialogDescription>
        </DialogHeader>

        <div ref={scrollRef} onScroll={handleScroll} className="flex-1 overflow-y-auto px-6 py-4 space-y-5">
          {/* Summary of data collected */}
          <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <h3 className="font-semibold text-amber-800 dark:text-amber-300 text-sm mb-2 flex items-center gap-2">
              <ScrollText className="h-4 w-4" />
              {isTh ? "ข้อมูลที่จะถูกเก็บรวบรวม" : "Data to be Collected"}
            </h3>
            <ul className="text-xs text-amber-700 dark:text-amber-400 space-y-1 ml-4 list-disc">
              <li>{isTh ? "ชื่อ-นามสกุล, เลขประจำตัวประชาชน, ที่อยู่" : "Full name, National ID, Address"}</li>
              <li>{isTh ? "หมายเลขโทรศัพท์, อีเมล" : "Phone number, Email"}</li>
              <li>{isTh ? "สำเนาบัตรประชาชน, สำเนาทะเบียนบ้าน" : "ID card copy, House registration copy"}</li>
              <li>{isTh ? "สำเนาโฉนดที่ดิน หรือเอกสารสิทธิ์" : "Land title deed or rights documents"}</li>
              <li>{isTh ? "แผนที่, แผนผังโครงการ, และเอกสารประกอบอื่นๆ" : "Maps, project plans, and other supporting documents"}</li>
            </ul>
          </div>

          {/* Purpose */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <h3 className="font-semibold text-blue-800 dark:text-blue-300 text-sm mb-2">
              {isTh ? "วัตถุประสงค์" : "Purpose"}
            </h3>
            <p className="text-xs text-blue-700 dark:text-blue-400">
              {isTh
                ? "ข้อมูลจะถูกใช้เพื่อดำเนินการตามคำขออนุญาตเข้าทำประโยชน์ในเขตป่าและเขตป่าสงวนแห่งชาติ ตรวจสอบคุณสมบัติ ติดต่อสื่อสาร ออกใบอนุญาต และจัดทำสถิติ ตามพระราชบัญญัติป่าไม้ พ.ศ. 2484 และพระราชบัญญัติป่าสงวนแห่งชาติ พ.ศ. 2507"
                : "Data will be used to process forest area and national forest reserve utilization permit applications, verify qualifications, communicate, issue permits, and compile statistics under the Forest Act B.E. 2484 and National Forest Reserve Act B.E. 2507."}
            </p>
          </div>

          {/* Links to full documents */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <a
              href="/privacy-policy"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setHasReadPrivacy(true)}
              className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center shrink-0">
                <Shield className="h-5 w-5 text-emerald-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{isTh ? "นโยบายคุ้มครองข้อมูลส่วนบุคคล" : "Privacy Policy"}</p>
                <p className="text-xs text-muted-foreground">{isTh ? "คลิกเพื่ออ่านฉบับเต็ม" : "Click to read full document"}</p>
              </div>
              <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
            </a>
            <a
              href="/terms-of-service"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setHasReadTerms(true)}
              className="flex items-center gap-3 p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
            >
              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center shrink-0">
                <FileText className="h-5 w-5 text-blue-600" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">{isTh ? "ข้อกำหนดและเงื่อนไขการใช้บริการ" : "Terms of Service"}</p>
                <p className="text-xs text-muted-foreground">{isTh ? "คลิกเพื่ออ่านฉบับเต็ม" : "Click to read full document"}</p>
              </div>
              <ExternalLink className="h-4 w-4 text-muted-foreground shrink-0" />
            </a>
          </div>

          {/* Consent checkboxes */}
          <div className="space-y-3 pt-2">
            <label className="flex items-start gap-3 cursor-pointer group">
              <Checkbox
                checked={agreedPrivacy}
                onCheckedChange={(v) => setAgreedPrivacy(v === true)}
                className="mt-0.5"
              />
              <span className="text-sm text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                {isTh
                  ? "ข้าพเจ้าได้อ่านและยอมรับนโยบายคุ้มครองข้อมูลส่วนบุคคลของกรมป่าไม้ และยินยอมให้เก็บรวบรวม ใช้ และเปิดเผยข้อมูลส่วนบุคคลตามวัตถุประสงค์ที่ระบุไว้"
                  : "I have read and accept the Royal Forest Department's Privacy Policy and consent to the collection, use, and disclosure of my personal data for the stated purposes."}
              </span>
            </label>
            <label className="flex items-start gap-3 cursor-pointer group">
              <Checkbox
                checked={agreedTerms}
                onCheckedChange={(v) => setAgreedTerms(v === true)}
                className="mt-0.5"
              />
              <span className="text-sm text-foreground group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                {isTh
                  ? "ข้าพเจ้าได้อ่านและยอมรับข้อกำหนดและเงื่อนไขการใช้บริการของระบบบริการอัจฉริยะกรมป่าไม้"
                  : "I have read and accept the Terms of Service of the Forest Smart Service system."}
              </span>
            </label>
          </div>

          {/* Decline warning */}
          {showDeclineWarning && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-red-800 dark:text-red-300">
                  {isTh ? "คำเตือน" : "Warning"}
                </p>
                <p className="text-xs text-red-700 dark:text-red-400 mt-1">
                  {isTh
                    ? "หากท่านไม่ยินยอม ท่านจะไม่สามารถยื่นคำขออนุญาตผ่านระบบออนไลน์ได้ ท่านสามารถยื่นคำขอด้วยตนเองที่สำนักงานกรมป่าไม้หรือสำนักจัดการทรัพยากรป่าไม้ในพื้นที่แทน"
                    : "If you decline, you will not be able to submit applications through the online system. You may submit applications in person at the Royal Forest Department office or regional Forest Resource Management Office instead."}
                </p>
                <Button
                  variant="destructive"
                  size="sm"
                  className="mt-3"
                  onClick={onDecline}
                >
                  {isTh ? "ยืนยันไม่ยินยอม" : "Confirm Decline"}
                </Button>
              </div>
            </div>
          )}

          {/* Rights reminder */}
          <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 text-xs text-muted-foreground">
            <p>
              {isTh
                ? "หมายเหตุ: ท่านมีสิทธิถอนความยินยอมได้ตลอดเวลา โดยติดต่อเจ้าหน้าที่คุ้มครองข้อมูลส่วนบุคคล (DPO) ที่ dpo@forest.go.th หรือโทร 02-561-4292-3 ต่อ 5555 การถอนความยินยอมจะไม่กระทบต่อการประมวลผลที่ได้ดำเนินการไปแล้วก่อนหน้า"
                : "Note: You may withdraw your consent at any time by contacting the Data Protection Officer (DPO) at dpo@forest.go.th or calling 02-561-4292-3 ext. 5555. Withdrawal will not affect processing already carried out."}
            </p>
          </div>
        </div>

        <DialogFooter className="px-6 py-4 border-t shrink-0 gap-2 sm:gap-0">
          {!showDeclineWarning && (
            <Button variant="outline" onClick={handleDecline}>
              {isTh ? "ไม่ยินยอม" : "Decline"}
            </Button>
          )}
          <Button
            onClick={onConsent}
            disabled={!canConsent}
            className="bg-emerald-600 hover:bg-emerald-700 text-white"
          >
            <Shield className="h-4 w-4 mr-2" />
            {isTh ? "ยินยอมและดำเนินการต่อ" : "Consent & Continue"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

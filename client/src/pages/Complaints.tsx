import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useLocation } from "wouter";
import { toast } from "sonner";
import {
  MessageSquareWarning, Send, ArrowLeft, CheckCircle2, Clock, AlertTriangle,
  FileText, ChevronRight, MessageCircle, Star,
} from "lucide-react";
import { useState } from "react";
import { SubNavTabs } from "@/components/SubNavTabs";

type ComplaintType = "delay" | "document_issue" | "officer_conduct" | "appeal" | "other";

const complaintTypes: { value: ComplaintType; labelTh: string; labelEn: string; descTh: string; descEn: string }[] = [
  { value: "delay", labelTh: "ล่าช้าเกินกำหนด", labelEn: "Processing Delay", descTh: "คำขอไม่ได้รับการดำเนินการภายในระยะเวลาที่กำหนด", descEn: "Application not processed within specified timeframe" },
  { value: "document_issue", labelTh: "ปัญหาเอกสาร", labelEn: "Document Issue", descTh: "ถูกปฏิเสธเอกสารโดยไม่มีเหตุผลที่ชัดเจน", descEn: "Documents rejected without clear justification" },
  { value: "officer_conduct", labelTh: "พฤติกรรมเจ้าหน้าที่", labelEn: "Officer Conduct", descTh: "ปัญหาเกี่ยวกับการให้บริการของเจ้าหน้าที่", descEn: "Issues with officer service quality" },
  { value: "appeal", labelTh: "อุทธรณ์คำสั่ง", labelEn: "Appeal Decision", descTh: "ไม่เห็นด้วยกับผลการพิจารณาคำขอ", descEn: "Disagree with application decision" },
  { value: "other", labelTh: "อื่นๆ", labelEn: "Other", descTh: "ปัญหาอื่นๆ ที่ไม่อยู่ในหมวดหมู่ข้างต้น", descEn: "Other issues not listed above" },
];

export default function Complaints() {
  const { user } = useAuth();
  const { language } = useI18n();
  const [, setLocation] = useLocation();
  const isEn = language === "en";

  const [step, setStep] = useState(1);
  const [complaintType, setComplaintType] = useState<ComplaintType | "">("");
  const [applicationNumber, setApplicationNumber] = useState("");
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [ticketNumber, setTicketNumber] = useState("");

  const { data: myApps } = trpc.application.myApplications.useQuery();

  const handleSubmit = () => {
    if (!complaintType || !subject || !description) {
      toast.error(isEn ? "Please fill all required fields" : "กรุณากรอกข้อมูลที่จำเป็นให้ครบ");
      return;
    }
    // Generate ticket number
    const ticket = `CMP-${Date.now().toString(36).toUpperCase()}`;
    setTicketNumber(ticket);
    setSubmitted(true);
    toast.success(isEn ? "Complaint submitted successfully" : "ส่งเรื่องร้องเรียนสำเร็จ");
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">
          {isEn ? "Complaint Submitted" : "ส่งเรื่องร้องเรียนแล้ว"}
        </h2>
        <p className="text-muted-foreground mb-2">
          {isEn ? "Your complaint has been recorded. We will respond within 7 business days." : "เรื่องร้องเรียนของคุณถูกบันทึกแล้ว จะได้รับการตอบกลับภายใน 7 วันทำการ"}
        </p>
        <Card className="bg-muted/30 border-border mt-6 text-left">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-3">
              <FileText className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">{isEn ? "Ticket Number" : "เลขที่เรื่อง"}</p>
                <p className="font-mono font-bold text-foreground">{ticketNumber}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">{isEn ? "Expected Response" : "คาดว่าจะตอบกลับ"}</p>
                <p className="font-medium text-foreground">{isEn ? "Within 7 business days" : "ภายใน 7 วันทำการ"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex gap-3 justify-center mt-8">
          <Button variant="outline" onClick={() => setLocation("/applications")}>
            {isEn ? "View Applications" : "ดูคำขอของฉัน"}
          </Button>
          <Button onClick={() => setLocation("/")}>
            {isEn ? "Back to Home" : "กลับหน้าหลัก"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <SubNavTabs tabs={[
        { labelKey: "nav.messages", path: "/chat", icon: MessageCircle },
        { labelKey: "nav.complaints", path: "/complaints", icon: MessageSquareWarning },
        { labelKey: "nav.feedback", path: "/feedback", icon: Star },
      ]} />
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/applications")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <MessageSquareWarning className="h-6 w-6 text-primary" />
            {isEn ? "Submit Complaint / Appeal" : "ร้องเรียน / อุทธรณ์"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEn ? "Report issues or appeal decisions" : "แจ้งปัญหาหรืออุทธรณ์คำสั่ง"}
          </p>
        </div>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2">
        {[1, 2, 3].map(s => (
          <div key={s} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              step >= s ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
            }`}>
              {step > s ? <CheckCircle2 className="h-4 w-4" /> : s}
            </div>
            {s < 3 && <div className={`w-12 h-0.5 ${step > s ? "bg-primary" : "bg-muted"}`} />}
          </div>
        ))}
      </div>

      {/* Step 1: Type */}
      {step === 1 && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base">{isEn ? "1. Select Complaint Type" : "1. เลือกประเภทเรื่อง"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {complaintTypes.map(ct => (
              <button
                key={ct.value}
                onClick={() => { setComplaintType(ct.value); setStep(2); }}
                className={`w-full text-left p-4 rounded-lg border transition-all flex items-center gap-3 ${
                  complaintType === ct.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/30"
                }`}
              >
                <AlertTriangle className="h-5 w-5 text-muted-foreground shrink-0" />
                <div className="flex-1">
                  <p className="font-medium text-foreground text-sm">{isEn ? ct.labelEn : ct.labelTh}</p>
                  <p className="text-xs text-muted-foreground">{isEn ? ct.descEn : ct.descTh}</p>
                </div>
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </button>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Step 2: Details */}
      {step === 2 && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base">{isEn ? "2. Provide Details" : "2. ระบุรายละเอียด"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Related Application */}
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                {isEn ? "Related Application (Optional)" : "คำขอที่เกี่ยวข้อง (ไม่บังคับ)"}
              </label>
              <select
                value={applicationNumber}
                onChange={e => setApplicationNumber(e.target.value)}
                className="w-full p-2.5 rounded-lg border border-border bg-background text-foreground text-sm"
              >
                <option value="">{isEn ? "-- Select --" : "-- เลือก --"}</option>
                {(myApps || []).map((app: any) => (
                  <option key={app.id} value={app.applicationNumber}>{app.applicationNumber} - {app.purpose?.slice(0, 40)}</option>
                ))}
              </select>
            </div>

            {/* Subject */}
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                {isEn ? "Subject *" : "หัวข้อ *"}
              </label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder={isEn ? "Brief description of the issue" : "อธิบายปัญหาโดยสังเขป"}
                className="w-full p-2.5 rounded-lg border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            {/* Description */}
            <div>
              <label className="text-sm font-medium text-foreground mb-1.5 block">
                {isEn ? "Description *" : "รายละเอียด *"}
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder={isEn ? "Describe the issue in detail..." : "อธิบายรายละเอียดของปัญหา..."}
                className="w-full p-3 rounded-lg border border-border bg-background text-foreground text-sm resize-none h-32 focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(1)}>
                <ArrowLeft className="h-4 w-4 mr-2" /> {isEn ? "Back" : "กลับ"}
              </Button>
              <Button
                onClick={() => { if (subject && description) setStep(3); else toast.error(isEn ? "Please fill required fields" : "กรุณากรอกข้อมูลที่จำเป็น"); }}
                className="flex-1"
              >
                {isEn ? "Next" : "ถัดไป"} <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Step 3: Review & Submit */}
      {step === 3 && (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-base">{isEn ? "3. Review & Submit" : "3. ตรวจสอบและส่ง"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-muted/30 rounded-lg p-4 space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">{isEn ? "Type" : "ประเภท"}</p>
                <p className="text-sm font-medium text-foreground">
                  {isEn ? complaintTypes.find(c => c.value === complaintType)?.labelEn : complaintTypes.find(c => c.value === complaintType)?.labelTh}
                </p>
              </div>
              {applicationNumber && (
                <div>
                  <p className="text-xs text-muted-foreground">{isEn ? "Application" : "คำขอ"}</p>
                  <p className="text-sm font-medium text-foreground">{applicationNumber}</p>
                </div>
              )}
              <div>
                <p className="text-xs text-muted-foreground">{isEn ? "Subject" : "หัวข้อ"}</p>
                <p className="text-sm font-medium text-foreground">{subject}</p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{isEn ? "Description" : "รายละเอียด"}</p>
                <p className="text-sm text-foreground whitespace-pre-wrap">{description}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setStep(2)}>
                <ArrowLeft className="h-4 w-4 mr-2" /> {isEn ? "Edit" : "แก้ไข"}
              </Button>
              <Button onClick={handleSubmit} className="flex-1 bg-gradient-to-r from-green-600 to-emerald-700 text-white">
                <Send className="h-4 w-4 mr-2" /> {isEn ? "Submit Complaint" : "ส่งเรื่องร้องเรียน"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

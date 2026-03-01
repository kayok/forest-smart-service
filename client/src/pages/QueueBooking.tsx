import { useAuth } from "@/_core/hooks/useAuth";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Calendar, Clock, MapPin, CheckCircle2, AlertCircle, ArrowLeft, HelpCircle, Bookmark } from "lucide-react";
import { useState, useMemo } from "react";
import { useLocation } from "wouter";
import { SubNavTabs } from "@/components/SubNavTabs";

const timeSlots = [
  { value: "09:00", label: "09:00 - 10:00" },
  { value: "10:00", label: "10:00 - 11:00" },
  { value: "11:00", label: "11:00 - 12:00" },
  { value: "13:00", label: "13:00 - 14:00" },
  { value: "14:00", label: "14:00 - 15:00" },
  { value: "15:00", label: "15:00 - 16:00" },
];

export default function QueueBooking() {
  const { user } = useAuth();
  const { language } = useI18n();

  const [, setLocation] = useLocation();
  const isEn = language === "en";

  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [purpose, setPurpose] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Get user's applications that are in inspection-pending status
  const { data: myApps } = trpc.application.myApplications.useQuery();
  const inspectionApps = useMemo(() =>
    (myApps || []).filter((a: any) => ["inspection_scheduled", "under_review", "field_inspection"].includes(a.status)),
  [myApps]);

  const [selectedApp, setSelectedApp] = useState("");

  // Generate available dates (next 14 business days)
  const availableDates = useMemo(() => {
    const dates: string[] = [];
    const today = new Date();
    let d = new Date(today);
    d.setDate(d.getDate() + 3); // Start from 3 days ahead
    while (dates.length < 14) {
      const day = d.getDay();
      if (day !== 0 && day !== 6) { // Skip weekends
        dates.push(d.toISOString().split("T")[0]);
      }
      d.setDate(d.getDate() + 1);
    }
    return dates;
  }, []);

  const handleSubmit = () => {
    if (!selectedDate || !selectedTime || !selectedApp) {
      toast.error(isEn ? "Please fill all fields" : "กรุณากรอกข้อมูลให้ครบ");
      return;
    }
    // In a real system, this would call a tRPC mutation
    setSubmitted(true);
    toast.success(isEn ? "Queue booked successfully!" : "จองคิวสำเร็จ!", {
      description: isEn
        ? `Date: ${selectedDate}, Time: ${selectedTime}`
        : `วันที่: ${selectedDate}, เวลา: ${selectedTime}`,
    });
  };

  if (submitted) {
    return (
      <div className="max-w-lg mx-auto py-12 text-center">
        <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="h-8 w-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-foreground mb-3">
          {isEn ? "Queue Booked Successfully!" : "จองคิวสำเร็จ!"}
        </h2>
        <p className="text-muted-foreground mb-2">
          {isEn ? "Your inspection appointment has been scheduled." : "นัดหมายตรวจสอบพื้นที่ของคุณถูกบันทึกแล้ว"}
        </p>
        <Card className="bg-muted/30 border-border mt-6 text-left">
          <CardContent className="p-5 space-y-3">
            <div className="flex items-center gap-3">
              <Calendar className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">{isEn ? "Date" : "วันที่"}</p>
                <p className="font-medium text-foreground">{selectedDate}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Clock className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">{isEn ? "Time" : "เวลา"}</p>
                <p className="font-medium text-foreground">{timeSlots.find(t => t.value === selectedTime)?.label}</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <MapPin className="h-5 w-5 text-primary" />
              <div>
                <p className="text-xs text-muted-foreground">{isEn ? "Application" : "คำขอ"}</p>
                <p className="font-medium text-foreground">{selectedApp}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <div className="flex gap-3 justify-center mt-8">
          <Button variant="outline" onClick={() => setLocation("/applications")}>
            {isEn ? "View Applications" : "ดูคำขอของฉัน"}
          </Button>
          <Button onClick={() => { setSubmitted(false); setSelectedDate(""); setSelectedTime(""); setSelectedApp(""); setPurpose(""); }}>
            {isEn ? "Book Another" : "จองคิวเพิ่ม"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <SubNavTabs tabs={[
        { labelKey: "nav.faq", path: "/faq", icon: HelpCircle },
        { labelKey: "nav.myTemplates", path: "/my-templates", icon: Bookmark },
        { labelKey: "nav.queueBooking", path: "/queue-booking", icon: Calendar },
      ]} />
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/applications")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Calendar className="h-6 w-6 text-primary" />
            {isEn ? "Book Inspection Appointment" : "จองคิวนัดตรวจสอบพื้นที่"}
          </h1>
          <p className="text-sm text-muted-foreground">
            {isEn ? "Schedule a site inspection for your application" : "นัดหมายวันเวลาตรวจสอบพื้นที่สำหรับคำขอของคุณ"}
          </p>
        </div>
      </div>

      {/* Select Application */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base">{isEn ? "1. Select Application" : "1. เลือกคำขอ"}</CardTitle>
        </CardHeader>
        <CardContent>
          {inspectionApps.length > 0 ? (
            <div className="space-y-2">
              {inspectionApps.map((app: any) => (
                <button
                  key={app.id}
                  onClick={() => setSelectedApp(app.applicationNumber)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    selectedApp === app.applicationNumber
                      ? "border-primary bg-primary/5"
                      : "border-border hover:border-primary/30"
                  }`}
                >
                  <p className="font-medium text-foreground text-sm">{app.applicationNumber}</p>
                  <p className="text-xs text-muted-foreground">{app.purpose?.slice(0, 80)}</p>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <AlertCircle className="h-8 w-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">
                {isEn
                  ? "No applications eligible for inspection booking. You can still book a general consultation."
                  : "ไม่มีคำขอที่อยู่ในขั้นตอนตรวจสอบพื้นที่ สามารถจองคิวปรึกษาทั่วไปได้"}
              </p>
              <Button variant="outline" size="sm" className="mt-3" onClick={() => setSelectedApp("general-consultation")}>
                {isEn ? "Book General Consultation" : "จองคิวปรึกษาทั่วไป"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Select Date */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base">{isEn ? "2. Select Date" : "2. เลือกวันที่"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
            {availableDates.map((date) => {
              const d = new Date(date);
              const dayNames = isEn
                ? ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
                : ["อา.", "จ.", "อ.", "พ.", "พฤ.", "ศ.", "ส."];
              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`p-3 rounded-lg border text-center transition-all ${
                    selectedDate === date
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border hover:border-primary/30 text-foreground"
                  }`}
                >
                  <p className="text-[10px] text-muted-foreground">{dayNames[d.getDay()]}</p>
                  <p className="text-lg font-bold">{d.getDate()}</p>
                  <p className="text-[10px] text-muted-foreground">
                    {isEn ? d.toLocaleDateString("en", { month: "short" }) : d.toLocaleDateString("th", { month: "short" })}
                  </p>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Select Time */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base">{isEn ? "3. Select Time" : "3. เลือกเวลา"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {timeSlots.map((slot) => (
              <button
                key={slot.value}
                onClick={() => setSelectedTime(slot.value)}
                className={`p-3 rounded-lg border text-center transition-all ${
                  selectedTime === slot.value
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/30 text-foreground"
                }`}
              >
                <Clock className="h-4 w-4 mx-auto mb-1" />
                <p className="text-sm font-medium">{slot.label}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-base">{isEn ? "4. Additional Notes (Optional)" : "4. หมายเหตุเพิ่มเติม (ไม่บังคับ)"}</CardTitle>
        </CardHeader>
        <CardContent>
          <textarea
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder={isEn ? "Any special requests or notes..." : "ข้อความเพิ่มเติม หรือคำขอพิเศษ..."}
            className="w-full p-3 rounded-lg border border-border bg-background text-foreground text-sm resize-none h-24 focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </CardContent>
      </Card>

      {/* Submit */}
      <Button
        onClick={handleSubmit}
        disabled={!selectedApp || !selectedDate || !selectedTime}
        className="w-full h-12 bg-gradient-to-r from-green-600 to-emerald-700 text-white text-base"
      >
        {isEn ? "Confirm Booking" : "ยืนยันการจองคิว"}
      </Button>
    </div>
  );
}

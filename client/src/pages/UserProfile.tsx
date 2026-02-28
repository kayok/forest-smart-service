import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useState, useEffect } from "react";
import {
  User, Mail, Phone, IdCard, Building2, Briefcase, MapPin,
  Globe, Shield, FileText, CreditCard, Save, ChevronLeft,
  Activity, Clock, Calendar, Bell, MessageSquare, Eye, EyeOff,
  Settings, UserPlus, ArrowRightLeft, AlertTriangle, Loader2,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useLocation } from "wouter";

const PROVINCES = [
  "กรุงเทพมหานคร", "กระบี่", "กาญจนบุรี", "กาฬสินธุ์", "กำแพงเพชร",
  "ขอนแก่น", "จันทบุรี", "ฉะเชิงเทรา", "ชลบุรี", "ชัยนาท", "ชัยภูมิ",
  "ชุมพร", "เชียงราย", "เชียงใหม่", "ตรัง", "ตราด", "ตาก", "นครนายก",
  "นครปฐม", "นครพนม", "นครราชสีมา", "นครศรีธรรมราช", "นครสวรรค์",
  "นนทบุรี", "นราธิวาส", "น่าน", "บึงกาฬ", "บุรีรัมย์", "ปทุมธานี",
  "ประจวบคีรีขันธ์", "ปราจีนบุรี", "ปัตตานี", "พระนครศรีอยุธยา",
  "พังงา", "พัทลุง", "พิจิตร", "พิษณุโลก", "เพชรบุรี", "เพชรบูรณ์",
  "แพร่", "พะเยา", "ภูเก็ต", "มหาสารคาม", "มุกดาหาร", "แม่ฮ่องสอน",
  "ยโสธร", "ยะลา", "ร้อยเอ็ด", "ระนอง", "ระยอง", "ราชบุรี",
  "ลพบุรี", "ลำปาง", "ลำพูน", "เลย", "ศรีสะเกษ", "สกลนคร",
  "สงขลา", "สตูล", "สมุทรปราการ", "สมุทรสงคราม", "สมุทรสาคร",
  "สระแก้ว", "สระบุรี", "สิงห์บุรี", "สุโขทัย", "สุพรรณบุรี",
  "สุราษฎร์ธานี", "สุรินทร์", "หนองคาย", "หนองบัวลำภู", "อ่างทอง",
  "อุดรธานี", "อุทัยธานี", "อุตรดิตถ์", "อุบลราชธานี", "อำนาจเจริญ",
];

const ROLE_LABELS: Record<string, Record<string, string>> = {
  citizen: { th: "ประชาชน", en: "Citizen" },
  officer: { th: "เจ้าหน้าที่", en: "Officer" },
  governor: { th: "ผู้ว่าราชการ", en: "Governor" },
  committee: { th: "คณะกรรมการ", en: "Committee" },
  admin: { th: "ผู้ดูแลระบบ", en: "Administrator" },
};

export default function UserProfile() {
  const { language } = useI18n();
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const isTh = language === "th";

  const { data: profile, isLoading } = trpc.profile.get.useQuery();
  const { data: stats } = trpc.profile.activityStats.useQuery();
  const updateProfile = trpc.profile.update.useMutation();
  const utils = trpc.useUtils();

  const [form, setForm] = useState({
    name: "", email: "", phone: "", citizenId: "",
    department: "", position: "", province: "", preferredLanguage: "th",
  });
  const [editing, setEditing] = useState(false);

  // LINE Notify settings
  const { data: notifPrefs, isLoading: notifLoading } = trpc.notificationPrefs.get.useQuery();
  const updateNotifPrefs = trpc.notificationPrefs.update.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "บันทึกการตั้งค่าแจ้งเตือนแล้ว" : "Notification settings saved");
      utils.notificationPrefs.get.invalidate();
    },
    onError: () => toast.error(isTh ? "เกิดข้อผิดพลาด" : "An error occurred"),
  });
  const [lineToken, setLineToken] = useState("");
  const [showToken, setShowToken] = useState(false);
  const testLineMutation = trpc.notificationPrefs.testLineNotify.useMutation({
    onSuccess: () => toast.success(isTh ? "ส่งแจ้งเตือนทดสอบสำเร็จ! กรุณาตรวจสอบ LINE ของคุณ" : "Test notification sent! Check your LINE app"),
    onError: (err: any) => toast.error(err.message || (isTh ? "ส่งไม่สำเร็จ กรุณาตรวจสอบ Token" : "Failed to send. Please check your token")),
  });

  useEffect(() => {
    if (notifPrefs) {
      setLineToken(notifPrefs.lineNotifyToken || "");
    }
  }, [notifPrefs]);

  useEffect(() => {
    if (profile) {
      setForm({
        name: profile.name || "",
        email: profile.email || "",
        phone: profile.phone || "",
        citizenId: profile.citizenId || "",
        department: profile.department || "",
        position: profile.position || "",
        province: profile.province || "",
        preferredLanguage: profile.preferredLanguage || "th",
      });
    }
  }, [profile]);

  const handleSave = () => {
    const errors: string[] = [];
    if (form.name && form.name.length > 200) errors.push(isTh ? "ชื่อยาวเกินไป" : "Name is too long");
    if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errors.push(isTh ? "รูปแบบอีเมลไม่ถูกต้อง" : "Invalid email format");
    if (form.phone && !/^0\d{8,9}$/.test(form.phone.replace(/[-\s]/g, ""))) errors.push(isTh ? "เบอร์โทรศัพท์ไม่ถูกต้อง" : "Invalid phone number");
    if (form.citizenId && !/^\d{13}$/.test(form.citizenId)) errors.push(isTh ? "เลขบัตรต้องเป็น 13 หลัก" : "Citizen ID must be 13 digits");
    if (errors.length > 0) { errors.forEach(e => toast.error(e)); return; }

    const data: Record<string, string> = {};
    if (form.name !== (profile?.name || "")) data.name = form.name;
    if (form.email !== (profile?.email || "")) data.email = form.email;
    if (form.phone !== (profile?.phone || "")) data.phone = form.phone.replace(/[-\s]/g, "");
    if (form.citizenId !== (profile?.citizenId || "")) data.citizenId = form.citizenId;
    if (form.department !== (profile?.department || "")) data.department = form.department;
    if (form.position !== (profile?.position || "")) data.position = form.position;
    if (form.province !== (profile?.province || "")) data.province = form.province;
    if (form.preferredLanguage !== (profile?.preferredLanguage || "th")) data.preferredLanguage = form.preferredLanguage;

    if (Object.keys(data).length === 0) {
      setEditing(false);
      return;
    }

    updateProfile.mutate(data as any, {
      onSuccess: () => {
        toast.success(isTh ? "บันทึกโปรไฟล์สำเร็จ" : "Profile saved successfully");
        setEditing(false);
        utils.profile.get.invalidate();
        utils.auth.me.invalidate();
      },
      onError: () => {
        toast.error(isTh ? "เกิดข้อผิดพลาด" : "An error occurred");
      },
    });
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-muted rounded animate-pulse" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 bg-muted rounded-xl animate-pulse" />
          </div>
          <div className="h-48 bg-muted rounded-xl animate-pulse" />
        </div>
      </div>
    );
  }

  const roleLabel = ROLE_LABELS[profile?.role || "citizen"]?.[language] || profile?.role;
  const isOfficer = profile?.role && profile.role !== "citizen";

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">{isTh ? "โปรไฟล์ผู้ใช้" : "User Profile"}</h1>
          <p className="text-sm text-muted-foreground">
            {isTh ? "จัดการข้อมูลส่วนตัวและการตั้งค่า" : "Manage your personal information and settings"}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          {/* Profile Card */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-green-600 to-emerald-700 flex items-center justify-center shadow-lg">
                    <span className="text-2xl font-bold text-white">
                      {profile?.name?.charAt(0).toUpperCase() || "U"}
                    </span>
                  </div>
                  <div>
                    <CardTitle className="text-xl">{profile?.name || "—"}</CardTitle>
                    <CardDescription className="flex items-center gap-2 mt-1">
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${
                        isOfficer
                          ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                          : "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                      }`}>
                        <Shield className="h-3 w-3" />
                        {roleLabel}
                      </span>
                      <span className="text-muted-foreground">•</span>
                      <span>{profile?.email || "—"}</span>
                    </CardDescription>
                  </div>
                </div>
                <Button
                  variant={editing ? "default" : "outline"}
                  size="sm"
                  onClick={() => editing ? handleSave() : setEditing(true)}
                  disabled={updateProfile.isPending}
                >
                  {editing ? (
                    <><Save className="h-4 w-4 mr-1.5" />{isTh ? "บันทึก" : "Save"}</>
                  ) : (
                    isTh ? "แก้ไข" : "Edit"
                  )}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Personal Info */}
              <div>
                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 text-muted-foreground">
                  <User className="h-4 w-4" />
                  {isTh ? "ข้อมูลส่วนตัว" : "Personal Information"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground">{isTh ? "ชื่อ-นามสกุล" : "Full Name"}</Label>
                    {editing ? (
                      <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1" />
                    ) : (
                      <p className="mt-1 text-sm font-medium">{form.name || "—"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Mail className="h-3 w-3" />{isTh ? "อีเมล" : "Email"}
                    </Label>
                    {editing ? (
                      <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1" />
                    ) : (
                      <p className="mt-1 text-sm font-medium">{form.email || "—"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Phone className="h-3 w-3" />{isTh ? "เบอร์โทรศัพท์" : "Phone"}
                    </Label>
                    {editing ? (
                      <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="mt-1" placeholder="0xx-xxx-xxxx" />
                    ) : (
                      <p className="mt-1 text-sm font-medium">{form.phone || "—"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <IdCard className="h-3 w-3" />{isTh ? "เลขบัตรประชาชน" : "Citizen ID"}
                    </Label>
                    {editing ? (
                      <Input value={form.citizenId} onChange={(e) => setForm({ ...form, citizenId: e.target.value })} className="mt-1" placeholder="x-xxxx-xxxxx-xx-x" maxLength={13} />
                    ) : (
                      <p className="mt-1 text-sm font-medium">{form.citizenId ? `${form.citizenId.slice(0, 1)}-xxxx-xxxxx-xx-${form.citizenId.slice(-1)}` : "—"}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Work Info (for officers) */}
              {isOfficer && (
                <div>
                  <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 text-muted-foreground">
                    <Building2 className="h-4 w-4" />
                    {isTh ? "ข้อมูลหน่วยงาน" : "Organization Info"}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-xs text-muted-foreground flex items-center gap-1">
                        <Building2 className="h-3 w-3" />{isTh ? "หน่วยงาน" : "Department"}
                      </Label>
                      {editing ? (
                        <Input value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} className="mt-1" />
                      ) : (
                        <p className="mt-1 text-sm font-medium">{form.department || "—"}</p>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground flex items-center gap-1">
                        <Briefcase className="h-3 w-3" />{isTh ? "ตำแหน่ง" : "Position"}
                      </Label>
                      {editing ? (
                        <Input value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })} className="mt-1" />
                      ) : (
                        <p className="mt-1 text-sm font-medium">{form.position || "—"}</p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Location & Preferences */}
              <div>
                <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 text-muted-foreground">
                  <Globe className="h-4 w-4" />
                  {isTh ? "ที่อยู่และการตั้งค่า" : "Location & Preferences"}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <MapPin className="h-3 w-3" />{isTh ? "จังหวัด" : "Province"}
                    </Label>
                    {editing ? (
                      <select
                        value={form.province}
                        onChange={(e) => setForm({ ...form, province: e.target.value })}
                        className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="">{isTh ? "เลือกจังหวัด" : "Select province"}</option>
                        {PROVINCES.map((p) => (
                          <option key={p} value={p}>{p}</option>
                        ))}
                      </select>
                    ) : (
                      <p className="mt-1 text-sm font-medium">{form.province || "—"}</p>
                    )}
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground flex items-center gap-1">
                      <Globe className="h-3 w-3" />{isTh ? "ภาษา" : "Language"}
                    </Label>
                    {editing ? (
                      <select
                        value={form.preferredLanguage}
                        onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}
                        className="mt-1 w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                      >
                        <option value="th">ไทย (Thai)</option>
                        <option value="en">English</option>
                      </select>
                    ) : (
                      <p className="mt-1 text-sm font-medium">{form.preferredLanguage === "th" ? "ไทย" : "English"}</p>
                    )}
                  </div>
                </div>
              </div>

              {editing && (
                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => {
                    setEditing(false);
                    if (profile) {
                      setForm({
                        name: profile.name || "",
                        email: profile.email || "",
                        phone: profile.phone || "",
                        citizenId: profile.citizenId || "",
                        department: profile.department || "",
                        position: profile.position || "",
                        province: profile.province || "",
                        preferredLanguage: profile.preferredLanguage || "th",
                      });
                    }
                  }}>
                    {isTh ? "ยกเลิก" : "Cancel"}
                  </Button>
                  <Button size="sm" onClick={handleSave} disabled={updateProfile.isPending}>
                    <Save className="h-4 w-4 mr-1.5" />
                    {updateProfile.isPending ? (isTh ? "กำลังบันทึก..." : "Saving...") : (isTh ? "บันทึก" : "Save")}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Stats & Info */}
        <div className="space-y-6">
          {/* Activity Stats */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                {isTh ? "สถิติการใช้งาน" : "Activity Stats"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <div className="flex items-center gap-2">
                  <FileText className="h-4 w-4 text-blue-600" />
                  <span className="text-sm">{isTh ? "คำขอทั้งหมด" : "Applications"}</span>
                </div>
                <span className="text-lg font-bold text-blue-700 dark:text-blue-400">{stats?.totalApplications || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4 text-green-600" />
                  <span className="text-sm">{isTh ? "ใบอนุญาต" : "Permits"}</span>
                </div>
                <span className="text-lg font-bold text-green-700 dark:text-green-400">{stats?.totalPermits || 0}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4 text-amber-600" />
                  <span className="text-sm">{isTh ? "การชำระเงิน" : "Payments"}</span>
                </div>
                <span className="text-lg font-bold text-amber-700 dark:text-amber-400">{stats?.totalPayments || 0}</span>
              </div>
            </CardContent>
          </Card>

          {/* Account Info */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                {isTh ? "ข้อมูลบัญชี" : "Account Info"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{isTh ? "สมัครเมื่อ" : "Joined"}</span>
                <span className="font-medium">
                  {profile?.createdAt
                    ? new Date(profile.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "short", day: "numeric" })
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{isTh ? "เข้าสู่ระบบล่าสุด" : "Last login"}</span>
                <span className="font-medium">
                  {profile?.lastSignedIn
                    ? new Date(profile.lastSignedIn).toLocaleDateString(isTh ? "th-TH" : "en-US", { year: "numeric", month: "short", day: "numeric" })
                    : "—"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{isTh ? "สถานะ" : "Status"}</span>
                <span className={`font-medium ${profile?.isActive ? "text-green-600" : "text-red-600"}`}>
                  {profile?.isActive ? (isTh ? "ใช้งานอยู่" : "Active") : (isTh ? "ปิดใช้งาน" : "Inactive")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">{isTh ? "2FA" : "2FA"}</span>
                <span className={`font-medium ${profile?.twoFactorEnabled ? "text-green-600" : "text-muted-foreground"}`}>
                  {profile?.twoFactorEnabled ? (isTh ? "เปิดใช้งาน" : "Enabled") : (isTh ? "ปิดใช้งาน" : "Disabled")}
                </span>
              </div>
            </CardContent>
          </Card>

          {/* LINE Notify Settings */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-green-600" />
                {isTh ? "การแจ้งเตือน LINE" : "LINE Notifications"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">{isTh ? "เปิดแจ้งเตือน LINE" : "Enable LINE Notify"}</span>
                </div>
                <Switch
                  checked={notifPrefs?.lineNotifyEnabled || false}
                  onCheckedChange={(checked) => {
                    updateNotifPrefs.mutate({ lineNotifyEnabled: checked });
                  }}
                  disabled={notifLoading}
                />
              </div>
              {notifPrefs?.lineNotifyEnabled && (
                <div className="space-y-2">
                  <Label className="text-xs text-muted-foreground">
                    {isTh ? "LINE Notify Token" : "LINE Notify Token"}
                  </Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        type={showToken ? "text" : "password"}
                        value={lineToken}
                        onChange={(e) => setLineToken(e.target.value)}
                        placeholder={isTh ? "วาง Token ที่นี่" : "Paste your token here"}
                        className="pr-10 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setShowToken(!showToken)}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {showToken ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={!lineToken || updateNotifPrefs.isPending}
                      onClick={() => updateNotifPrefs.mutate({ lineNotifyToken: lineToken })}
                    >
                      <Save className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <div className="flex items-center gap-2 mt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-green-300 text-green-700 text-xs"
                      disabled={!notifPrefs?.lineNotifyToken || testLineMutation.isPending}
                      onClick={() => testLineMutation.mutate()}
                    >
                      {testLineMutation.isPending ? (
                        <><Loader2 className="h-3 w-3 animate-spin mr-1" />{isTh ? "กำลังส่ง..." : "Sending..."}</>
                      ) : (
                        <>{isTh ? "🔔 ทดสอบส่งแจ้งเตือน" : "🔔 Send Test Notification"}</>
                      )}
                    </Button>
                    <a
                      href="https://notify-bot.line.me/my/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[10px] text-green-600 hover:underline"
                    >
                      {isTh ? "สร้าง Token ที่นี่" : "Get Token Here"} →
                    </a>
                  </div>
                  <div className="mt-2 p-2 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <p className="text-[10px] font-semibold text-green-700 dark:text-green-400 mb-1">
                      {isTh ? "วิธีรับ LINE Notify Token:" : "How to get LINE Notify Token:"}
                    </p>
                    <ol className="text-[10px] text-green-600 dark:text-green-400 space-y-0.5 list-decimal list-inside">
                      <li>{isTh ? "เข้า notify-bot.line.me แล้ว Login ด้วย LINE" : "Go to notify-bot.line.me and login with LINE"}</li>
                      <li>{isTh ? "คลิก \"Generate Token\" (สร้าง Token)" : "Click \"Generate Token\""}</li>
                      <li>{isTh ? "ตั้งชื่อ เช่น \"กรมป่าไม้\" แล้วเลือก \"1-on-1 chat\"" : "Name it e.g. \"Forest Dept\" and select \"1-on-1 chat\""}</li>
                      <li>{isTh ? "คัดลอก Token มาวางในช่องด้านบน" : "Copy the token and paste it above"}</li>
                    </ol>
                  </div>
                </div>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">{isTh ? "แจ้งเตือนทางอีเมล" : "Email Notifications"}</span>
                </div>
                <Switch
                  checked={notifPrefs?.emailEnabled !== false}
                  onCheckedChange={(checked) => {
                    updateNotifPrefs.mutate({ emailEnabled: checked });
                  }}
                  disabled={notifLoading}
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="h-4 w-4 text-gray-500" />
                  <span className="text-sm">{isTh ? "แจ้งเตือนในระบบ" : "In-app Notifications"}</span>
                </div>
                <Switch
                  checked={notifPrefs?.inAppEnabled !== false}
                  onCheckedChange={(checked) => {
                    updateNotifPrefs.mutate({ inAppEnabled: checked });
                  }}
                  disabled={notifLoading}
                />
              </div>
            </CardContent>
          </Card>

          {/* Notification Type Preferences */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Settings className="h-4 w-4 text-primary" />
                {isTh ? "ประเภทการแจ้งเตือน" : "Notification Types"}
              </CardTitle>
              <CardDescription className="text-xs">
                {isTh ? "เลือกประเภทแจ้งเตือนที่ต้องการรับ" : "Choose which notification types to receive"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { key: "statusChangeNotify" as const, icon: Activity, labelTh: "สถานะคำขอเปลี่ยนแปลง", labelEn: "Application Status Changes" },
                { key: "paymentNotify" as const, icon: FileText, labelTh: "การชำระเงิน", labelEn: "Payment Updates" },
                { key: "permitExpiryNotify" as const, icon: Shield, labelTh: "ใบอนุญาตใกล้หมดอายุ", labelEn: "Permit Expiry Reminders" },
                { key: "slaWarningNotify" as const, icon: Clock, labelTh: "เตือน SLA ใกล้ครบกำหนด", labelEn: "SLA Warning Alerts" },
                { key: "documentRequestNotify" as const, icon: FileText, labelTh: "เอกสารที่ต้องดำเนินการ", labelEn: "Document Requests" },
                { key: "assignmentNotify" as const, icon: UserPlus, labelTh: "ได้รับมอบหมายงานใหม่", labelEn: "New Assignment" },
                { key: "reassignmentNotify" as const, icon: ArrowRightLeft, labelTh: "โอนงาน/รับโอนงาน", labelEn: "Task Reassignment" },
                { key: "escalationNotify" as const, icon: AlertTriangle, labelTh: "Escalation เร่งด่วน", labelEn: "Urgent Escalation" },
              ].map(({ key, icon: Icon, labelTh, labelEn }) => (
                <div key={key} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon className="h-4 w-4 text-gray-500" />
                    <span className="text-sm">{isTh ? labelTh : labelEn}</span>
                  </div>
                  <Switch
                    checked={(notifPrefs as any)?.[key] !== false}
                    onCheckedChange={(checked) => {
                      updateNotifPrefs.mutate({ [key]: checked } as any);
                    }}
                    disabled={notifLoading}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Web Push Notifications - subscribe/unsubscribe + test */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                {isTh ? "การแจ้งเตือน Push" : "Push Notifications"}
              </CardTitle>
              <CardDescription className="text-xs">
                {isTh ? "รับแจ้งเตือนแม้ไม่ได้เปิดเว็บไซต์" : "Receive notifications even when not on the website"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <WebPushToggle isTh={isTh} />
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Calendar className="h-4 w-4 text-primary" />
                {isTh ? "ลิงก์ด่วน" : "Quick Links"}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Button variant="outline" size="sm" className="w-full justify-start gap-2" onClick={() => setLocation("/applications")}>
                <FileText className="h-4 w-4" />
                {isTh ? "คำขอของฉัน" : "My Applications"}
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start gap-2" onClick={() => setLocation("/apply")}>
                <Shield className="h-4 w-4" />
                {isTh ? "ยื่นคำขอใหม่" : "New Application"}
              </Button>
              <Button variant="outline" size="sm" className="w-full justify-start gap-2" onClick={() => setLocation("/notifications")}>
                <Activity className="h-4 w-4" />
                {isTh ? "การแจ้งเตือน" : "Notifications"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

// ─── Web Push Toggle Component ───
function WebPushToggle({ isTh }: { isTh: boolean }) {
  const pushStatus = trpc.push.status.useQuery();
  const subscribeMut = trpc.push.subscribe.useMutation({
    onSuccess: () => { pushStatus.refetch(); toast.success(isTh ? "เปิดแจ้งเตือน Push สำเร็จ" : "Push notifications enabled"); },
    onError: () => toast.error(isTh ? "ไม่สามารถเปิดแจ้งเตือนได้" : "Failed to enable push"),
  });
  const unsubscribeMut = trpc.push.unsubscribe.useMutation({
    onSuccess: () => { pushStatus.refetch(); toast.success(isTh ? "ปิดแจ้งเตือน Push แล้ว" : "Push notifications disabled"); },
    onError: () => toast.error(isTh ? "ไม่สามารถปิดแจ้งเตือนได้" : "Failed to disable push"),
  });
  const testPush = trpc.push.test.useMutation({
    onSuccess: (r) => toast.success(isTh ? `ส่งทดสอบแล้ว (${r.sent} อุปกรณ์)` : `Test sent (${r.sent} devices)`),
    onError: () => toast.error(isTh ? "ส่งทดสอบไม่สำเร็จ" : "Test failed"),
  });
  const vapidKey = trpc.push.vapidPublicKey.useQuery();

  const isSubscribed = pushStatus.data?.isSubscribed || false;

  const handleToggle = async (checked: boolean) => {
    if (checked) {
      try {
        const permission = await Notification.requestPermission();
        if (permission !== "granted") {
          toast.error(isTh ? "กรุณาอนุญาตการแจ้งเตือนในเบราว์เซอร์" : "Please allow notifications in your browser");
          return;
        }
        const reg = await navigator.serviceWorker.register("/sw.js");
        await navigator.serviceWorker.ready;
        const key = vapidKey.data?.key;
        if (!key) { toast.error("VAPID key not available"); return; }
        const sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(key),
        });
        const json = sub.toJSON();
        await subscribeMut.mutateAsync({
          endpoint: json.endpoint!,
          keys: { p256dh: json.keys!.p256dh!, auth: json.keys!.auth! },
        });
      } catch (err: any) {
        console.error("Push subscribe error:", err);
        toast.error(isTh ? "ไม่สามารถสมัครรับแจ้งเตือนได้" : "Failed to subscribe");
      }
    } else {
      try {
        const reg = await navigator.serviceWorker.getRegistration();
        const sub = await reg?.pushManager.getSubscription();
        if (sub) {
          await unsubscribeMut.mutateAsync({ endpoint: sub.endpoint });
          await sub.unsubscribe();
        }
      } catch (err) {
        console.error("Push unsubscribe error:", err);
      }
    }
  };

  const pushSupported = typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window;

  if (!pushSupported) {
    return (
      <p className="text-xs text-muted-foreground">
        {isTh ? "เบราว์เซอร์นี้ไม่รองรับ Push Notification" : "This browser does not support Push Notifications"}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bell className="h-4 w-4 text-gray-500" />
          <span className="text-sm">{isTh ? "เปิดแจ้งเตือน Push" : "Enable Push Notifications"}</span>
        </div>
        <Switch
          checked={isSubscribed}
          onCheckedChange={handleToggle}
          disabled={subscribeMut.isPending || unsubscribeMut.isPending}
        />
      </div>
      {isSubscribed && (
        <div className="flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {isTh ? `${pushStatus.data?.activeSubscriptions || 0} อุปกรณ์ที่เชื่อมต่อ` : `${pushStatus.data?.activeSubscriptions || 0} connected device(s)`}
          </p>
          <Button
            variant="outline"
            size="sm"
            className="h-7 text-xs"
            onClick={() => testPush.mutate()}
            disabled={testPush.isPending}
          >
            {isTh ? "ทดสอบ" : "Test"}
          </Button>
        </div>
      )}
    </div>
  );
}

function urlBase64ToUint8Array(base64String: string): ArrayBuffer {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray.buffer as ArrayBuffer;
}

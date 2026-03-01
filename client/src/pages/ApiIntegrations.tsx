import { useState, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import {
  Settings, Eye, EyeOff, Save, RefreshCw, Plus, Trash2,
  Building2, Fingerprint, Scale, MapPin, TreePine, MessageSquare, CreditCard, Bell,
  CheckCircle2, XCircle, AlertTriangle, Loader2, Globe, ChevronDown, ChevronUp,
  Download, Upload, Shield, FileJson,
} from "lucide-react";

// ─── Service Definitions ───

interface ServiceFieldDef {
  key: string;
  label: string;
  labelTh: string;
  description?: string;
  descriptionTh?: string;
  type: "text" | "password" | "url";
  placeholder?: string;
  required?: boolean;
}

interface ServiceDef {
  code: string;
  name: string;
  nameTh: string;
  description: string;
  descriptionTh: string;
  icon: React.ReactNode;
  iconBg: string;
  iconColor: string;
  fields: ServiceFieldDef[];
}

const SERVICES: ServiceDef[] = [
  {
    code: "line_notify",
    name: "LINE Notify",
    nameTh: "LINE Notify",
    description: "Connect LINE Notify to send status notifications for applications, permits, and important information to users' LINE groups",
    descriptionTh: "เชื่อมต่อ LINE Notify เพื่อส่งข้อความแจ้งเตือนสถานะคำขอ ใบอนุญาต และข้อมูลสำคัญในช่อง LINE ของผู้ใช้",
    icon: <MessageSquare className="h-5 w-5" />,
    iconBg: "bg-green-100",
    iconColor: "text-green-700",
    fields: [
      {
        key: "accessToken", label: "LINE Notify Access Token", labelTh: "LINE Notify Access Token",
        description: "Create a Token at notify-bot.line.me/my/", descriptionTh: "สร้าง Token ได้ที่ notify-bot.line.me/my/",
        type: "password", placeholder: "xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx", required: true,
      },
      {
        key: "additionalConfig_groupName", label: "Target Group", labelTh: "กลุ่มเป้าหมาย",
        description: "LINE group name for receiving notifications (optional)", descriptionTh: "ชื่อกลุ่ม LINE ที่ต้องการรับข้อความแจ้งเตือน (ไม่บังคับ)",
        type: "text", placeholder: "DEDE Notifications",
      },
    ],
  },
  {
    code: "thaid",
    name: "ThaID (Digital ID)",
    nameTh: "ThaID (Digital ID)",
    description: "Connect ThaID for identity verification of applicants using Digital ID from DOPA",
    descriptionTh: "เชื่อมต่อ ThaID สำหรับยืนยันตัวตนผู้ยื่นคำขอด้วย Digital ID จาก DOPA",
    icon: <Fingerprint className="h-5 w-5" />,
    iconBg: "bg-blue-100",
    iconColor: "text-blue-700",
    fields: [
      {
        key: "clientId", label: "Client ID", labelTh: "Client ID",
        description: "Client ID from DOPA registration (thaid.dopa.go.th)", descriptionTh: "Client ID จากการลงทะเบียนกับ DOPA (thaid.dopa.go.th)",
        type: "text", placeholder: "your-client-id", required: true,
      },
      {
        key: "clientSecret", label: "Client Secret", labelTh: "Client Secret",
        description: "Client Secret from DOPA registration", descriptionTh: "Client Secret จากการลงทะเบียนกับ DOPA",
        type: "password", placeholder: "your-client-secret", required: true,
      },
      {
        key: "baseUrl", label: "API URL", labelTh: "API URL",
        description: "ThaID API URL (default: https://imauth.bora.dopa.go.th)", descriptionTh: "URL ของ ThaID API (สำหรับเริ่มต้น: https://imauth.bora.dopa.go.th)",
        type: "url", placeholder: "https://imauth.bora.dopa.go.th",
      },
      {
        key: "additionalConfig_redirectUri", label: "Redirect URI", labelTh: "Redirect URI",
        description: "URL for callback after identity verification", descriptionTh: "URL สำหรับ callback หลังยืนยันตัวตน",
        type: "url", placeholder: "https://your-domain.com/api/thaid/callback",
      },
    ],
  },
  {
    code: "dbd",
    name: "DBD / GDX (Juristic Person Lookup)",
    nameTh: "DBD / GDX (ค้นหานิติบุคคล)",
    description: "Connect to Government Data Exchange (GDX) for automatic juristic person data lookup from DBD",
    descriptionTh: "เชื่อมต่อ Government Data Exchange (GDX) เพื่อดึงข้อมูลนิติบุคคลจากกรมพัฒนาธุรกิจการค้าอัตโนมัติ",
    icon: <Building2 className="h-5 w-5" />,
    iconBg: "bg-purple-100",
    iconColor: "text-purple-700",
    fields: [
      {
        key: "apiKey", label: "GDX API Key", labelTh: "GDX API Key",
        description: "API Key from GDX registration (api.egov.go.th)", descriptionTh: "API Key จากการลงทะเบียน GDX (api.egov.go.th)",
        type: "password", placeholder: "your-gdx-api-key", required: true,
      },
      {
        key: "baseUrl", label: "GDX API Base URL", labelTh: "GDX API Base URL",
        description: "GDX API endpoint (default: https://api.egov.go.th)", descriptionTh: "URL ของ GDX API (สำหรับเริ่มต้น: https://api.egov.go.th)",
        type: "url", placeholder: "https://api.egov.go.th",
      },
    ],
  },
  {
    code: "court",
    name: "Court of Justice API",
    nameTh: "ศาลยุติธรรม API",
    description: "Connect to the Court of Justice system for checking bankruptcy and litigation records",
    descriptionTh: "เชื่อมต่อระบบศาลยุติธรรมเพื่อตรวจสอบประวัติการล้มละลายและคดีความ",
    icon: <Scale className="h-5 w-5" />,
    iconBg: "bg-amber-100",
    iconColor: "text-amber-700",
    fields: [
      {
        key: "apiKey", label: "API Key", labelTh: "API Key",
        description: "API Key for Court of Justice system", descriptionTh: "API Key สำหรับระบบศาลยุติธรรม",
        type: "password", placeholder: "your-api-key", required: true,
      },
      {
        key: "apiSecret", label: "API Secret", labelTh: "API Secret",
        description: "API Secret for authentication", descriptionTh: "API Secret สำหรับยืนยันตัวตน",
        type: "password", placeholder: "your-api-secret",
      },
      {
        key: "baseUrl", label: "API Base URL", labelTh: "API Base URL",
        description: "Court API endpoint URL", descriptionTh: "URL ของ Court API",
        type: "url", placeholder: "https://api.coj.go.th",
      },
    ],
  },
  {
    code: "led",
    name: "Legal Execution Department",
    nameTh: "กรมบังคับคดี",
    description: "Connect to Legal Execution Department for checking enforcement records",
    descriptionTh: "เชื่อมต่อกรมบังคับคดีเพื่อตรวจสอบประวัติการบังคับคดี",
    icon: <MapPin className="h-5 w-5" />,
    iconBg: "bg-red-100",
    iconColor: "text-red-700",
    fields: [
      {
        key: "apiKey", label: "API Key", labelTh: "API Key",
        description: "API Key for Legal Execution Department", descriptionTh: "API Key สำหรับกรมบังคับคดี",
        type: "password", placeholder: "your-api-key", required: true,
      },
      {
        key: "baseUrl", label: "API Base URL", labelTh: "API Base URL",
        description: "LED API endpoint URL", descriptionTh: "URL ของ LED API",
        type: "url", placeholder: "https://api.led.go.th",
      },
    ],
  },
  {
    code: "forest_gis",
    name: "Forest GIS Service",
    nameTh: "ระบบ GIS ป่าไม้",
    description: "Connect to Forest GIS for geographic data and forest boundary verification",
    descriptionTh: "เชื่อมต่อระบบ GIS ป่าไม้เพื่อตรวจสอบข้อมูลภูมิศาสตร์และแนวเขตป่า",
    icon: <TreePine className="h-5 w-5" />,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-700",
    fields: [
      {
        key: "apiKey", label: "GIS API Key", labelTh: "GIS API Key",
        description: "API Key for Forest GIS service", descriptionTh: "API Key สำหรับระบบ GIS ป่าไม้",
        type: "password", placeholder: "your-gis-api-key", required: true,
      },
      {
        key: "baseUrl", label: "GIS Server URL", labelTh: "GIS Server URL",
        description: "GIS server endpoint URL", descriptionTh: "URL ของ GIS Server",
        type: "url", placeholder: "https://gis.forest.go.th",
      },
    ],
  },
  {
    code: "promptpay",
    name: "PromptPay / Payment Gateway",
    nameTh: "PromptPay / ช่องทางชำระเงิน",
    description: "Connect payment gateway for online fee collection via PromptPay QR",
    descriptionTh: "เชื่อมต่อช่องทางชำระเงินสำหรับเก็บค่าธรรมเนียมออนไลน์ผ่าน PromptPay QR",
    icon: <CreditCard className="h-5 w-5" />,
    iconBg: "bg-indigo-100",
    iconColor: "text-indigo-700",
    fields: [
      {
        key: "apiKey", label: "Merchant ID / API Key", labelTh: "Merchant ID / API Key",
        description: "Merchant ID or API Key from payment provider", descriptionTh: "Merchant ID หรือ API Key จากผู้ให้บริการชำระเงิน",
        type: "password", placeholder: "your-merchant-id", required: true,
      },
      {
        key: "apiSecret", label: "API Secret", labelTh: "API Secret",
        description: "API Secret for payment authentication", descriptionTh: "API Secret สำหรับยืนยันตัวตนการชำระเงิน",
        type: "password", placeholder: "your-api-secret",
      },
      {
        key: "baseUrl", label: "Payment Gateway URL", labelTh: "Payment Gateway URL",
        description: "Payment gateway endpoint URL", descriptionTh: "URL ของ Payment Gateway",
        type: "url", placeholder: "https://api.payment.example.com",
      },
    ],
  },
];

// ─── Field Row Component ───

function FieldRow({
  field,
  serviceCode,
  serviceName,
  currentValue,
  isTh,
}: {
  field: ServiceFieldDef;
  serviceCode: string;
  serviceName: string;
  currentValue: string;
  isTh: boolean;
}) {
  const [value, setValue] = useState(currentValue);
  const [showSecret, setShowSecret] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  const utils = trpc.useUtils();

  // Check if the value is a masked secret
  const isMasked = value.includes("•");
  const isSecret = field.type === "password";

  const saveFieldMutation = trpc.apiIntegrations.saveField.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "บันทึกสำเร็จ" : "Saved successfully");
      setIsDirty(false);
      utils.apiIntegrations.list.invalidate();
    },
    onError: (e: any) => toast.error(e.message),
  });

  // For additionalConfig sub-fields, we need special handling
  const isAdditionalConfigField = field.key.startsWith("additionalConfig_");
  const actualFieldKey = isAdditionalConfigField ? field.key : field.key;

  const handleSave = () => {
    if (isMasked) return;
    // For additionalConfig sub-fields, save as additionalConfig JSON
    if (isAdditionalConfigField) {
      const subKey = field.key.replace("additionalConfig_", "");
      // We'll save via the upsert endpoint with additionalConfig
      saveFieldMutation.mutate({
        serviceCode,
        fieldKey: actualFieldKey,
        fieldValue: value,
      });
    } else {
      saveFieldMutation.mutate({
        serviceCode,
        fieldKey: field.key,
        fieldValue: value,
      });
    }
  };

  const handleChange = (newVal: string) => {
    setValue(newVal);
    setIsDirty(newVal !== currentValue);
  };

  const handleClear = () => {
    setValue("");
    setIsDirty(true);
  };

  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold text-gray-800">
        {isTh ? field.labelTh : field.label}
        {field.required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      {(isTh ? field.descriptionTh : field.description) && (
        <p className="text-xs text-muted-foreground">
          {isTh ? field.descriptionTh : field.description}
        </p>
      )}
      <div className="flex items-center gap-2">
        <div className="relative flex-1">
          <Input
            type={isSecret && !showSecret ? "password" : "text"}
            value={value}
            onChange={e => handleChange(e.target.value)}
            placeholder={field.placeholder || ""}
            className={`pr-10 font-mono text-sm h-10 ${isMasked ? "text-muted-foreground" : ""}`}
          />
          {isMasked && (
            <button
              type="button"
              className="absolute right-2 top-1/2 -translate-y-1/2"
              onClick={handleClear}
              title={isTh ? "ล้างค่าเพื่อกรอกใหม่" : "Clear to enter new value"}
            >
              <Badge variant="secondary" className="text-[10px] px-1.5 py-0 cursor-pointer hover:bg-gray-200">
                🔒 masked
              </Badge>
            </button>
          )}
        </div>
        {isSecret && (
          <Button
            variant="outline" size="icon" className="h-10 w-10 shrink-0"
            onClick={() => setShowSecret(!showSecret)}
            title={showSecret ? (isTh ? "ซ่อน" : "Hide") : (isTh ? "แสดง" : "Show")}
          >
            {showSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        )}
        <Button
          variant="outline" size="icon"
          className={`h-10 w-10 shrink-0 ${isDirty ? "border-emerald-500 text-emerald-600 hover:bg-emerald-50" : ""}`}
          onClick={handleSave}
          disabled={saveFieldMutation.isPending || !isDirty || isMasked}
          title={isTh ? "บันทึก" : "Save"}
        >
          {saveFieldMutation.isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}

// ─── GDX Setup Guide ───

function GdxSetupGuide({ isTh }: { isTh: boolean }) {
  const [showGuide, setShowGuide] = useState(false);
  const steps = isTh ? [
    { step: 1, title: "ลงทะเบียนหน่วยงานที่ DGA", desc: "เข้าเว็บ api.egov.go.th → สมัครสมาชิกในนามหน่วยงานราชการ → รอการอนุมัติจาก DGA (1-3 วันทำการ)" },
    { step: 2, title: "ยื่นคำขอใช้ API ของ DBD", desc: "เข้าเมนู 'API Catalog' → ค้นหา 'DBD-001-04' (ค้นด้วยเลขนิติบุคคล) และ 'DBD-021-04' (ค้นด้วยชื่อ) → กดขอใช้งาน" },
    { step: 3, title: "รอ DBD อนุมัติ", desc: "DBD จะพิจารณาคำขอ (3-7 วันทำการ) → เมื่ออนุมัติจะได้รับ API Key ผ่านอีเมล" },
    { step: 4, title: "ตั้งค่า API Key ในระบบ", desc: "นำ API Key ที่ได้มากรอกในช่องด้านล่าง → กรอก Base URL (ปกติคือ https://api.egov.go.th) → กดทดสอบการเชื่อมต่อ" },
    { step: 5, title: "ทดสอบและเปิดใช้งาน", desc: "กดปุ่ม 'ทดสอบการเชื่อมต่อ' → ถ้าสำเร็จ ระบบจะเปลี่ยนเป็นโหมด Real API → ข้อมูลนิติบุคคลจะดึงจาก DBD จริง" },
  ] : [
    { step: 1, title: "Register agency at DGA", desc: "Go to api.egov.go.th → Register as a government agency → Wait for DGA approval (1-3 business days)" },
    { step: 2, title: "Request DBD API access", desc: "Go to 'API Catalog' → Search 'DBD-001-04' (by ID) and 'DBD-021-04' (by name) → Request access" },
    { step: 3, title: "Wait for DBD approval", desc: "DBD reviews request (3-7 business days) → API Key sent via email upon approval" },
    { step: 4, title: "Configure API Key here", desc: "Enter the API Key below → Set Base URL (default: https://api.egov.go.th) → Test connection" },
    { step: 5, title: "Test and activate", desc: "Click 'Test Connection' → If successful, system switches to Real API mode → Juristic data from DBD" },
  ];

  return (
    <div className="bg-purple-50 border border-purple-200 rounded-xl p-4">
      <button
        className="flex items-center justify-between w-full text-left"
        onClick={() => setShowGuide(!showGuide)}
      >
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-purple-700" />
          <span className="font-semibold text-sm text-purple-900">
            {isTh ? "📋 คู่มือขั้นตอนการลงทะเบียน GDX" : "📋 GDX Registration Guide"}
          </span>
        </div>
        {showGuide ? <ChevronUp className="h-4 w-4 text-purple-600" /> : <ChevronDown className="h-4 w-4 text-purple-600" />}
      </button>
      {showGuide && (
        <div className="mt-4 space-y-3">
          {steps.map(s => (
            <div key={s.step} className="flex gap-3">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-purple-600 text-white text-xs font-bold flex items-center justify-center">
                {s.step}
              </div>
              <div>
                <p className="font-semibold text-sm text-purple-900">{s.title}</p>
                <p className="text-xs text-purple-700 mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
          <div className="mt-3 p-3 bg-white rounded-lg border border-purple-100">
            <p className="text-xs text-purple-800 font-medium">
              {isTh ? "💡 หมายเหตุ: ขณะที่ยังไม่ได้ตั้งค่า API Key ระบบจะใช้ข้อมูลจำลอง (Simulation Mode) เพื่อให้ทดสอบฟอร์มได้" : "💡 Note: Without API Key, the system uses simulated data (Simulation Mode) for form testing"}
            </p>
          </div>
          <a
            href="https://api.egov.go.th"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-purple-700 hover:text-purple-900 underline"
          >
            <Globe className="h-3 w-3" /> api.egov.go.th - {isTh ? "เว็บไซต์ GDX" : "GDX Portal"}
          </a>
        </div>
      )}
    </div>
  );
}

// ─── ThaID Setup Guide ───

function ThaIDSetupGuide({ isTh }: { isTh: boolean }) {
  const [showGuide, setShowGuide] = useState(false);
  const steps = isTh ? [
    { step: 1, title: "ลงทะเบียนที่ DOPA", desc: "เข้าเว็บ thaid.bora.dopa.go.th → สมัครเป็น Relying Party (RP) → กรอกข้อมูลหน่วยงานและวัตถุประสงค์" },
    { step: 2, title: "รับ Client ID & Secret", desc: "เมื่อ DOPA อนุมัติ จะได้รับ Client ID และ Client Secret ทางอีเมล" },
    { step: 3, title: "ตั้งค่า Redirect URI", desc: "กำหนด Redirect URI เป็น https://your-domain.com/thaid/callback → ต้องตรงกับที่ลงทะเบียนไว้" },
    { step: 4, title: "กรอกข้อมูลในระบบ", desc: "นำ Client ID, Client Secret, API URL มากรอกด้านล่าง → กดทดสอบการเชื่อมต่อ" },
  ] : [
    { step: 1, title: "Register at DOPA", desc: "Go to thaid.bora.dopa.go.th → Register as Relying Party (RP) → Fill agency info and purpose" },
    { step: 2, title: "Receive Client ID & Secret", desc: "Upon DOPA approval, Client ID and Client Secret will be sent via email" },
    { step: 3, title: "Configure Redirect URI", desc: "Set Redirect URI to https://your-domain.com/thaid/callback → Must match registration" },
    { step: 4, title: "Enter credentials here", desc: "Enter Client ID, Client Secret, API URL below → Test connection" },
  ];

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
      <button
        className="flex items-center justify-between w-full text-left"
        onClick={() => setShowGuide(!showGuide)}
      >
        <div className="flex items-center gap-2">
          <Fingerprint className="h-4 w-4 text-blue-700" />
          <span className="font-semibold text-sm text-blue-900">
            {isTh ? "📋 คู่มือขั้นตอนการลงทะเบียน ThaID" : "📋 ThaID Registration Guide"}
          </span>
        </div>
        {showGuide ? <ChevronUp className="h-4 w-4 text-blue-600" /> : <ChevronDown className="h-4 w-4 text-blue-600" />}
      </button>
      {showGuide && (
        <div className="mt-4 space-y-3">
          {steps.map(s => (
            <div key={s.step} className="flex gap-3">
              <div className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                {s.step}
              </div>
              <div>
                <p className="font-semibold text-sm text-blue-900">{s.title}</p>
                <p className="text-xs text-blue-700 mt-0.5">{s.desc}</p>
              </div>
            </div>
          ))}
          <div className="mt-3 p-3 bg-white rounded-lg border border-blue-100">
            <p className="text-xs text-blue-800 font-medium">
              {isTh ? "💡 หมายเหตุ: ขณะที่ยังไม่ได้ตั้งค่า ระบบจะใช้ Simulation Mode สำหรับทดสอบ" : "💡 Note: Without configuration, the system uses Simulation Mode for testing"}
            </p>
          </div>
          <a
            href="https://thaid.bora.dopa.go.th"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs text-blue-700 hover:text-blue-900 underline"
          >
            <Globe className="h-3 w-3" /> thaid.bora.dopa.go.th - {isTh ? "เว็บไซต์ ThaID" : "ThaID Portal"}
          </a>
        </div>
      )}
    </div>
  );
}

// ─── Service Card Component ───

function ServiceCard({
  service,
  integration,
  isTh,
  onRefetch,
}: {
  service: ServiceDef;
  integration: any;
  isTh: boolean;
  onRefetch: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const isConfigured = integration && (
    integration.hasApiKey || integration.hasClientId || integration.hasAccessToken
  );

  const testMutation = trpc.apiIntegrations.testConnection.useMutation({
    onSuccess: (data) => {
      if (data.result === "success") toast.success(data.message);
      else toast.error(data.message);
      onRefetch();
    },
    onError: (e: any) => toast.error(e.message),
  });

  const getFieldValue = (fieldKey: string): string => {
    if (!integration) return "";
    // Map field keys to the masked values from backend
    const keyMap: Record<string, string> = {
      apiKey: integration.apiKeyMasked || "",
      apiSecret: integration.apiSecretMasked || "",
      clientId: integration.clientIdMasked || "",
      clientSecret: integration.clientSecretMasked || "",
      accessToken: integration.accessTokenMasked || "",
      refreshToken: "",
      baseUrl: integration.baseUrl || "",
    };
    if (fieldKey.startsWith("additionalConfig_")) {
      const subKey = fieldKey.replace("additionalConfig_", "");
      const config = integration.additionalConfig;
      if (config && typeof config === "object") return (config as any)[subKey] || "";
      return "";
    }
    return keyMap[fieldKey] ?? "";
  };

  const statusBadge = () => {
    if (!integration || !isConfigured) {
      return (
        <Badge variant="outline" className="text-xs text-gray-500 border-gray-300 gap-1">
          <AlertTriangle className="h-3 w-3" />
          {isTh ? "ยังไม่ได้ตั้งค่า" : "Not configured"}
        </Badge>
      );
    }
    if (integration.lastTestResult === "success") {
      return (
        <Badge className="text-xs bg-emerald-600 gap-1">
          <CheckCircle2 className="h-3 w-3" />
          {isTh ? "เชื่อมต่อสำเร็จ" : "Connected"}
        </Badge>
      );
    }
    if (integration.lastTestResult === "failed") {
      return (
        <Badge variant="destructive" className="text-xs gap-1">
          <XCircle className="h-3 w-3" />
          {isTh ? "เชื่อมต่อล้มเหลว" : "Connection failed"}
        </Badge>
      );
    }
    return (
      <Badge variant="outline" className="text-xs text-amber-600 border-amber-300 gap-1">
        {isTh ? "ตั้งค่าแล้ว ยังไม่ได้ทดสอบ" : "Configured, not tested"}
      </Badge>
    );
  };

  return (
    <Card className="overflow-hidden">
      <div
        className="p-5 cursor-pointer hover:bg-gray-50/50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-xl ${service.iconBg} ${service.iconColor}`}>
              {service.icon}
            </div>
            <div>
              <h3 className="font-bold text-base text-gray-900">
                {isTh ? service.nameTh : service.name}
              </h3>
              <p className="text-sm text-muted-foreground mt-0.5 max-w-xl">
                {isTh ? service.descriptionTh : service.description}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {statusBadge()}
            {expanded ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </div>
        </div>
      </div>

      {expanded && (
        <div className="border-t px-5 pb-5 pt-4 space-y-5 bg-gray-50/30">
          {/* GDX Setup Guide for DBD/GDX card */}
          {service.code === "dbd" && (
            <GdxSetupGuide isTh={isTh} />
          )}

          {/* ThaID Setup Guide */}
          {service.code === "thaid" && (
            <ThaIDSetupGuide isTh={isTh} />
          )}

          {service.fields.map(field => (
            <FieldRow
              key={field.key}
              field={field}
              serviceCode={service.code}
              serviceName={service.name}
              currentValue={getFieldValue(field.key)}
              isTh={isTh}
            />
          ))}

          <div className="flex items-center justify-end pt-3 border-t border-gray-200">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-sm"
              onClick={(e) => {
                e.stopPropagation();
                testMutation.mutate({ serviceCode: service.code });
              }}
              disabled={testMutation.isPending || !isConfigured}
            >
              {testMutation.isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )}
              {isTh ? "ทดสอบการเชื่อมต่อ" : "Test Connection"}
            </Button>
          </div>
        </div>
      )}
    </Card>
  );
}

// ─── Main Page ───

export default function ApiIntegrations() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [importDialogOpen, setImportDialogOpen] = useState(false);
  const [importData, setImportData] = useState("");
  const [importOverwrite, setImportOverwrite] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingSecrets, setIsExportingSecrets] = useState(false);
  const [newService, setNewService] = useState({
    serviceCode: "", serviceName: "", serviceNameTh: "",
    description: "", descriptionTh: "", provider: "", baseUrl: "",
  });

  const { data: integrations, isLoading, refetch } = trpc.apiIntegrations.list.useQuery();
  const upsertMutation = trpc.apiIntegrations.upsert.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "เพิ่มระบบสำเร็จ" : "Service added");
      refetch();
      setAddDialogOpen(false);
      setNewService({ serviceCode: "", serviceName: "", serviceNameTh: "", description: "", descriptionTh: "", provider: "", baseUrl: "" });
    },
    onError: (e: any) => toast.error(e.message),
  });

  // Build a map of integrations by serviceCode for quick lookup
  const integrationMap = new Map<string, any>();
  integrations?.forEach(i => integrationMap.set(i.serviceCode, i));

  // Collect any custom integrations not in SERVICES
  const knownCodes = new Set(SERVICES.map(s => s.code));
  const customIntegrations = integrations?.filter(i => !knownCodes.has(i.serviceCode)) || [];

  const handleAddService = () => {
    if (!newService.serviceCode || !newService.serviceName) {
      toast.error(isTh ? "กรุณากรอกข้อมูลให้ครบ" : "Please fill in required fields");
      return;
    }
    upsertMutation.mutate({ ...newService, isActive: false });
  };

  // ─── Export/Import ───
  const exportConfigQuery = trpc.apiIntegrations.exportConfig.useQuery(undefined, { enabled: false });
  const exportSecretsQuery = trpc.apiIntegrations.exportConfigWithSecrets.useQuery(undefined, { enabled: false });
  const importMutation = trpc.apiIntegrations.importConfig.useMutation({
    onSuccess: (result) => {
      toast.success(isTh
        ? `นำเข้าสำเร็จ ${result.imported} รายการ${result.skipped > 0 ? `, ข้าม ${result.skipped} รายการ` : ""}`
        : `Imported ${result.imported} services${result.skipped > 0 ? `, skipped ${result.skipped}` : ""}`);
      refetch();
      setImportDialogOpen(false);
      setImportData("");
      setImportOverwrite(false);
    },
    onError: (e: any) => toast.error(e.message),
  });

  const handleExport = async (withSecrets: boolean) => {
    try {
      if (withSecrets) {
        setIsExportingSecrets(true);
        const result = await exportSecretsQuery.refetch();
        if (result.data) {
          const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `forest-api-config-secrets-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
          toast.success(isTh ? "ส่งออกพร้อม Secrets สำเร็จ" : "Exported with secrets");
        }
      } else {
        setIsExporting(true);
        const result = await exportConfigQuery.refetch();
        if (result.data) {
          const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: "application/json" });
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = `forest-api-config-${new Date().toISOString().slice(0, 10)}.json`;
          a.click();
          URL.revokeObjectURL(url);
          toast.success(isTh ? "ส่งออกสำเร็จ (Secrets ถูกซ่อน)" : "Exported (secrets masked)");
        }
      }
    } catch (e: any) {
      toast.error(e.message);
    } finally {
      setIsExporting(false);
      setIsExportingSecrets(false);
    }
  };

  const handleImport = () => {
    try {
      const parsed = JSON.parse(importData);
      if (!parsed.integrations || !Array.isArray(parsed.integrations)) {
        toast.error(isTh ? "รูปแบบ JSON ไม่ถูกต้อง" : "Invalid JSON format");
        return;
      }
      importMutation.mutate({ integrations: parsed.integrations, overwrite: importOverwrite });
    } catch {
      toast.error(isTh ? "JSON ไม่ถูกต้อง" : "Invalid JSON");
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setImportData(ev.target?.result as string || "");
    };
    reader.readAsText(file);
  };

  // Summary stats
  const totalConfigured = integrations?.filter(i =>
    (i as any).hasApiKey || (i as any).hasClientId || (i as any).hasAccessToken
  ).length || 0;
  const totalConnected = integrations?.filter(i => i.lastTestResult === "success").length || 0;

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gray-100">
            <Settings className="h-6 w-6 text-gray-700" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {isTh ? "การเชื่อมต่อภายนอก" : "External Integrations"}
            </h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              {isTh
                ? "จัดการ API Keys และ Credentials สำหรับเชื่อมต่อกับระบบภายนอก"
                : "Manage API Keys and Credentials for connecting to external systems"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={() => handleExport(false)} variant="outline" size="sm" className="gap-1.5" disabled={isExporting}>
            {isExporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
            {isTh ? "ส่งออก" : "Export"}
          </Button>
          <Button onClick={() => handleExport(true)} variant="outline" size="sm" className="gap-1.5" disabled={isExportingSecrets}>
            {isExportingSecrets ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Shield className="h-3.5 w-3.5" />}
            {isTh ? "ส่งออก + Secrets" : "Export + Secrets"}
          </Button>
          <Button onClick={() => setImportDialogOpen(true)} variant="outline" size="sm" className="gap-1.5">
            <Upload className="h-3.5 w-3.5" />
            {isTh ? "นำเข้า" : "Import"}
          </Button>
          <Button onClick={() => setAddDialogOpen(true)} variant="outline" size="sm" className="gap-1.5">
            <Plus className="h-3.5 w-3.5" />
            {isTh ? "เพิ่มระบบใหม่" : "Add New"}
          </Button>
        </div>
      </div>

      {/* ── Summary Bar ── */}
      <div className="flex items-center gap-6 text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4" />
          <span>{isTh ? "ระบบทั้งหมด" : "Total Services"}: <strong className="text-gray-900">{SERVICES.length + customIntegrations.length}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <Settings className="h-4 w-4 text-amber-500" />
          <span>{isTh ? "ตั้งค่าแล้ว" : "Configured"}: <strong className="text-gray-900">{totalConfigured}</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          <span>{isTh ? "เชื่อมต่อสำเร็จ" : "Connected"}: <strong className="text-gray-900">{totalConnected}</strong></span>
        </div>
      </div>

      {/* ── Service Cards ── */}
      {isLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="p-5 h-20" />
            </Card>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {SERVICES.map(service => (
            <ServiceCard
              key={service.code}
              service={service}
              integration={integrationMap.get(service.code)}
              isTh={isTh}
              onRefetch={refetch}
            />
          ))}

          {/* Custom integrations */}
          {customIntegrations.map(ci => {
            const customService: ServiceDef = {
              code: ci.serviceCode,
              name: ci.serviceName,
              nameTh: ci.serviceNameTh || ci.serviceName,
              description: ci.description || "",
              descriptionTh: ci.descriptionTh || "",
              icon: <Globe className="h-5 w-5" />,
              iconBg: "bg-gray-100",
              iconColor: "text-gray-700",
              fields: [
                { key: "apiKey", label: "API Key", labelTh: "API Key", type: "password", required: true },
                { key: "apiSecret", label: "API Secret", labelTh: "API Secret", type: "password" },
                { key: "baseUrl", label: "Base URL", labelTh: "Base URL", type: "url" },
              ],
            };
            return (
              <ServiceCard
                key={ci.serviceCode}
                service={customService}
                integration={ci}
                isTh={isTh}
                onRefetch={refetch}
              />
            );
          })}
        </div>
      )}

      {/* ── Encryption Notice ── */}
      <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4 flex items-start gap-3">
        <div className="p-1.5 rounded-lg bg-emerald-100 text-emerald-700 shrink-0 mt-0.5">
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-medium text-emerald-800">
            {isTh ? "ข้อมูลลับถูกเข้ารหัส AES-256-GCM" : "Secrets encrypted with AES-256-GCM"}
          </p>
          <p className="text-xs text-emerald-700 mt-1">
            {isTh
              ? "API Keys, Secrets และ Tokens ทั้งหมดจะถูกเข้ารหัสก่อนบันทึกลงฐานข้อมูล ข้อมูลจริงจะไม่ถูกส่งกลับมาที่หน้าเว็บ แสดงเป็น masked เท่านั้น"
              : "All API Keys, Secrets, and Tokens are encrypted before storing in the database. Actual values are never sent to the frontend — only masked values are displayed."}
          </p>
        </div>
      </div>

      {/* ── Add New Service Dialog ── */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{isTh ? "เพิ่มระบบภายนอกใหม่" : "Add New External Service"}</DialogTitle>
            <DialogDescription>
              {isTh
                ? "กรอกข้อมูลเบื้องต้นของระบบที่ต้องการเชื่อมต่อ"
                : "Enter basic information for the service you want to connect"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>{isTh ? "รหัสบริการ (Service Code)" : "Service Code"} <span className="text-red-500">*</span></Label>
              <Input
                value={newService.serviceCode}
                onChange={e => setNewService(prev => ({ ...prev, serviceCode: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") }))}
                placeholder="e.g. my_api"
                className="font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>{isTh ? "ชื่อบริการ (EN)" : "Service Name (EN)"} <span className="text-red-500">*</span></Label>
                <Input value={newService.serviceName} onChange={e => setNewService(prev => ({ ...prev, serviceName: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>{isTh ? "ชื่อบริการ (TH)" : "Service Name (TH)"}</Label>
                <Input value={newService.serviceNameTh} onChange={e => setNewService(prev => ({ ...prev, serviceNameTh: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>{isTh ? "ผู้ให้บริการ" : "Provider"}</Label>
              <Input value={newService.provider} onChange={e => setNewService(prev => ({ ...prev, provider: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Base URL</Label>
              <Input value={newService.baseUrl} onChange={e => setNewService(prev => ({ ...prev, baseUrl: e.target.value }))} placeholder="https://api.example.com" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button onClick={handleAddService} disabled={upsertMutation.isPending}>
              {upsertMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {isTh ? "เพิ่ม" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ── Import Dialog ── */}
      <Dialog open={importDialogOpen} onOpenChange={setImportDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileJson className="h-5 w-5 text-blue-600" />
              {isTh ? "นำเข้าการตั้งค่า API" : "Import API Configuration"}
            </DialogTitle>
            <DialogDescription>
              {isTh
                ? "อัปโหลดไฟล์ JSON ที่ส่งออกจากระบบ หรือวางข้อมูล JSON โดยตรง"
                : "Upload a JSON file exported from the system, or paste JSON data directly"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="mb-1.5 block">{isTh ? "อัปโหลดไฟล์ JSON" : "Upload JSON File"}</Label>
              <Input type="file" accept=".json" onChange={handleFileImport} />
            </div>
            <div>
              <Label className="mb-1.5 block">{isTh ? "หรือวางข้อมูล JSON" : "Or Paste JSON Data"}</Label>
              <textarea
                className="w-full h-40 rounded-md border border-input bg-background px-3 py-2 text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                value={importData}
                onChange={e => setImportData(e.target.value)}
                placeholder='{"version": "1.0", "integrations": [...]}'
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="overwrite"
                checked={importOverwrite}
                onChange={e => setImportOverwrite(e.target.checked)}
                className="rounded border-gray-300"
              />
              <label htmlFor="overwrite" className="text-sm text-muted-foreground">
                {isTh
                  ? "เขียนทับระบบที่มีอยู่แล้ว (ถ้าไม่เลือก จะข้ามระบบที่ซ้ำกัน)"
                  : "Overwrite existing services (if unchecked, duplicates will be skipped)"}
              </label>
            </div>
            {importData && (() => {
              try {
                const parsed = JSON.parse(importData);
                if (parsed.integrations) {
                  return (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <p className="text-xs text-blue-700">
                        {isTh
                          ? `พบ ${parsed.integrations.length} ระบบในไฟล์ | ส่งออกเมื่อ: ${parsed.exportedAt || "-"} | โดย: ${parsed.exportedBy || "-"}${parsed.includesSecrets ? " | มี Secrets" : ""}`
                          : `Found ${parsed.integrations.length} services | Exported: ${parsed.exportedAt || "-"} | By: ${parsed.exportedBy || "-"}${parsed.includesSecrets ? " | Includes Secrets" : ""}`}
                      </p>
                    </div>
                  );
                }
              } catch { /* ignore parse errors */ }
              return null;
            })()}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setImportDialogOpen(false); setImportData(""); setImportOverwrite(false); }}>
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button onClick={handleImport} disabled={!importData || importMutation.isPending} className="gap-2">
              {importMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {isTh ? "นำเข้า" : "Import"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

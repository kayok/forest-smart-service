import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import {
  Settings, Key, Globe, Shield, Wifi, WifiOff, RefreshCw, Eye, EyeOff,
  CheckCircle2, XCircle, AlertTriangle, Clock, ChevronRight, Plus, Trash2,
  Building2, Fingerprint, Scale, MapPin, TreePine, MessageSquare, CreditCard, Bell,
  ArrowLeft,
} from "lucide-react";
import { Link } from "wouter";

// Service icon map
const SERVICE_ICONS: Record<string, React.ReactNode> = {
  thaid: <Fingerprint className="h-5 w-5" />,
  dbd: <Building2 className="h-5 w-5" />,
  court: <Scale className="h-5 w-5" />,
  led: <MapPin className="h-5 w-5" />,
  forest_gis: <TreePine className="h-5 w-5" />,
  egov_msg: <MessageSquare className="h-5 w-5" />,
  promptpay: <CreditCard className="h-5 w-5" />,
  line_notify: <Bell className="h-5 w-5" />,
};

// Service-specific field configs
const SERVICE_FIELDS: Record<string, { key: string; label: string; labelTh: string; type: "text" | "password" | "url"; required?: boolean }[]> = {
  thaid: [
    { key: "clientId", label: "Client ID", labelTh: "Client ID", type: "text", required: true },
    { key: "clientSecret", label: "Client Secret", labelTh: "Client Secret", type: "password", required: true },
    { key: "baseUrl", label: "Well-Known URL", labelTh: "Well-Known URL", type: "url" },
  ],
  dbd: [
    { key: "apiKey", label: "API Key", labelTh: "API Key", type: "password", required: true },
    { key: "baseUrl", label: "API Base URL", labelTh: "API Base URL", type: "url" },
  ],
  court: [
    { key: "apiKey", label: "API Key", labelTh: "API Key", type: "password", required: true },
    { key: "apiSecret", label: "API Secret", labelTh: "API Secret", type: "password" },
    { key: "baseUrl", label: "API Base URL", labelTh: "API Base URL", type: "url" },
  ],
  led: [
    { key: "apiKey", label: "API Key", labelTh: "API Key", type: "password", required: true },
    { key: "baseUrl", label: "API Base URL", labelTh: "API Base URL", type: "url" },
  ],
  forest_gis: [
    { key: "apiKey", label: "API Key", labelTh: "API Key", type: "password", required: true },
    { key: "baseUrl", label: "GIS Server URL", labelTh: "GIS Server URL", type: "url" },
  ],
  egov_msg: [
    { key: "apiKey", label: "API Key", labelTh: "API Key", type: "password", required: true },
    { key: "apiSecret", label: "API Secret", labelTh: "API Secret", type: "password" },
    { key: "baseUrl", label: "Gateway URL", labelTh: "Gateway URL", type: "url" },
  ],
  promptpay: [
    { key: "apiKey", label: "Merchant ID / API Key", labelTh: "Merchant ID / API Key", type: "password", required: true },
    { key: "apiSecret", label: "API Secret", labelTh: "API Secret", type: "password" },
    { key: "baseUrl", label: "Payment Gateway URL", labelTh: "Payment Gateway URL", type: "url" },
  ],
  line_notify: [
    { key: "accessToken", label: "Access Token", labelTh: "Access Token", type: "password", required: true },
  ],
};

function TestResultBadge({ result, message }: { result?: string | null; message?: string | null }) {
  if (!result || result === "untested") {
    return <Badge variant="outline" className="gap-1"><Clock className="h-3 w-3" /> ยังไม่ได้ทดสอบ</Badge>;
  }
  if (result === "success") {
    return <Badge className="gap-1 bg-emerald-600"><CheckCircle2 className="h-3 w-3" /> สำเร็จ</Badge>;
  }
  return (
    <Badge variant="destructive" className="gap-1">
      <XCircle className="h-3 w-3" /> ล้มเหลว
      {message && <span className="ml-1 text-xs font-normal">({message})</span>}
    </Badge>
  );
}

export default function ApiIntegrations() {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Record<string, any>>({});
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newService, setNewService] = useState({ serviceCode: "", serviceName: "", serviceNameTh: "", provider: "", baseUrl: "" });

  const { data: integrations, isLoading, refetch } = trpc.apiIntegrations.list.useQuery();
  const upsertMutation = trpc.apiIntegrations.upsert.useMutation({
    onSuccess: () => { toast.success("บันทึกสำเร็จ"); refetch(); setSelectedService(null); },
    onError: (e: any) => toast.error(e.message),
  });
  const toggleMutation = trpc.apiIntegrations.toggle.useMutation({
    onSuccess: () => { refetch(); },
    onError: (e: any) => toast.error(e.message),
  });
  const testMutation = trpc.apiIntegrations.testConnection.useMutation({
    onSuccess: (data) => {
      if (data.result === "success") toast.success(data.message);
      else toast.error(data.message);
      refetch();
    },
    onError: (e: any) => toast.error(e.message),
  });
  const deleteMutation = trpc.apiIntegrations.delete.useMutation({
    onSuccess: () => { toast.success("ลบสำเร็จ"); refetch(); },
    onError: (e: any) => toast.error(e.message),
  });

  const handleEdit = (integration: any) => {
    setSelectedService(integration.serviceCode);
    setEditForm({
      serviceCode: integration.serviceCode,
      serviceName: integration.serviceName,
      serviceNameTh: integration.serviceNameTh || "",
      description: integration.description || "",
      descriptionTh: integration.descriptionTh || "",
      provider: integration.provider || "",
      baseUrl: integration.baseUrl || "",
      // Use masked values from backend (actual secrets are never sent to frontend)
      apiKey: integration.apiKeyMasked || "",
      apiSecret: integration.apiSecretMasked || "",
      clientId: integration.clientIdMasked || "",
      clientSecret: integration.clientSecretMasked || "",
      accessToken: integration.accessTokenMasked || "",
      refreshToken: "",
      additionalConfig: integration.additionalConfig ? JSON.stringify(integration.additionalConfig, null, 2) : "",
      isActive: integration.isActive,
      // Track which fields have existing encrypted values
      _hasApiKey: integration.hasApiKey,
      _hasApiSecret: integration.hasApiSecret,
      _hasClientId: integration.hasClientId,
      _hasClientSecret: integration.hasClientSecret,
      _hasAccessToken: integration.hasAccessToken,
    });
    setShowSecrets({});
  };

  const handleSave = () => {
    const payload = { ...editForm };
    // Parse additionalConfig if provided
    if (payload.additionalConfig) {
      try { payload.additionalConfig = JSON.parse(payload.additionalConfig); }
      catch { delete payload.additionalConfig; }
    } else {
      delete payload.additionalConfig;
    }
    // Remove empty strings
    Object.keys(payload).forEach(k => { if (payload[k] === "") delete payload[k]; });
    upsertMutation.mutate(payload as any);
  };

  const handleAddService = () => {
    if (!newService.serviceCode || !newService.serviceName) {
      toast.error("กรุณากรอกข้อมูลให้ครบ");
      return;
    }
    upsertMutation.mutate({
      ...newService,
      isActive: false,
    });
    setAddDialogOpen(false);
    setNewService({ serviceCode: "", serviceName: "", serviceNameTh: "", provider: "", baseUrl: "" });
  };

  const selectedIntegration = integrations?.find(i => i.serviceCode === selectedService);
  const fields = selectedService ? SERVICE_FIELDS[selectedService] || [
    { key: "apiKey", label: "API Key", labelTh: "API Key", type: "password" as const, required: true },
    { key: "apiSecret", label: "API Secret", labelTh: "API Secret", type: "password" as const },
    { key: "baseUrl", label: "Base URL", labelTh: "Base URL", type: "url" as const },
  ] : [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin">
            <Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold flex items-center gap-2">
              <Settings className="h-6 w-6 text-emerald-600" />
              ตั้งค่าเชื่อมต่อระบบภายนอก
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              จัดการ API Keys และ Credentials สำหรับเชื่อมต่อระบบภายนอก
            </p>
          </div>
        </div>
        <Button onClick={() => setAddDialogOpen(true)} className="gap-2">
          <Plus className="h-4 w-4" /> เพิ่มระบบใหม่
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-700"><Globe className="h-5 w-5" /></div>
              <div>
                <p className="text-2xl font-bold">{integrations?.length || 0}</p>
                <p className="text-xs text-muted-foreground">ระบบทั้งหมด</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700"><Wifi className="h-5 w-5" /></div>
              <div>
                <p className="text-2xl font-bold">{integrations?.filter(i => i.isActive).length || 0}</p>
                <p className="text-xs text-muted-foreground">เปิดใช้งาน</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-amber-100 text-amber-700"><WifiOff className="h-5 w-5" /></div>
              <div>
                <p className="text-2xl font-bold">{integrations?.filter(i => !i.isActive).length || 0}</p>
                <p className="text-xs text-muted-foreground">ปิดใช้งาน</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-lg bg-green-100 text-green-700"><CheckCircle2 className="h-5 w-5" /></div>
              <div>
                <p className="text-2xl font-bold">{integrations?.filter(i => i.lastTestResult === "success").length || 0}</p>
                <p className="text-xs text-muted-foreground">ทดสอบผ่าน</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      {selectedService && selectedIntegration ? (
        /* Edit Form */
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-emerald-100 text-emerald-700">
                  {SERVICE_ICONS[selectedService] || <Key className="h-5 w-5" />}
                </div>
                <div>
                  <CardTitle className="text-lg">{editForm.serviceNameTh || editForm.serviceName}</CardTitle>
                  <CardDescription>{editForm.provider}</CardDescription>
                </div>
              </div>
              <Button variant="outline" onClick={() => setSelectedService(null)}>กลับ</Button>
            </div>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="credentials">
              <TabsList className="mb-4">
                <TabsTrigger value="credentials" className="gap-1"><Key className="h-3.5 w-3.5" /> Credentials</TabsTrigger>
                <TabsTrigger value="general" className="gap-1"><Settings className="h-3.5 w-3.5" /> ข้อมูลทั่วไป</TabsTrigger>
                <TabsTrigger value="advanced" className="gap-1"><Shield className="h-3.5 w-3.5" /> ขั้นสูง</TabsTrigger>
              </TabsList>

              <TabsContent value="credentials" className="space-y-4">
                <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3 text-sm text-emerald-800 flex items-start gap-2">
                  <Shield className="h-4 w-4 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium flex items-center gap-1.5">
                      <span>🔐</span> ข้อมูลลับถูกเข้ารหัส (AES-256-GCM Encrypted)
                    </p>
                    <p className="mt-1">ค่าที่แสดงเป็น ••••••xxxx คือค่าที่ถูกเข้ารหัสและซ่อนไว้ในฐานข้อมูล ข้อมูลจริงจะไม่ถูกส่งมาที่หน้าเว็บ หากต้องการเปลี่ยนให้ลบค่าเดิมแล้วกรอกค่าใหม่</p>
                  </div>
                </div>

                {fields.map(field => {
                  const hasExistingKey = `_has${field.key.charAt(0).toUpperCase() + field.key.slice(1)}`;
                  const hasExisting = editForm[hasExistingKey];
                  const currentValue = editForm[field.key] || "";
                  const isMasked = currentValue.includes("\u2022");

                  return (
                    <div key={field.key} className="space-y-1.5">
                      <Label className="flex items-center gap-2">
                        {isTh ? field.labelTh : field.label}
                        {field.required && <span className="text-red-500">*</span>}
                        {hasExisting && isMasked && (
                          <Badge variant="outline" className="text-xs gap-1 text-emerald-600 border-emerald-300">
                            <Shield className="h-3 w-3" /> เข้ารหัสแล้ว
                          </Badge>
                        )}
                      </Label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Input
                            type={field.type === "password" && !showSecrets[field.key] ? "password" : "text"}
                            value={currentValue}
                            onChange={e => setEditForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                            placeholder={hasExisting ? "ลบค่าเดิมแล้วกรอกค่าใหม่เพื่อเปลี่ยน..." : `กรอก ${field.label}`}
                            className={`font-mono text-sm ${isMasked ? "text-muted-foreground" : ""}`}
                          />
                          {isMasked && (
                            <div className="absolute right-2 top-1/2 -translate-y-1/2">
                              <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
                                🔒 masked
                              </Badge>
                            </div>
                          )}
                        </div>
                        {field.type === "password" && (
                          <Button
                            variant="outline" size="icon"
                            onClick={() => setShowSecrets(prev => ({ ...prev, [field.key]: !prev[field.key] }))}
                            title={showSecrets[field.key] ? "ซ่อน" : "แสดง"}
                          >
                            {showSecrets[field.key] ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                          </Button>
                        )}
                        {hasExisting && isMasked && (
                          <Button
                            variant="outline" size="icon"
                            onClick={() => setEditForm(prev => ({ ...prev, [field.key]: "" }))}
                            title="ล้างค่าเพื่อกรอกใหม่"
                          >
                            <Trash2 className="h-4 w-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                      {hasExisting && !isMasked && currentValue && (
                        <p className="text-xs text-amber-600 flex items-center gap-1">
                          <AlertTriangle className="h-3 w-3" />
                          ค่าใหม่จะถูกเข้ารหัส AES-256-GCM ก่อนบันทึกลงฐานข้อมูล
                        </p>
                      )}
                    </div>
                  );
                })}

                <div className="flex items-center justify-between pt-4 border-t">
                  <div className="flex items-center gap-3">
                    <Switch
                      checked={editForm.isActive || false}
                      onCheckedChange={v => setEditForm(prev => ({ ...prev, isActive: v }))}
                    />
                    <Label>เปิดใช้งาน</Label>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      onClick={() => testMutation.mutate({ serviceCode: selectedService })}
                      disabled={testMutation.isPending}
                      className="gap-1"
                    >
                      <RefreshCw className={`h-4 w-4 ${testMutation.isPending ? "animate-spin" : ""}`} />
                      ทดสอบการเชื่อมต่อ
                    </Button>
                    <Button onClick={handleSave} disabled={upsertMutation.isPending}>
                      {upsertMutation.isPending ? "กำลังบันทึก..." : "บันทึก"}
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="general" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label>ชื่อบริการ (EN)</Label>
                    <Input value={editForm.serviceName || ""} onChange={e => setEditForm(prev => ({ ...prev, serviceName: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>ชื่อบริการ (TH)</Label>
                    <Input value={editForm.serviceNameTh || ""} onChange={e => setEditForm(prev => ({ ...prev, serviceNameTh: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>ผู้ให้บริการ</Label>
                    <Input value={editForm.provider || ""} onChange={e => setEditForm(prev => ({ ...prev, provider: e.target.value }))} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Base URL</Label>
                    <Input value={editForm.baseUrl || ""} onChange={e => setEditForm(prev => ({ ...prev, baseUrl: e.target.value }))} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>คำอธิบาย (EN)</Label>
                  <Textarea value={editForm.description || ""} onChange={e => setEditForm(prev => ({ ...prev, description: e.target.value }))} rows={2} />
                </div>
                <div className="space-y-1.5">
                  <Label>คำอธิบาย (TH)</Label>
                  <Textarea value={editForm.descriptionTh || ""} onChange={e => setEditForm(prev => ({ ...prev, descriptionTh: e.target.value }))} rows={2} />
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleSave} disabled={upsertMutation.isPending}>
                    {upsertMutation.isPending ? "กำลังบันทึก..." : "บันทึก"}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="advanced" className="space-y-4">
                <div className="space-y-1.5">
                  <Label>Additional Config (JSON)</Label>
                  <Textarea
                    value={editForm.additionalConfig || ""}
                    onChange={e => setEditForm(prev => ({ ...prev, additionalConfig: e.target.value }))}
                    rows={6}
                    className="font-mono text-sm"
                    placeholder='{ "scope": "openid pid name", "wellKnownUrl": "..." }'
                  />
                </div>
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 space-y-3">
                  <p className="text-sm font-medium text-red-800">Danger Zone</p>
                  <Button
                    variant="destructive" size="sm"
                    onClick={() => {
                      if (confirm(`ยืนยันลบการเชื่อมต่อ ${editForm.serviceName}?`)) {
                        deleteMutation.mutate({ serviceCode: selectedService });
                        setSelectedService(null);
                      }
                    }}
                    className="gap-1"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> ลบการเชื่อมต่อนี้
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      ) : (
        /* Integration List */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="pt-6 h-32" />
              </Card>
            ))
          ) : integrations?.map(integration => (
            <Card
              key={integration.serviceCode}
              className="cursor-pointer hover:shadow-md transition-shadow border-l-4"
              style={{ borderLeftColor: integration.isActive ? "#059669" : "#d1d5db" }}
              onClick={() => handleEdit(integration)}
            >
              <CardContent className="pt-6">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${integration.isActive ? "bg-emerald-100 text-emerald-700" : "bg-gray-100 text-gray-500"}`}>
                      {SERVICE_ICONS[integration.serviceCode] || <Key className="h-5 w-5" />}
                    </div>
                    <div>
                      <h3 className="font-semibold">{integration.serviceNameTh || integration.serviceName}</h3>
                      <p className="text-xs text-muted-foreground">{integration.provider}</p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">
                        {isTh ? integration.descriptionTh : integration.description}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <Switch
                      checked={integration.isActive}
                      onCheckedChange={v => {
                        toggleMutation.mutate({ serviceCode: integration.serviceCode, isActive: v });
                      }}
                      onClick={e => e.stopPropagation()}
                    />
                    <TestResultBadge result={integration.lastTestResult} message={integration.lastTestMessage} />
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t">
                  <div className="flex gap-2 flex-wrap">
                    {(integration as any).hasClientId && <Badge variant="outline" className="text-xs gap-1"><Shield className="h-3 w-3 text-emerald-500" /> Client ID 🔐</Badge>}
                    {(integration as any).hasApiKey && <Badge variant="outline" className="text-xs gap-1"><Shield className="h-3 w-3 text-emerald-500" /> API Key 🔐</Badge>}
                    {(integration as any).hasAccessToken && <Badge variant="outline" className="text-xs gap-1"><Shield className="h-3 w-3 text-emerald-500" /> Token 🔐</Badge>}
                    {!(integration as any).hasClientId && !(integration as any).hasApiKey && !(integration as any).hasAccessToken && (
                      <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">ยังไม่ได้ตั้งค่า</Badge>
                    )}
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add New Service Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>เพิ่มระบบภายนอกใหม่</DialogTitle>
            <DialogDescription>กรอกข้อมูลเบื้องต้นของระบบที่ต้องการเชื่อมต่อ</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>รหัสบริการ (Service Code) <span className="text-red-500">*</span></Label>
              <Input
                value={newService.serviceCode}
                onChange={e => setNewService(prev => ({ ...prev, serviceCode: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, "") }))}
                placeholder="เช่น my_api"
                className="font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>ชื่อบริการ (EN) <span className="text-red-500">*</span></Label>
                <Input value={newService.serviceName} onChange={e => setNewService(prev => ({ ...prev, serviceName: e.target.value }))} />
              </div>
              <div className="space-y-1.5">
                <Label>ชื่อบริการ (TH)</Label>
                <Input value={newService.serviceNameTh} onChange={e => setNewService(prev => ({ ...prev, serviceNameTh: e.target.value }))} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>ผู้ให้บริการ</Label>
              <Input value={newService.provider} onChange={e => setNewService(prev => ({ ...prev, provider: e.target.value }))} />
            </div>
            <div className="space-y-1.5">
              <Label>Base URL</Label>
              <Input value={newService.baseUrl} onChange={e => setNewService(prev => ({ ...prev, baseUrl: e.target.value }))} placeholder="https://api.example.com" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>ยกเลิก</Button>
            <Button onClick={handleAddService} disabled={upsertMutation.isPending}>เพิ่ม</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

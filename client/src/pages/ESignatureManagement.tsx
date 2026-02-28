import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Pen, Upload, Star, Trash2, Plus, Shield, FileSignature } from "lucide-react";
import { toast } from "sonner";
import SignaturePad from "@/components/SignaturePad";

export default function ESignatureManagement() {
  const { user } = useAuth();
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const signaturesQuery = trpc.eSignature.list.useQuery();
  const createMutation = trpc.eSignature.create.useMutation({
    onSuccess: () => {
      toast.success("บันทึกลายเซ็นสำเร็จ");
      signaturesQuery.refetch();
      setShowCreateDialog(false);
    },
    onError: (err) => toast.error(err.message),
  });
  const setDefaultMutation = trpc.eSignature.setDefault.useMutation({
    onSuccess: () => {
      toast.success("ตั้งเป็นลายเซ็นหลักแล้ว");
      signaturesQuery.refetch();
    },
    onError: (err) => toast.error(err.message),
  });
  const deleteMutation = trpc.eSignature.delete.useMutation({
    onSuccess: () => {
      toast.success("ลบลายเซ็นสำเร็จ");
      signaturesQuery.refetch();
    },
    onError: (err) => toast.error(err.message),
  });

  const handleSave = (dataUrl: string, type: "draw" | "upload") => {
    createMutation.mutate({
      signatureData: dataUrl,
      signatureType: type,
      isDefault: !signaturesQuery.data?.length,
    });
  };

  const signatures = signaturesQuery.data || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <FileSignature className="h-7 w-7 text-green-700" />
            ลายเซ็นดิจิทัล
          </h1>
          <p className="text-muted-foreground mt-1">
            จัดการลายเซ็นสำหรับลงนามในใบอนุญาตและเอกสารราชการ
          </p>
        </div>
        <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
          <DialogTrigger asChild>
            <Button className="bg-green-700 hover:bg-green-800 gap-1.5">
              <Plus className="h-4 w-4" />
              เพิ่มลายเซ็น
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Pen className="h-5 w-5" />
                สร้างลายเซ็นใหม่
              </DialogTitle>
            </DialogHeader>
            <SignaturePad
              onSave={handleSave}
              onCancel={() => setShowCreateDialog(false)}
            />
          </DialogContent>
        </Dialog>
      </div>

      {/* Security Notice */}
      <Card className="border-blue-200 bg-blue-50/50">
        <CardContent className="pt-4 pb-4">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-blue-900">ความปลอดภัยของลายเซ็นดิจิทัล</p>
              <p className="text-xs text-blue-700 mt-1">
                ลายเซ็นของท่านจะถูกเข้ารหัสและจัดเก็บอย่างปลอดภัย ใช้สำหรับลงนามในเอกสารราชการเท่านั้น
                ระบบจะบันทึกประวัติการใช้งานลายเซ็นทุกครั้งเพื่อความโปร่งใสและตรวจสอบได้
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Signatures List */}
      {signatures.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileSignature className="h-12 w-12 mx-auto text-muted-foreground/50 mb-3" />
            <h3 className="text-lg font-medium mb-1">ยังไม่มีลายเซ็น</h3>
            <p className="text-sm text-muted-foreground mb-4">
              เพิ่มลายเซ็นดิจิทัลเพื่อใช้ลงนามในใบอนุญาตและเอกสารราชการ
            </p>
            <Button onClick={() => setShowCreateDialog(true)} className="bg-green-700 hover:bg-green-800 gap-1.5">
              <Plus className="h-4 w-4" />
              สร้างลายเซ็นแรก
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {signatures.map((sig) => (
            <Card key={sig.id} className={sig.isDefault ? "border-green-300 ring-1 ring-green-200" : ""}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {sig.signatureType === "draw" ? (
                      <Pen className="h-4 w-4 text-muted-foreground" />
                    ) : (
                      <Upload className="h-4 w-4 text-muted-foreground" />
                    )}
                    <CardTitle className="text-sm">
                      {sig.signatureType === "draw" ? "วาดด้วยมือ" : "อัปโหลด"}
                    </CardTitle>
                  </div>
                  {sig.isDefault && (
                    <Badge variant="default" className="bg-green-700 text-xs gap-1">
                      <Star className="h-3 w-3" />
                      หลัก
                    </Badge>
                  )}
                </div>
                <CardDescription className="text-xs">
                  สร้างเมื่อ {new Date(sig.createdAt).toLocaleDateString("th-TH", { year: "numeric", month: "short", day: "numeric" })}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="bg-white border rounded-lg p-3 mb-3">
                  <img
                    src={sig.signatureUrl}
                    alt="ลายเซ็น"
                    className="max-h-[120px] mx-auto object-contain"
                  />
                </div>
                <div className="flex gap-2">
                  {!sig.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1 gap-1"
                      onClick={() => setDefaultMutation.mutate({ id: sig.id })}
                      disabled={setDefaultMutation.isPending}
                    >
                      <Star className="h-3.5 w-3.5" />
                      ตั้งเป็นหลัก
                    </Button>
                  )}
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="gap-1 text-red-600 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-3.5 w-3.5" />
                        ลบ
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>ยืนยันการลบลายเซ็น</AlertDialogTitle>
                        <AlertDialogDescription>
                          ลายเซ็นนี้จะถูกลบออกจากระบบ แต่เอกสารที่ลงนามไปแล้วจะไม่ได้รับผลกระทบ
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>ยกเลิก</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-red-600 hover:bg-red-700"
                          onClick={() => deleteMutation.mutate({ id: sig.id })}
                        >
                          ลบลายเซ็น
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Usage Info */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">วิธีใช้งานลายเซ็นดิจิทัล</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-green-700">1</span>
              </div>
              <div>
                <p className="text-sm font-medium">สร้างลายเซ็น</p>
                <p className="text-xs text-muted-foreground">วาดด้วยมือหรืออัปโหลดรูปลายเซ็น</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-green-700">2</span>
              </div>
              <div>
                <p className="text-sm font-medium">ตั้งเป็นลายเซ็นหลัก</p>
                <p className="text-xs text-muted-foreground">เลือกลายเซ็นที่ต้องการใช้เป็นค่าเริ่มต้น</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                <span className="text-sm font-bold text-green-700">3</span>
              </div>
              <div>
                <p className="text-sm font-medium">ลงนามในเอกสาร</p>
                <p className="text-xs text-muted-foreground">ลายเซ็นจะแสดงบนใบอนุญาตที่ท่านลงนาม</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

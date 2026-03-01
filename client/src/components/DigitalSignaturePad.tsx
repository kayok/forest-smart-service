import { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PenLine, RotateCcw, Check, Shield, Loader2, Type, Upload, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

interface DigitalSignaturePadProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  permitId: number;
  permitNumber: string;
  language: string;
  onSign: (data: { permitId: number; signerName: string; signatureImage?: string }) => Promise<void>;
  isLoading?: boolean;
}

export function DigitalSignaturePad({
  open,
  onOpenChange,
  permitId,
  permitNumber,
  language,
  onSign,
  isLoading = false,
}: DigitalSignaturePadProps) {
  const isTh = language === "th";
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasSignature, setHasSignature] = useState(false);
  const [signerName, setSignerName] = useState("");
  const [signerPosition, setSignerPosition] = useState("");
  const [signMethod, setSignMethod] = useState<"draw" | "type" | "upload">("draw");
  const [typedSignature, setTypedSignature] = useState("");
  const [confirmChecked, setConfirmChecked] = useState(false);
  const [uploadedSignature, setUploadedSignature] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const lastPoint = useRef<{ x: number; y: number } | null>(null);

  // Initialize canvas
  useEffect(() => {
    if (open && canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        // Set canvas size
        const rect = canvas.getBoundingClientRect();
        canvas.width = rect.width * 2;
        canvas.height = rect.height * 2;
        ctx.scale(2, 2);
        // Clear
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, rect.width, rect.height);
        // Draw signature line
        ctx.strokeStyle = "#d1d5db";
        ctx.lineWidth = 1;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(30, rect.height - 40);
        ctx.lineTo(rect.width - 30, rect.height - 40);
        ctx.stroke();
        ctx.setLineDash([]);
        // Label
        ctx.fillStyle = "#9ca3af";
        ctx.font = "12px Sarabun, sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(isTh ? "ลงนามที่นี่" : "Sign here", rect.width / 2, rect.height - 20);
        // Set drawing style
        ctx.strokeStyle = "#1a1a1a";
        ctx.lineWidth = 2.5;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
      }
    }
  }, [open, isTh]);

  const getCanvasPoint = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    let clientX: number, clientY: number;
    if ("touches" in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }, []);

  const startDrawing = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    const point = getCanvasPoint(e);
    if (!point) return;
    setIsDrawing(true);
    lastPoint.current = point;
    setHasSignature(true);
  }, [getCanvasPoint]);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    e.preventDefault();
    if (!isDrawing || !canvasRef.current || !lastPoint.current) return;
    const ctx = canvasRef.current.getContext("2d");
    const point = getCanvasPoint(e);
    if (!ctx || !point) return;

    ctx.strokeStyle = "#1a1a1a";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPoint.current.x, lastPoint.current.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    lastPoint.current = point;
  }, [isDrawing, getCanvasPoint]);

  const stopDrawing = useCallback(() => {
    setIsDrawing(false);
    lastPoint.current = null;
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, rect.width, rect.height);
    // Redraw line
    ctx.strokeStyle = "#d1d5db";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(30, rect.height - 40);
    ctx.lineTo(rect.width - 30, rect.height - 40);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = "#9ca3af";
    ctx.font = "12px Sarabun, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(isTh ? "ลงนามที่นี่" : "Sign here", rect.width / 2, rect.height - 20);
    setHasSignature(false);
  }, [isTh]);

  const getSignatureImage = useCallback((): string | undefined => {
    if (signMethod === "draw" && canvasRef.current) {
      return canvasRef.current.toDataURL("image/png");
    }
    if (signMethod === "type" && typedSignature) {
      // Create a canvas with typed text
      const canvas = document.createElement("canvas");
      canvas.width = 600;
      canvas.height = 200;
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, 600, 200);
        ctx.fillStyle = "#1a1a1a";
        ctx.font = "italic 48px 'Dancing Script', 'Sarabun', cursive, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(typedSignature, 300, 90);
        // Line
        ctx.strokeStyle = "#d1d5db";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(50, 140);
        ctx.lineTo(550, 140);
        ctx.stroke();
      }
      return canvas.toDataURL("image/png");
    }
    if (signMethod === "upload" && uploadedSignature) {
      return uploadedSignature;
    }
    return undefined;
  }, [signMethod, typedSignature, uploadedSignature]);

  const handleSign = async () => {
    if (!signerName.trim()) {
      toast.error(isTh ? "กรุณาระบุชื่อผู้ลงนาม" : "Please enter signer name");
      return;
    }
    if (!confirmChecked) {
      toast.error(isTh ? "กรุณายืนยันการลงนาม" : "Please confirm the signature");
      return;
    }
    if (signMethod === "draw" && !hasSignature) {
      toast.error(isTh ? "กรุณาลงนามก่อน" : "Please draw your signature first");
      return;
    }
    if (signMethod === "type" && !typedSignature.trim()) {
      toast.error(isTh ? "กรุณาพิมพ์ลายเซ็น" : "Please type your signature");
      return;
    }
    if (signMethod === "upload" && !uploadedSignature) {
      toast.error(isTh ? "กรุณาอัปโหลดลายเซ็น" : "Please upload a signature image");
      return;
    }

    try {
      const signatureImage = getSignatureImage();
      await onSign({ permitId, signerName: signerName.trim(), signatureImage });
      onOpenChange(false);
      // Reset
      setSignerName("");
      setSignerPosition("");
      setTypedSignature("");
      setConfirmChecked(false);
      setHasSignature(false);
    } catch (err) {
      // Error handled by parent
    }
  };

  const canSign = signerName.trim() && confirmChecked && (
    (signMethod === "draw" && hasSignature) ||
    (signMethod === "type" && typedSignature.trim())
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-green-600" />
            {isTh ? "ลงนามดิจิทัลในใบอนุญาต" : "Digital Signature for Permit"}
          </DialogTitle>
        </DialogHeader>

        {/* Permit Info */}
        <Card className="border-green-200 bg-green-50/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center">
                <Shield className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-semibold text-green-800">
                  {isTh ? "ใบอนุญาตเลขที่" : "Permit No."}: {permitNumber}
                </p>
                <p className="text-xs text-green-600">
                  {isTh
                    ? "การลงนามดิจิทัลจะสร้าง hash เฉพาะสำหรับยืนยันความถูกต้อง"
                    : "Digital signing creates a unique hash for verification"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Signer Info */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              {isTh ? "ชื่อผู้ลงนาม *" : "Signer Name *"}
            </Label>
            <Input
              value={signerName}
              onChange={(e) => setSignerName(e.target.value)}
              placeholder={isTh ? "ชื่อ-นามสกุล" : "Full name"}
            />
          </div>
          <div className="space-y-2">
            <Label className="text-sm font-medium">
              {isTh ? "ตำแหน่ง" : "Position"}
            </Label>
            <Input
              value={signerPosition}
              onChange={(e) => setSignerPosition(e.target.value)}
              placeholder={isTh ? "เช่น ผู้อำนวยการสำนัก" : "e.g. Bureau Director"}
            />
          </div>
        </div>

        {/* Signature Method Tabs */}
        <Tabs value={signMethod} onValueChange={(v) => setSignMethod(v as any)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="draw" className="flex items-center gap-2">
              <PenLine className="h-4 w-4" />
              {isTh ? "วาดลายเซ็น" : "Draw Signature"}
            </TabsTrigger>
            <TabsTrigger value="type" className="flex items-center gap-2">
              <Type className="h-4 w-4" />
              {isTh ? "พิมพ์" : "Type"}
            </TabsTrigger>
            <TabsTrigger value="upload" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              {isTh ? "อัปโหลด" : "Upload"}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="draw" className="mt-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {isTh ? "ใช้เมาส์หรือนิ้ววาดลายเซ็นด้านล่าง" : "Use mouse or finger to draw below"}
                </p>
                <Button variant="ghost" size="sm" onClick={clearCanvas}>
                  <RotateCcw className="h-4 w-4 mr-1" />
                  {isTh ? "ล้าง" : "Clear"}
                </Button>
              </div>
              <div className="border-2 border-dashed border-gray-300 rounded-xl overflow-hidden bg-white">
                <canvas
                  ref={canvasRef}
                  className="w-full cursor-crosshair touch-none"
                  style={{ height: "200px" }}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  onTouchStart={startDrawing}
                  onTouchMove={draw}
                  onTouchEnd={stopDrawing}
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="type" className="mt-4">
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {isTh ? "พิมพ์ชื่อเพื่อสร้างลายเซ็นอัตโนมัติ" : "Type your name to generate a signature"}
              </p>
              <Input
                value={typedSignature}
                onChange={(e) => setTypedSignature(e.target.value)}
                placeholder={isTh ? "พิมพ์ชื่อ-นามสกุล" : "Type full name"}
                className="text-lg"
              />
              {typedSignature && (
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 bg-white text-center">
                  <p
                    className="text-4xl text-gray-800"
                    style={{ fontFamily: "'Dancing Script', 'Sarabun', cursive, serif", fontStyle: "italic" }}
                  >
                    {typedSignature}
                  </p>
                  <div className="mt-4 border-t border-gray-300 pt-2">
                    <p className="text-xs text-gray-400">{isTh ? "ลายเซ็นอิเล็กทรอนิกส์" : "Electronic Signature"}</p>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="upload" className="mt-4">
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">
                {isTh ? "อัปโหลดไฟล์ลายเซ็น (PNG, JPG) หรือเลือกจากลายเซ็นที่บันทึกไว้" : "Upload signature file (PNG, JPG) or select from saved signatures"}
              </p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (file.size > 2 * 1024 * 1024) {
                    toast.error(isTh ? "ไฟล์ต้องไม่เกิน 2MB" : "File must be under 2MB");
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => {
                    setUploadedSignature(reader.result as string);
                  };
                  reader.readAsDataURL(file);
                }}
              />
              <Button
                variant="outline"
                className="w-full h-12 border-dashed border-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="h-4 w-4 mr-2" />
                {isTh ? "เลือกไฟล์ลายเซ็น" : "Choose Signature File"}
              </Button>
              {uploadedSignature && (
                <div className="border-2 border-dashed border-green-300 rounded-xl p-4 bg-white text-center">
                  <img src={uploadedSignature} alt="Uploaded signature" className="max-h-32 mx-auto" />
                  <div className="mt-2 flex justify-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => { setUploadedSignature(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}>
                      <RotateCcw className="h-3 w-3 mr-1" />
                      {isTh ? "เปลี่ยน" : "Change"}
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </TabsContent>
        </Tabs>

        {/* Legal Confirmation */}
        <Card className="border-amber-200 bg-amber-50/50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-2">
                <p className="text-sm font-medium text-amber-800">
                  {isTh ? "คำยืนยันการลงนามดิจิทัล" : "Digital Signature Confirmation"}
                </p>
                <ul className="text-xs text-amber-700 space-y-1.5">
                  <li>
                    {isTh
                      ? "• ข้าพเจ้ายืนยันว่าได้ตรวจสอบเอกสารและข้อมูลทั้งหมดในใบอนุญาตนี้แล้ว"
                      : "• I confirm that I have reviewed all documents and information in this permit"}
                  </li>
                  <li>
                    {isTh
                      ? "• การลงนามดิจิทัลนี้มีผลผูกพันทางกฎหมายเทียบเท่าลายมือชื่อ ตาม พ.ร.บ.ว่าด้วยธุรกรรมทางอิเล็กทรอนิกส์ พ.ศ. 2544"
                      : "• This digital signature is legally binding under the Electronic Transactions Act B.E. 2544"}
                  </li>
                  <li>
                    {isTh
                      ? "• ระบบจะสร้างรหัสยืนยัน (Verification Code) และ QR Code สำหรับตรวจสอบความถูกต้อง"
                      : "• The system will generate a Verification Code and QR Code for authenticity verification"}
                  </li>
                  <li>
                    {isTh
                      ? "• การลงนามจะถูกบันทึกในระบบ Audit Trail พร้อมวันเวลาและข้อมูลผู้ลงนาม"
                      : "• The signature will be recorded in the Audit Trail with timestamp and signer details"}
                  </li>
                </ul>
                <label className="flex items-center gap-2 cursor-pointer mt-3">
                  <input
                    type="checkbox"
                    checked={confirmChecked}
                    onChange={(e) => setConfirmChecked(e.target.checked)}
                    className="w-4 h-4 rounded border-amber-400 text-green-600 focus:ring-green-500"
                  />
                  <span className="text-sm font-medium text-amber-900">
                    {isTh
                      ? "ข้าพเจ้ายืนยันและยินยอมลงนามดิจิทัลในใบอนุญาตฉบับนี้"
                      : "I confirm and consent to digitally sign this permit"}
                  </span>
                </label>
              </div>
            </div>
          </CardContent>
        </Card>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {isTh ? "ยกเลิก" : "Cancel"}
          </Button>
          <Button
            onClick={handleSign}
            disabled={!canSign || isLoading}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <PenLine className="h-4 w-4 mr-2" />
            )}
            {isTh ? "ลงนามดิจิทัล" : "Sign Digitally"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// Signature verification badge component
export function SignatureVerificationBadge({
  permit,
  language,
  onVerify,
}: {
  permit: any;
  language: string;
  onVerify?: () => void;
}) {
  const isTh = language === "th";

  if (!permit.digitalSignatureHash) {
    return (
      <div className="flex items-center gap-2 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
        <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-amber-700 dark:text-amber-400">
            {isTh ? "ยังไม่ได้ลงนามดิจิทัล" : "Not yet digitally signed"}
          </p>
          <p className="text-[10px] text-amber-600/70">
            {isTh ? "ใบอนุญาตนี้ยังไม่ผ่านการลงนามอิเล็กทรอนิกส์" : "This permit has not been electronically signed"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
      <div className="flex items-center gap-2 mb-2">
        <Shield className="h-4 w-4 text-green-600 shrink-0" />
        <span className="text-xs font-semibold text-green-700 dark:text-green-400">
          {isTh ? "ลงนามดิจิทัลแล้ว" : "Digitally Signed"}
        </span>
        <Check className="h-3.5 w-3.5 text-green-600" />
      </div>
      <div className="grid grid-cols-2 gap-2 text-[10px]">
        {permit.signedBy && (
          <div>
            <span className="text-green-600/70">{isTh ? "ผู้ลงนาม:" : "Signed by:"}</span>
            <p className="font-medium text-green-800 dark:text-green-300">{permit.signedBy}</p>
          </div>
        )}
        {permit.signedAt && (
          <div>
            <span className="text-green-600/70">{isTh ? "วันที่ลงนาม:" : "Signed on:"}</span>
            <p className="font-medium text-green-800 dark:text-green-300">
              {new Date(permit.signedAt).toLocaleDateString(isTh ? "th-TH" : "en-US", {
                year: "numeric",
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </p>
          </div>
        )}
        {permit.verificationCode && (
          <div className="col-span-2">
            <span className="text-green-600/70">{isTh ? "รหัสยืนยัน:" : "Verification:"}</span>
            <p className="font-mono font-bold text-green-800 dark:text-green-300 tracking-wider">
              {permit.verificationCode}
            </p>
          </div>
        )}
      </div>
      {onVerify && (
        <Button
          variant="ghost"
          size="sm"
          className="w-full mt-2 text-green-700 hover:bg-green-100 h-7 text-xs"
          onClick={onVerify}
        >
          <Shield className="h-3 w-3 mr-1" />
          {isTh ? "ตรวจสอบความถูกต้อง" : "Verify Authenticity"}
        </Button>
      )}
    </div>
  );
}

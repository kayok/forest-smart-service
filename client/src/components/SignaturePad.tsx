import { useRef, useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Eraser, Upload, Pen, RotateCcw } from "lucide-react";

interface SignaturePadProps {
  onSave: (dataUrl: string, type: "draw" | "upload") => void;
  onCancel?: () => void;
  width?: number;
  height?: number;
  initialImage?: string;
}

export default function SignaturePad({ onSave, onCancel, width = 500, height = 200, initialImage }: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const [mode, setMode] = useState<"draw" | "upload">("draw");
  const [uploadPreview, setUploadPreview] = useState<string | null>(initialImage || null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    // Draw guide line
    ctx.save();
    ctx.strokeStyle = "#e0e0e0";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(40, height - 40);
    ctx.lineTo(width - 40, height - 40);
    ctx.stroke();
    ctx.restore();
  }, [width, height]);

  const getPos = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    if ("touches" in e) {
      const touch = e.touches[0];
      return { x: (touch.clientX - rect.left) * scaleX, y: (touch.clientY - rect.top) * scaleY };
    }
    return { x: (e.clientX - rect.left) * scaleX, y: (e.clientY - rect.top) * scaleY };
  }, []);

  const startDraw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (mode !== "draw") return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    setIsDrawing(true);
    const { x, y } = getPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
  }, [mode, getPos]);

  const draw = useCallback((e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || mode !== "draw") return;
    e.preventDefault();
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.strokeStyle = "#1a1a2e";
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const { x, y } = getPos(e);
    ctx.lineTo(x, y);
    ctx.stroke();
    setHasContent(true);
  }, [isDrawing, mode, getPos]);

  const endDraw = useCallback(() => {
    setIsDrawing(false);
  }, []);

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, width, height);
    // Redraw guide line
    ctx.save();
    ctx.strokeStyle = "#e0e0e0";
    ctx.lineWidth = 1;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.moveTo(40, height - 40);
    ctx.lineTo(width - 40, height - 40);
    ctx.stroke();
    ctx.restore();
    setHasContent(false);
  }, [width, height]);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string;
      setUploadPreview(dataUrl);
      setHasContent(true);
    };
    reader.readAsDataURL(file);
  }, []);

  const handleSave = useCallback(() => {
    if (mode === "upload" && uploadPreview) {
      onSave(uploadPreview, "upload");
    } else if (mode === "draw" && hasContent) {
      const canvas = canvasRef.current;
      if (!canvas) return;
      onSave(canvas.toDataURL("image/png"), "draw");
    }
  }, [mode, uploadPreview, hasContent, onSave]);

  return (
    <div className="space-y-4">
      {/* Mode Toggle */}
      <div className="flex gap-2">
        <Button
          type="button"
          variant={mode === "draw" ? "default" : "outline"}
          size="sm"
          onClick={() => { setMode("draw"); setUploadPreview(null); }}
          className="gap-1.5"
        >
          <Pen className="h-4 w-4" />
          วาดลายเซ็น
        </Button>
        <Button
          type="button"
          variant={mode === "upload" ? "default" : "outline"}
          size="sm"
          onClick={() => setMode("upload")}
          className="gap-1.5"
        >
          <Upload className="h-4 w-4" />
          อัปโหลดรูปภาพ
        </Button>
      </div>

      {/* Draw Mode */}
      {mode === "draw" && (
        <div className="space-y-2">
          <div className="border rounded-lg overflow-hidden bg-white" style={{ touchAction: "none" }}>
            <canvas
              ref={canvasRef}
              width={width}
              height={height}
              className="w-full cursor-crosshair"
              style={{ maxWidth: width }}
              onMouseDown={startDraw}
              onMouseMove={draw}
              onMouseUp={endDraw}
              onMouseLeave={endDraw}
              onTouchStart={startDraw}
              onTouchMove={draw}
              onTouchEnd={endDraw}
            />
          </div>
          <div className="flex gap-2">
            <Button type="button" variant="outline" size="sm" onClick={clearCanvas} className="gap-1.5">
              <Eraser className="h-4 w-4" />
              ลบทั้งหมด
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={clearCanvas} className="gap-1.5">
              <RotateCcw className="h-4 w-4" />
              เริ่มใหม่
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            ใช้เมาส์หรือนิ้ววาดลายเซ็นบนพื้นที่ด้านบน
          </p>
        </div>
      )}

      {/* Upload Mode */}
      {mode === "upload" && (
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          {uploadPreview ? (
            <div className="border rounded-lg p-4 bg-white">
              <img src={uploadPreview} alt="Signature preview" className="max-h-[200px] mx-auto" />
            </div>
          ) : (
            <div
              className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary/50 transition-colors"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">คลิกเพื่ออัปโหลดรูปลายเซ็น</p>
              <p className="text-xs text-muted-foreground mt-1">รองรับ PNG, JPG, SVG</p>
            </div>
          )}
          {uploadPreview && (
            <Button type="button" variant="outline" size="sm" onClick={() => { setUploadPreview(null); setHasContent(false); }}>
              เปลี่ยนรูป
            </Button>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-2 pt-2 border-t">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel}>
            ยกเลิก
          </Button>
        )}
        <Button
          type="button"
          onClick={handleSave}
          disabled={!hasContent && !uploadPreview}
          className="bg-green-700 hover:bg-green-800"
        >
          บันทึกลายเซ็น
        </Button>
      </div>
    </div>
  );
}

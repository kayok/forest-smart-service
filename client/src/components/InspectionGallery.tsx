import { useState, useCallback, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ChevronLeft, ChevronRight, X, ZoomIn, ZoomOut, RotateCw,
  Download, Image as ImageIcon, Maximize2, Minimize2,
} from "lucide-react";

interface GalleryPhoto {
  id: number;
  url: string;
  name: string;
  uploadedByName?: string;
  createdAt?: string;
}

interface InspectionGalleryProps {
  inspectionId: number;
  inspectionLabel?: string;
}

export function InspectionGallery({ inspectionId, inspectionLabel }: InspectionGalleryProps) {
  const { data: attachments } = trpc.inspection.getAttachments.useQuery({ inspectionId });

  const photos: GalleryPhoto[] = (attachments || [])
    .filter((a: any) => a.fileType?.startsWith("image/"))
    .map((a: any) => ({
      id: a.id,
      url: a.fileUrl,
      name: a.fileName,
      uploadedByName: a.uploadedByName,
      createdAt: a.createdAt,
    }));

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  if (photos.length === 0) return null;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <ImageIcon className="h-3.5 w-3.5 text-emerald-600" />
        <span className="text-xs font-medium text-emerald-700">
          รูปภาพ ({photos.length})
        </span>
      </div>
      {/* Thumbnail Grid */}
      <div className="flex flex-wrap gap-1.5">
        {photos.map((photo, idx) => (
          <button
            key={photo.id}
            onClick={() => { setCurrentIndex(idx); setLightboxOpen(true); }}
            className="relative group rounded-lg overflow-hidden border border-emerald-200 hover:border-emerald-400 transition-colors"
          >
            <img
              src={photo.url}
              alt={photo.name}
              className="h-14 w-14 object-cover"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
              <ZoomIn className="h-4 w-4 text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow-lg" />
            </div>
          </button>
        ))}
      </div>

      {/* Lightbox */}
      <LightboxDialog
        photos={photos}
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        currentIndex={currentIndex}
        onIndexChange={setCurrentIndex}
        title={inspectionLabel}
      />
    </div>
  );
}

// ─── Lightbox Dialog Component ───
interface LightboxDialogProps {
  photos: GalleryPhoto[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentIndex: number;
  onIndexChange: (index: number) => void;
  title?: string;
}

function LightboxDialog({ photos, open, onOpenChange, currentIndex, onIndexChange, title }: LightboxDialogProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });

  const photo = photos[currentIndex];

  const resetView = useCallback(() => {
    setZoom(1);
    setRotation(0);
    setPosition({ x: 0, y: 0 });
  }, []);

  const goNext = useCallback(() => {
    if (currentIndex < photos.length - 1) {
      onIndexChange(currentIndex + 1);
      resetView();
    }
  }, [currentIndex, photos.length, onIndexChange, resetView]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      onIndexChange(currentIndex - 1);
      resetView();
    }
  }, [currentIndex, onIndexChange, resetView]);

  // Keyboard navigation
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowRight": goNext(); break;
        case "ArrowLeft": goPrev(); break;
        case "Escape": onOpenChange(false); break;
        case "+": case "=": setZoom(z => Math.min(z + 0.25, 5)); break;
        case "-": setZoom(z => Math.max(z - 0.25, 0.25)); break;
        case "r": setRotation(r => r + 90); break;
        case "0": resetView(); break;
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, goNext, goPrev, onOpenChange, resetView]);

  // Mouse drag for panning when zoomed
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  }, [zoom, position]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDragging) return;
    setPosition({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  // Mouse wheel zoom
  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.15 : 0.15;
    setZoom(z => Math.max(0.25, Math.min(5, z + delta)));
  }, []);

  // Touch support for swipe
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    setTouchStart(e.touches[0].clientX);
  }, []);
  const handleTouchEnd = useCallback((e: React.TouchEvent) => {
    if (touchStart === null) return;
    const diff = e.changedTouches[0].clientX - touchStart;
    if (Math.abs(diff) > 50) {
      if (diff > 0) goPrev();
      else goNext();
    }
    setTouchStart(null);
  }, [touchStart, goPrev, goNext]);

  const handleDownload = useCallback(() => {
    if (!photo) return;
    const a = document.createElement("a");
    a.href = photo.url;
    a.download = photo.name;
    a.target = "_blank";
    a.click();
  }, [photo]);

  if (!photo) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-[95vw] max-h-[95vh] w-[95vw] h-[95vh] p-0 bg-black/95 border-0 overflow-hidden [&>button]:hidden"
        style={{ top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
      >
        {/* Top Bar */}
        <div className="absolute top-0 left-0 right-0 z-20 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent">
          <div className="flex items-center gap-3">
            <span className="text-white/90 text-sm font-medium">
              {title || "รูปภาพตรวจสอบ"}
            </span>
            <Badge variant="secondary" className="text-xs">
              {currentIndex + 1} / {photos.length}
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost" size="icon"
              className="text-white/70 hover:text-white hover:bg-white/10 h-8 w-8"
              onClick={() => setZoom(z => Math.min(z + 0.25, 5))}
              title="ซูมเข้า (+)"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
            <span className="text-white/60 text-xs min-w-[3rem] text-center">
              {Math.round(zoom * 100)}%
            </span>
            <Button
              variant="ghost" size="icon"
              className="text-white/70 hover:text-white hover:bg-white/10 h-8 w-8"
              onClick={() => setZoom(z => Math.max(z - 0.25, 0.25))}
              title="ซูมออก (-)"
            >
              <ZoomOut className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost" size="icon"
              className="text-white/70 hover:text-white hover:bg-white/10 h-8 w-8"
              onClick={() => setRotation(r => r + 90)}
              title="หมุน (R)"
            >
              <RotateCw className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost" size="icon"
              className="text-white/70 hover:text-white hover:bg-white/10 h-8 w-8"
              onClick={resetView}
              title="รีเซ็ต (0)"
            >
              <Minimize2 className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost" size="icon"
              className="text-white/70 hover:text-white hover:bg-white/10 h-8 w-8"
              onClick={handleDownload}
              title="ดาวน์โหลด"
            >
              <Download className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost" size="icon"
              className="text-white/70 hover:text-white hover:bg-white/10 h-8 w-8"
              onClick={() => onOpenChange(false)}
              title="ปิด (Esc)"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main Image Area */}
        <div
          className="flex items-center justify-center w-full h-full select-none"
          style={{ cursor: zoom > 1 ? (isDragging ? "grabbing" : "grab") : "default" }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onWheel={handleWheel}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onDoubleClick={() => {
            if (zoom === 1) setZoom(2);
            else resetView();
          }}
        >
          <img
            src={photo.url}
            alt={photo.name}
            className="max-w-full max-h-full object-contain transition-transform duration-150"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoom}) rotate(${rotation}deg)`,
              pointerEvents: "none",
            }}
            draggable={false}
          />
        </div>

        {/* Navigation Arrows */}
        {currentIndex > 0 && (
          <button
            onClick={goPrev}
            className="absolute left-3 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        )}
        {currentIndex < photos.length - 1 && (
          <button
            onClick={goNext}
            className="absolute right-3 top-1/2 -translate-y-1/2 z-20 bg-black/50 hover:bg-black/70 text-white rounded-full p-2 transition-colors"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        )}

        {/* Bottom Info Bar */}
        <div className="absolute bottom-0 left-0 right-0 z-20 px-4 py-3 bg-gradient-to-t from-black/80 to-transparent">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-white/90 text-sm font-medium truncate max-w-md">{photo.name}</p>
              {photo.uploadedByName && (
                <p className="text-white/50 text-xs">อัปโหลดโดย: {photo.uploadedByName}</p>
              )}
            </div>
            {photo.createdAt && (
              <p className="text-white/50 text-xs">
                {new Date(photo.createdAt).toLocaleDateString("th-TH", {
                  year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
                })}
              </p>
            )}
          </div>

          {/* Thumbnail Strip */}
          {photos.length > 1 && (
            <div className="flex gap-1.5 mt-2 justify-center overflow-x-auto py-1">
              {photos.map((p, idx) => (
                <button
                  key={p.id}
                  onClick={() => { onIndexChange(idx); resetView(); }}
                  className={`flex-shrink-0 rounded overflow-hidden border-2 transition-all ${
                    idx === currentIndex
                      ? "border-white scale-110"
                      : "border-transparent opacity-60 hover:opacity-90"
                  }`}
                >
                  <img
                    src={p.url}
                    alt={p.name}
                    className="h-10 w-10 object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ─── Standalone Lightbox for any photo array ───
interface StandaloneLightboxProps {
  photos: { url: string; name: string; uploadedByName?: string; createdAt?: string }[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialIndex?: number;
  title?: string;
}

export function StandaloneLightbox({ photos, open, onOpenChange, initialIndex = 0, title }: StandaloneLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);

  useEffect(() => {
    if (open) setCurrentIndex(initialIndex);
  }, [open, initialIndex]);

  const galleryPhotos: GalleryPhoto[] = photos.map((p, i) => ({
    id: i,
    url: p.url,
    name: p.name,
    uploadedByName: p.uploadedByName,
    createdAt: p.createdAt,
  }));

  return (
    <LightboxDialog
      photos={galleryPhotos}
      open={open}
      onOpenChange={onOpenChange}
      currentIndex={currentIndex}
      onIndexChange={setCurrentIndex}
      title={title}
    />
  );
}

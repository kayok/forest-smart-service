import { useState, useCallback } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import {
  FileText, ExternalLink, Download, Loader2, ZoomIn, ZoomOut, RotateCw,
  Maximize2, Minimize2
} from "lucide-react";

interface DocumentPreviewDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fileUrl: string | null;
  fileName: string;
  /** Optional: Thai language mode */
  isTh?: boolean;
}

export function DocumentPreviewDialog({
  open, onOpenChange, fileUrl, fileName, isTh = true
}: DocumentPreviewDialogProps) {
  const [zoom, setZoom] = useState(100);
  const [rotation, setRotation] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const resetView = useCallback(() => {
    setZoom(100);
    setRotation(0);
  }, []);

  const handleClose = useCallback((openState: boolean) => {
    if (!openState) {
      resetView();
    }
    onOpenChange(openState);
  }, [onOpenChange, resetView]);

  const zoomIn = () => setZoom(prev => Math.min(prev + 25, 300));
  const zoomOut = () => setZoom(prev => Math.max(prev - 25, 25));
  const rotate = () => setRotation(prev => (prev + 90) % 360);

  if (!fileUrl) return null;

  const isPdf = fileName.toLowerCase().endsWith(".pdf");
  const isImage = /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/i.test(fileName);
  const isOfficeDoc = /\.(doc|docx|xls|xlsx|ppt|pptx)$/i.test(fileName);

  const getPdfViewerUrl = () => {
    const isSameOrigin = fileUrl.startsWith(window.location.origin);
    return isSameOrigin
      ? fileUrl
      : `https://docs.google.com/gview?url=${encodeURIComponent(fileUrl)}&embedded=true`;
  };

  const getOfficeViewerUrl = () => {
    return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(fileUrl)}`;
  };

  const dialogClass = isFullscreen
    ? "max-w-[100vw] w-[100vw] h-[100vh] m-0 rounded-none p-0 flex flex-col"
    : "max-w-4xl w-[95vw] h-[85vh] p-0 flex flex-col";

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className={dialogClass}>
        <DialogHeader className="px-4 py-3 border-b flex-row items-center justify-between space-y-0">
          <DialogTitle className="text-sm flex items-center gap-2 truncate pr-4">
            <FileText className="h-4 w-4 text-blue-600 shrink-0" />
            <span className="truncate">{fileName}</span>
            {isImage && (
              <span className="text-xs text-muted-foreground shrink-0">({zoom}%)</span>
            )}
          </DialogTitle>
          <div className="flex items-center gap-1 shrink-0">
            <TooltipProvider delayDuration={200}>
              {/* Image zoom/rotate controls */}
              {isImage && (
                <>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={zoomOut} disabled={zoom <= 25}>
                        <ZoomOut className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>{isTh ? "ซูมออก" : "Zoom Out"}</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={zoomIn} disabled={zoom >= 300}>
                        <ZoomIn className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>{isTh ? "ซูมเข้า" : "Zoom In"}</p></TooltipContent>
                  </Tooltip>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={rotate}>
                        <RotateCw className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent><p>{isTh ? "หมุน" : "Rotate"}</p></TooltipContent>
                  </Tooltip>
                  <div className="w-px h-5 bg-border mx-0.5" />
                </>
              )}

              {/* Fullscreen toggle */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button size="sm" variant="outline" className="h-7 w-7 p-0" onClick={() => setIsFullscreen(prev => !prev)}>
                    {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
                  </Button>
                </TooltipTrigger>
                <TooltipContent><p>{isFullscreen ? (isTh ? "ย่อ" : "Exit Fullscreen") : (isTh ? "เต็มจอ" : "Fullscreen")}</p></TooltipContent>
              </Tooltip>

              {/* Open in new tab */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      <ExternalLink className="h-3 w-3 mr-1" />
                      {isTh ? "แท็บใหม่" : "New Tab"}
                    </Button>
                  </a>
                </TooltipTrigger>
                <TooltipContent><p>{isTh ? "เปิดในแท็บใหม่" : "Open in new tab"}</p></TooltipContent>
              </Tooltip>

              {/* Download */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <a href={fileUrl} download={fileName}>
                    <Button size="sm" variant="outline" className="h-7 text-xs">
                      <Download className="h-3 w-3 mr-1" />
                      {isTh ? "ดาวน์โหลด" : "Download"}
                    </Button>
                  </a>
                </TooltipTrigger>
                <TooltipContent><p>{isTh ? "ดาวน์โหลดไฟล์" : "Download file"}</p></TooltipContent>
              </Tooltip>
            </TooltipProvider>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden bg-gray-100 dark:bg-gray-900">
          {/* PDF Preview */}
          {isPdf && (
            <div className="w-full h-full relative">
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-900 z-0">
                <div className="flex flex-col items-center gap-2 text-gray-400">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <p className="text-sm">{isTh ? "กำลังโหลดเอกสาร PDF..." : "Loading PDF document..."}</p>
                </div>
              </div>
              <iframe
                src={getPdfViewerUrl()}
                className="w-full h-full border-0 relative z-10 bg-white"
                title={fileName}
                onLoad={(e) => {
                  (e.target as HTMLIFrameElement).style.opacity = '1';
                }}
                style={{ opacity: 0, transition: 'opacity 0.3s ease' }}
              />
            </div>
          )}

          {/* Image Preview with zoom/rotate */}
          {isImage && (
            <div className="w-full h-full flex items-center justify-center p-4 overflow-auto">
              <img
                src={fileUrl}
                alt={fileName}
                className="max-w-none object-contain transition-transform duration-200 cursor-grab active:cursor-grabbing"
                style={{
                  transform: `scale(${zoom / 100}) rotate(${rotation}deg)`,
                  transformOrigin: 'center center',
                }}
                draggable={false}
                onDoubleClick={() => {
                  if (zoom === 100) {
                    setZoom(200);
                  } else {
                    setZoom(100);
                    setRotation(0);
                  }
                }}
              />
            </div>
          )}

          {/* Office document preview */}
          {isOfficeDoc && (
            <div className="w-full h-full relative">
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-900 z-0">
                <div className="flex flex-col items-center gap-2 text-gray-400">
                  <Loader2 className="h-8 w-8 animate-spin" />
                  <p className="text-sm">{isTh ? "กำลังโหลดเอกสาร..." : "Loading document..."}</p>
                </div>
              </div>
              <iframe
                src={getOfficeViewerUrl()}
                className="w-full h-full border-0 relative z-10 bg-white"
                title={fileName}
                onLoad={(e) => {
                  (e.target as HTMLIFrameElement).style.opacity = '1';
                }}
                style={{ opacity: 0, transition: 'opacity 0.3s ease' }}
              />
            </div>
          )}

          {/* Unsupported file type */}
          {!isPdf && !isImage && !isOfficeDoc && (
            <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-gray-500">
              <FileText className="h-12 w-12 text-gray-300" />
              <p className="text-sm font-medium">{isTh ? "ไม่สามารถแสดงตัวอย่างไฟล์นี้ได้" : "Cannot preview this file type"}</p>
              <p className="text-xs text-muted-foreground">{fileName.split('.').pop()?.toUpperCase()} file</p>
              <div className="flex gap-2 mt-2">
                <a href={fileUrl} target="_blank" rel="noopener noreferrer">
                  <Button size="sm" variant="outline">
                    <ExternalLink className="h-3.5 w-3.5 mr-1" />
                    {isTh ? "เปิดไฟล์" : "Open File"}
                  </Button>
                </a>
                <a href={fileUrl} download={fileName}>
                  <Button size="sm" variant="default">
                    <Download className="h-3.5 w-3.5 mr-1" />
                    {isTh ? "ดาวน์โหลด" : "Download"}
                  </Button>
                </a>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

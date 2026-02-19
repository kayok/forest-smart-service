import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover, PopoverContent, PopoverTrigger,
} from "@/components/ui/popover";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from "@/components/ui/dialog";
import {
  Bookmark, BookmarkPlus, Star, Trash2, Edit2, Check, X, Filter,
} from "lucide-react";
import { toast } from "sonner";

export interface FilterPreset {
  id: string;
  name: string;
  filters: Record<string, string>;
  dateRange?: { from?: string; to?: string };
  sortOrder?: string;
  isPinned?: boolean;
  createdAt: number;
}

interface SavedFiltersProps {
  /** Unique storage key per page */
  storageKey: string;
  /** Current filter state to save */
  currentFilters: Record<string, string>;
  /** Current date range */
  currentDateRange?: { from?: Date; to?: Date };
  /** Current sort order */
  currentSortOrder?: string;
  /** Callback to apply a saved preset */
  onApplyPreset: (preset: FilterPreset) => void;
  /** Language */
  language?: string;
}

export function SavedFilters({
  storageKey,
  currentFilters,
  currentDateRange,
  currentSortOrder,
  onApplyPreset,
  language = "th",
}: SavedFiltersProps) {
  const isTh = language === "th";
  const [presets, setPresets] = useState<FilterPreset[]>([]);
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [newPresetName, setNewPresetName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [popoverOpen, setPopoverOpen] = useState(false);

  // Load presets from localStorage
  useEffect(() => {
    try {
      const stored = localStorage.getItem(`saved-filters-${storageKey}`);
      if (stored) {
        setPresets(JSON.parse(stored));
      }
    } catch {
      // ignore parse errors
    }
  }, [storageKey]);

  // Save presets to localStorage
  const persistPresets = useCallback((updated: FilterPreset[]) => {
    setPresets(updated);
    localStorage.setItem(`saved-filters-${storageKey}`, JSON.stringify(updated));
  }, [storageKey]);

  const handleSave = () => {
    if (!newPresetName.trim()) return;

    const preset: FilterPreset = {
      id: `preset-${Date.now()}`,
      name: newPresetName.trim(),
      filters: { ...currentFilters },
      dateRange: currentDateRange ? {
        from: currentDateRange.from?.toISOString(),
        to: currentDateRange.to?.toISOString(),
      } : undefined,
      sortOrder: currentSortOrder,
      isPinned: false,
      createdAt: Date.now(),
    };

    persistPresets([...presets, preset]);
    setNewPresetName("");
    setShowSaveDialog(false);
    toast.success(isTh ? `บันทึก "${preset.name}" สำเร็จ` : `Saved "${preset.name}"`);
  };

  const handleDelete = (id: string) => {
    persistPresets(presets.filter((p) => p.id !== id));
    toast.success(isTh ? "ลบตัวกรองสำเร็จ" : "Filter deleted");
  };

  const handleTogglePin = (id: string) => {
    persistPresets(
      presets.map((p) => (p.id === id ? { ...p, isPinned: !p.isPinned } : p))
    );
  };

  const handleRename = (id: string) => {
    if (!editName.trim()) return;
    persistPresets(
      presets.map((p) => (p.id === id ? { ...p, name: editName.trim() } : p))
    );
    setEditingId(null);
    setEditName("");
  };

  const handleApply = (preset: FilterPreset) => {
    onApplyPreset(preset);
    setPopoverOpen(false);
    toast.success(
      isTh ? `ใช้ตัวกรอง "${preset.name}"` : `Applied "${preset.name}"`
    );
  };

  // Check if current filters have any active values
  const hasActiveFilters = Object.values(currentFilters).some(
    (v) => v && v !== "all"
  ) || currentDateRange?.from || currentDateRange?.to;

  // Sort: pinned first, then by creation date
  const sortedPresets = [...presets].sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return b.createdAt - a.createdAt;
  });

  // Pinned presets shown as quick buttons
  const pinnedPresets = sortedPresets.filter((p) => p.isPinned);

  const getFilterSummary = (preset: FilterPreset) => {
    const parts: string[] = [];
    Object.entries(preset.filters).forEach(([key, value]) => {
      if (value && value !== "all") {
        parts.push(`${key}: ${value}`);
      }
    });
    if (preset.dateRange?.from || preset.dateRange?.to) {
      parts.push(isTh ? "ช่วงวันที่" : "Date range");
    }
    if (preset.sortOrder) {
      parts.push(
        preset.sortOrder === "newest"
          ? (isTh ? "ใหม่สุดก่อน" : "Newest")
          : (isTh ? "เก่าสุดก่อน" : "Oldest")
      );
    }
    return parts.join(" · ") || (isTh ? "ไม่มีตัวกรอง" : "No filters");
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Pinned preset quick buttons */}
      {pinnedPresets.map((preset) => (
        <Button
          key={preset.id}
          variant="outline"
          size="sm"
          className="h-8 text-xs gap-1.5 border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
          onClick={() => handleApply(preset)}
        >
          <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
          {preset.name}
        </Button>
      ))}

      {/* Saved filters dropdown */}
      <Popover open={popoverOpen} onOpenChange={setPopoverOpen}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
            <Bookmark className="h-3.5 w-3.5" />
            {isTh ? "ตัวกรองที่บันทึก" : "Saved Filters"}
            {presets.length > 0 && (
              <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-green-100 text-green-700 text-[10px] font-medium">
                {presets.length}
              </span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-0" align="start">
          <div className="p-3 border-b">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">
                {isTh ? "ตัวกรองที่บันทึก" : "Saved Filters"}
              </h4>
              <Button
                variant="ghost"
                size="sm"
                className="h-7 text-xs gap-1 text-green-600 hover:text-green-700"
                onClick={() => setShowSaveDialog(true)}
                disabled={!hasActiveFilters}
              >
                <BookmarkPlus className="h-3.5 w-3.5" />
                {isTh ? "บันทึกปัจจุบัน" : "Save current"}
              </Button>
            </div>
            {!hasActiveFilters && (
              <p className="text-[10px] text-muted-foreground mt-1">
                {isTh
                  ? "ตั้งค่าตัวกรองก่อนบันทึก"
                  : "Set filters before saving"}
              </p>
            )}
          </div>

          {sortedPresets.length === 0 ? (
            <div className="p-6 text-center">
              <Filter className="h-8 w-8 mx-auto text-muted-foreground/30 mb-2" />
              <p className="text-xs text-muted-foreground">
                {isTh
                  ? "ยังไม่มีตัวกรองที่บันทึก"
                  : "No saved filters yet"}
              </p>
              <p className="text-[10px] text-muted-foreground mt-0.5">
                {isTh
                  ? "ตั้งค่าตัวกรองแล้วกด 'บันทึกปัจจุบัน'"
                  : "Set filters and click 'Save current'"}
              </p>
            </div>
          ) : (
            <div className="max-h-[300px] overflow-y-auto">
              {sortedPresets.map((preset) => (
                <div
                  key={preset.id}
                  className="flex items-center gap-2 px-3 py-2 hover:bg-muted/50 border-b last:border-0 group"
                >
                  {editingId === preset.id ? (
                    <div className="flex-1 flex items-center gap-1">
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="h-7 text-xs"
                        autoFocus
                        onKeyDown={(e) => {
                          if (e.key === "Enter") handleRename(preset.id);
                          if (e.key === "Escape") setEditingId(null);
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-green-600"
                        onClick={() => handleRename(preset.id)}
                      >
                        <Check className="h-3 w-3" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0"
                        onClick={() => setEditingId(null)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <button
                        className="flex-1 text-left min-w-0"
                        onClick={() => handleApply(preset)}
                      >
                        <p className="text-sm font-medium truncate">
                          {preset.name}
                        </p>
                        <p className="text-[10px] text-muted-foreground truncate">
                          {getFilterSummary(preset)}
                        </p>
                      </button>
                      <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={() => handleTogglePin(preset.id)}
                          className={`p-1 rounded hover:bg-muted ${
                            preset.isPinned
                              ? "text-amber-500"
                              : "text-muted-foreground"
                          }`}
                          title={
                            preset.isPinned
                              ? (isTh ? "เลิกปักหมุด" : "Unpin")
                              : (isTh ? "ปักหมุด" : "Pin")
                          }
                        >
                          <Star
                            className={`h-3.5 w-3.5 ${
                              preset.isPinned ? "fill-amber-400" : ""
                            }`}
                          />
                        </button>
                        <button
                          onClick={() => {
                            setEditingId(preset.id);
                            setEditName(preset.name);
                          }}
                          className="p-1 rounded hover:bg-muted text-muted-foreground"
                          title={isTh ? "แก้ไขชื่อ" : "Rename"}
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(preset.id)}
                          className="p-1 rounded hover:bg-red-50 text-muted-foreground hover:text-red-500"
                          title={isTh ? "ลบ" : "Delete"}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </PopoverContent>
      </Popover>

      {/* Save Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>
              {isTh ? "บันทึกตัวกรอง" : "Save Filter Preset"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div>
              <label className="text-sm font-medium">
                {isTh ? "ชื่อตัวกรอง" : "Filter name"}
              </label>
              <Input
                value={newPresetName}
                onChange={(e) => setNewPresetName(e.target.value)}
                placeholder={
                  isTh
                    ? "เช่น คำขอ กทม. รอพิจารณา"
                    : "e.g. Bangkok pending apps"
                }
                className="mt-1"
                autoFocus
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleSave();
                }}
              />
            </div>
            <div className="bg-muted/50 rounded-lg p-3">
              <p className="text-xs font-medium mb-1.5">
                {isTh ? "ตัวกรองที่จะบันทึก:" : "Filters to save:"}
              </p>
              <div className="space-y-1">
                {Object.entries(currentFilters).map(([key, value]) => {
                  if (!value || value === "all") return null;
                  return (
                    <div
                      key={key}
                      className="flex items-center gap-2 text-xs text-muted-foreground"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                      <span className="capitalize">{key}:</span>
                      <span className="font-medium text-foreground">
                        {value}
                      </span>
                    </div>
                  );
                })}
                {currentDateRange?.from && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span>{isTh ? "ตั้งแต่:" : "From:"}</span>
                    <span className="font-medium text-foreground">
                      {currentDateRange.from.toLocaleDateString()}
                    </span>
                  </div>
                )}
                {currentDateRange?.to && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span>{isTh ? "ถึง:" : "To:"}</span>
                    <span className="font-medium text-foreground">
                      {currentDateRange.to.toLocaleDateString()}
                    </span>
                  </div>
                )}
                {currentSortOrder && (
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                    <span>{isTh ? "เรียงลำดับ:" : "Sort:"}</span>
                    <span className="font-medium text-foreground">
                      {currentSortOrder === "newest"
                        ? (isTh ? "ใหม่สุดก่อน" : "Newest first")
                        : (isTh ? "เก่าสุดก่อน" : "Oldest first")}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowSaveDialog(false)}
            >
              {isTh ? "ยกเลิก" : "Cancel"}
            </Button>
            <Button
              onClick={handleSave}
              disabled={!newPresetName.trim()}
              className="bg-green-600 hover:bg-green-700"
            >
              <BookmarkPlus className="h-4 w-4 mr-1.5" />
              {isTh ? "บันทึก" : "Save"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

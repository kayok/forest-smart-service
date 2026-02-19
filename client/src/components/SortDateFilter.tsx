import { useState, useCallback, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowUpDown, ArrowUp, ArrowDown, CalendarDays, X, ChevronRight } from "lucide-react";
import { format, subDays, startOfMonth, endOfMonth, startOfYear, endOfYear, startOfWeek, endOfWeek, subMonths, subYears } from "date-fns";
import { th as thLocale, enUS } from "date-fns/locale";
import type { DateRange } from "react-day-picker";

export type SortOrder = "newest" | "oldest";

interface SortDateFilterProps {
  sortOrder: SortOrder;
  onSortChange: (order: SortOrder) => void;
  dateRange: { from?: Date; to?: Date };
  onDateRangeChange: (range: { from?: Date; to?: Date }) => void;
  language?: string;
}

type PresetKey = "today" | "yesterday" | "7days" | "30days" | "thisWeek" | "thisMonth" | "lastMonth" | "thisYear" | "lastYear" | "custom";

interface PresetOption {
  key: PresetKey;
  label: { th: string; en: string };
  getRange: () => { from: Date; to: Date };
}

const PRESETS: PresetOption[] = [
  {
    key: "today",
    label: { th: "วันนี้", en: "Today" },
    getRange: () => {
      const now = new Date();
      return { from: new Date(now.getFullYear(), now.getMonth(), now.getDate()), to: new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59) };
    },
  },
  {
    key: "yesterday",
    label: { th: "เมื่อวาน", en: "Yesterday" },
    getRange: () => {
      const d = subDays(new Date(), 1);
      return { from: new Date(d.getFullYear(), d.getMonth(), d.getDate()), to: new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59) };
    },
  },
  {
    key: "7days",
    label: { th: "7 วันที่ผ่านมา", en: "Last 7 days" },
    getRange: () => ({ from: subDays(new Date(), 6), to: new Date() }),
  },
  {
    key: "30days",
    label: { th: "30 วันที่ผ่านมา", en: "Last 30 days" },
    getRange: () => ({ from: subDays(new Date(), 29), to: new Date() }),
  },
  {
    key: "thisWeek",
    label: { th: "สัปดาห์นี้", en: "This week" },
    getRange: () => ({ from: startOfWeek(new Date(), { weekStartsOn: 1 }), to: endOfWeek(new Date(), { weekStartsOn: 1 }) }),
  },
  {
    key: "thisMonth",
    label: { th: "เดือนนี้", en: "This month" },
    getRange: () => ({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) }),
  },
  {
    key: "lastMonth",
    label: { th: "เดือนที่แล้ว", en: "Last month" },
    getRange: () => {
      const last = subMonths(new Date(), 1);
      return { from: startOfMonth(last), to: endOfMonth(last) };
    },
  },
  {
    key: "thisYear",
    label: { th: "ปีนี้", en: "This year" },
    getRange: () => ({ from: startOfYear(new Date()), to: endOfYear(new Date()) }),
  },
  {
    key: "lastYear",
    label: { th: "ปีที่แล้ว", en: "Last year" },
    getRange: () => {
      const last = subYears(new Date(), 1);
      return { from: startOfYear(last), to: endOfYear(last) };
    },
  },
];

export function SortDateFilter({
  sortOrder,
  onSortChange,
  dateRange,
  onDateRangeChange,
  language = "th",
}: SortDateFilterProps) {
  const isTh = language === "th";
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [activePreset, setActivePreset] = useState<PresetKey | null>(null);
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);

  const handlePresetSelect = useCallback((preset: PresetOption) => {
    const range = preset.getRange();
    onDateRangeChange(range);
    setActivePreset(preset.key);
    setShowCustomCalendar(false);
    setCalendarOpen(false);
  }, [onDateRangeChange]);

  const handleCustomSelect = useCallback(() => {
    setShowCustomCalendar(true);
    setActivePreset("custom");
  }, []);

  const handleDateSelect = useCallback((range: DateRange | undefined) => {
    onDateRangeChange({ from: range?.from, to: range?.to });
    if (range?.from && range?.to) {
      setTimeout(() => setCalendarOpen(false), 400);
    }
  }, [onDateRangeChange]);

  const clearDateRange = useCallback(() => {
    onDateRangeChange({ from: undefined, to: undefined });
    setActivePreset(null);
    setShowCustomCalendar(false);
  }, [onDateRangeChange]);

  const hasDateFilter = !!(dateRange.from || dateRange.to);

  const formatDateDisplay = (date: Date) => {
    return format(date, isTh ? "d MMM yy" : "MMM d, yy", {
      locale: isTh ? thLocale : enUS,
    });
  };

  // Determine display label
  const dateDisplayLabel = useMemo(() => {
    if (!hasDateFilter) return isTh ? "เลือกช่วงเวลา" : "Select period";
    if (activePreset && activePreset !== "custom") {
      const preset = PRESETS.find(p => p.key === activePreset);
      if (preset) return preset.label[isTh ? "th" : "en"];
    }
    if (dateRange.from && dateRange.to) {
      return `${formatDateDisplay(dateRange.from)} — ${formatDateDisplay(dateRange.to)}`;
    }
    if (dateRange.from) return `${isTh ? "ตั้งแต่" : "From"} ${formatDateDisplay(dateRange.from)}`;
    return isTh ? "เลือกช่วงเวลา" : "Select period";
  }, [hasDateFilter, activePreset, dateRange, isTh]);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Sort Order */}
      <Select value={sortOrder} onValueChange={(v) => onSortChange(v as SortOrder)}>
        <SelectTrigger className="w-auto min-w-[150px] h-9 text-sm">
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-muted-foreground" />
            <SelectValue />
          </div>
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="newest">
            <span className="flex items-center gap-1.5">
              <ArrowDown className="h-3.5 w-3.5" />
              {isTh ? "ใหม่สุดก่อน" : "Newest first"}
            </span>
          </SelectItem>
          <SelectItem value="oldest">
            <span className="flex items-center gap-1.5">
              <ArrowUp className="h-3.5 w-3.5" />
              {isTh ? "เก่าสุดก่อน" : "Oldest first"}
            </span>
          </SelectItem>
        </SelectContent>
      </Select>

      {/* Date Range Picker - Redesigned */}
      <Popover open={calendarOpen} onOpenChange={(open) => {
        setCalendarOpen(open);
        if (!open) setShowCustomCalendar(false);
      }}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={`h-9 text-sm gap-1.5 min-w-[180px] justify-start ${hasDateFilter ? "border-green-400 bg-green-50 text-green-700 hover:bg-green-100" : ""}`}
          >
            <CalendarDays className="h-3.5 w-3.5 shrink-0" />
            <span className="truncate">{dateDisplayLabel}</span>
            {hasDateFilter && (
              <X
                className="h-3.5 w-3.5 ml-auto shrink-0 hover:text-red-500"
                onClick={(e) => {
                  e.stopPropagation();
                  clearDateRange();
                }}
              />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start" sideOffset={8}>
          <div className="flex">
            {/* Preset sidebar */}
            <div className="w-48 border-r bg-muted/30 p-2 space-y-0.5">
              <p className="text-xs font-semibold text-muted-foreground px-2 py-1.5 uppercase tracking-wider">
                {isTh ? "ช่วงเวลา" : "Quick Select"}
              </p>
              {PRESETS.map((preset) => (
                <button
                  key={preset.key}
                  onClick={() => handlePresetSelect(preset)}
                  className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                    activePreset === preset.key
                      ? "bg-green-100 text-green-800 font-medium"
                      : "hover:bg-muted text-foreground"
                  }`}
                >
                  {preset.label[isTh ? "th" : "en"]}
                </button>
              ))}
              <div className="border-t my-1.5" />
              <button
                onClick={handleCustomSelect}
                className={`w-full text-left px-3 py-2 rounded-md text-sm flex items-center justify-between transition-colors ${
                  activePreset === "custom"
                    ? "bg-green-100 text-green-800 font-medium"
                    : "hover:bg-muted text-foreground"
                }`}
              >
                {isTh ? "กำหนดเอง..." : "Custom range..."}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Calendar panel - shown for custom or when clicking preset */}
            {showCustomCalendar && (
              <div className="p-3">
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-sm font-medium">
                    {isTh ? "เลือกวันเริ่มต้น — วันสิ้นสุด" : "Select start — end date"}
                  </p>
                </div>
                {/* Date display */}
                <div className="flex items-center gap-2 mb-3 p-2 bg-muted/50 rounded-lg">
                  <div className="flex-1 text-center">
                    <p className="text-[10px] text-muted-foreground mb-0.5">{isTh ? "เริ่มต้น" : "Start"}</p>
                    <p className={`text-sm font-medium ${dateRange.from ? "text-green-700" : "text-muted-foreground"}`}>
                      {dateRange.from ? formatDateDisplay(dateRange.from) : "—"}
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  <div className="flex-1 text-center">
                    <p className="text-[10px] text-muted-foreground mb-0.5">{isTh ? "สิ้นสุด" : "End"}</p>
                    <p className={`text-sm font-medium ${dateRange.to ? "text-green-700" : "text-muted-foreground"}`}>
                      {dateRange.to ? formatDateDisplay(dateRange.to) : "—"}
                    </p>
                  </div>
                </div>
                <Calendar
                  mode="range"
                  selected={{ from: dateRange.from, to: dateRange.to }}
                  onSelect={handleDateSelect}
                  numberOfMonths={2}
                  locale={isTh ? thLocale : enUS}
                  captionLayout="dropdown"
                  fromYear={2020}
                  toYear={2030}
                />
                <div className="flex items-center justify-between mt-2 pt-2 border-t">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={clearDateRange}
                  >
                    <X className="h-3 w-3 mr-1" />
                    {isTh ? "ล้าง" : "Clear"}
                  </Button>
                  <Button
                    size="sm"
                    className="h-7 text-xs bg-green-600 hover:bg-green-700"
                    onClick={() => setCalendarOpen(false)}
                    disabled={!dateRange.from}
                  >
                    {isTh ? "ตกลง" : "Apply"}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </PopoverContent>
      </Popover>

      {/* Active filter chip */}
      {hasDateFilter && (
        <button
          onClick={clearDateRange}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs hover:bg-green-200 transition-colors"
        >
          <CalendarDays className="h-3 w-3" />
          {activePreset && activePreset !== "custom"
            ? PRESETS.find(p => p.key === activePreset)?.label[isTh ? "th" : "en"]
            : dateRange.from && dateRange.to
              ? `${formatDateDisplay(dateRange.from)} — ${formatDateDisplay(dateRange.to)}`
              : isTh ? "กรองวันที่" : "Date filter"
          }
          <X className="h-3 w-3 ml-0.5" />
        </button>
      )}
    </div>
  );
}

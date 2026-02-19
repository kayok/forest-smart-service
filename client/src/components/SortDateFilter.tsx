import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowUpDown, ArrowUp, ArrowDown, CalendarDays, X } from "lucide-react";
import { format } from "date-fns";
import { th as thLocale, enUS } from "date-fns/locale";
import type { DateRange } from "react-day-picker";

export type SortOrder = "newest" | "oldest";

interface SortDateFilterProps {
  /** Current sort order */
  sortOrder: SortOrder;
  /** Callback when sort order changes */
  onSortChange: (order: SortOrder) => void;
  /** Current date range filter */
  dateRange: { from?: Date; to?: Date };
  /** Callback when date range changes */
  onDateRangeChange: (range: { from?: Date; to?: Date }) => void;
  /** Language: "th" or "en" */
  language?: string;
}

export function SortDateFilter({
  sortOrder,
  onSortChange,
  dateRange,
  onDateRangeChange,
  language = "th",
}: SortDateFilterProps) {
  const isTh = language === "th";
  const [calendarOpen, setCalendarOpen] = useState(false);

  const handleDateSelect = useCallback((range: DateRange | undefined) => {
    onDateRangeChange({ from: range?.from, to: range?.to });
    // Close popover when both dates selected
    if (range?.from && range?.to) {
      setTimeout(() => setCalendarOpen(false), 300);
    }
  }, [onDateRangeChange]);

  const clearDateRange = useCallback(() => {
    onDateRangeChange({ from: undefined, to: undefined });
  }, [onDateRangeChange]);

  const hasDateFilter = !!(dateRange.from || dateRange.to);

  const formatDateDisplay = (date: Date) => {
    return format(date, isTh ? "d MMM yyyy" : "MMM d, yyyy", {
      locale: isTh ? thLocale : enUS,
    });
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Sort Order Dropdown */}
      <Select value={sortOrder} onValueChange={(v) => onSortChange(v as SortOrder)}>
        <SelectTrigger className="w-auto min-w-[160px] h-9 text-sm">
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

      {/* Date Range Picker */}
      <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={`h-9 text-sm gap-1.5 ${hasDateFilter ? "border-green-300 bg-green-50 text-green-700 hover:bg-green-100" : ""}`}
          >
            <CalendarDays className="h-3.5 w-3.5" />
            {hasDateFilter ? (
              <span>
                {dateRange.from && formatDateDisplay(dateRange.from)}
                {dateRange.to && ` — ${formatDateDisplay(dateRange.to)}`}
              </span>
            ) : (
              <span>{isTh ? "กรองตามวันที่" : "Filter by date"}</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <div className="p-3 border-b">
            <p className="text-sm font-medium">
              {isTh ? "เลือกช่วงวันที่" : "Select date range"}
            </p>
            <p className="text-xs text-muted-foreground mt-0.5">
              {isTh ? "คลิกวันเริ่มต้นและวันสิ้นสุด" : "Click start date and end date"}
            </p>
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
          {hasDateFilter && (
            <div className="p-2 border-t flex justify-end">
              <Button variant="ghost" size="sm" className="h-7 text-xs text-red-600 hover:text-red-700 hover:bg-red-50" onClick={clearDateRange}>
                <X className="h-3 w-3 mr-1" />
                {isTh ? "ล้างตัวกรอง" : "Clear filter"}
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {/* Active filter badge */}
      {hasDateFilter && (
        <button
          onClick={clearDateRange}
          className="flex items-center gap-1 px-2 py-1 rounded-full bg-green-100 text-green-700 text-xs hover:bg-green-200 transition-colors"
        >
          <CalendarDays className="h-3 w-3" />
          {isTh ? "กรองวันที่: เปิดอยู่" : "Date filter: active"}
          <X className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}

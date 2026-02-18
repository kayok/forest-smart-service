import { useI18n } from "@/lib/i18n";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { MapPin, Building2, Navigation, Mail, Loader2 } from "lucide-react";
import { useThaiAddress } from "@/hooks/useThaiAddress";
import { useEffect, useRef } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface AddressChainSelectProps {
  /** Label prefix for the address section */
  sectionLabel?: string;
  /** Current values */
  provinceCode?: number | null;
  districtCode?: number | null;
  subdistrictCode?: number | null;
  postalCode?: string;
  /** Province name (for backward compatibility - will be used to find code) */
  provinceName?: string;
  /** Callbacks */
  onProvinceChange?: (code: number | null, name: string) => void;
  onDistrictChange?: (code: number | null, name: string) => void;
  onSubdistrictChange?: (code: number | null, name: string) => void;
  onPostalCodeChange?: (postalCode: string) => void;
  /** Whether fields are required */
  required?: boolean;
  /** Whether to show postal code field */
  showPostalCode?: boolean;
  /** Whether to show all 4 fields in a single row on desktop */
  compact?: boolean;
  /** Disabled state */
  disabled?: boolean;
}

export function AddressChainSelect({
  sectionLabel,
  provinceCode: externalProvinceCode,
  districtCode: externalDistrictCode,
  subdistrictCode: externalSubdistrictCode,
  postalCode: externalPostalCode,
  provinceName,
  onProvinceChange,
  onDistrictChange,
  onSubdistrictChange,
  onPostalCodeChange,
  required = false,
  showPostalCode = true,
  compact = false,
  disabled = false,
}: AddressChainSelectProps) {
  const { t, language } = useI18n();
  const address = useThaiAddress(language);
  const initializedRef = useRef(false);

  // Sync external values on mount
  useEffect(() => {
    if (!address.loaded || initializedRef.current) return;
    initializedRef.current = true;

    if (externalProvinceCode) {
      address.setAll({
        provinceCode: externalProvinceCode,
        districtCode: externalDistrictCode ?? null,
        subdistrictCode: externalSubdistrictCode ?? null,
        postalCode: externalPostalCode ?? "",
      });
    } else if (provinceName && address.provinces.length > 0) {
      // Try to find province by name
      const found = address.provinces.find(
        (p) => p.label === provinceName
      );
      if (found) {
        address.handleProvinceChange(found.value);
      }
    }
  }, [address.loaded]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!address.loaded) {
    return (
      <div className="flex items-center gap-2 text-muted-foreground py-4">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">{t("common.loading")}</span>
      </div>
    );
  }

  const gridClass = compact
    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
    : "grid grid-cols-1 sm:grid-cols-2 gap-4";

  return (
    <div className="space-y-3">
      {sectionLabel && (
        <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
          <MapPin className="h-4 w-4 text-emerald-600" />
          {sectionLabel}
        </h4>
      )}
      <div className={gridClass}>
        {/* Province */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium flex items-center gap-1">
            <Building2 className="h-3 w-3 text-muted-foreground" />
            {t("form.province")}
            {required && <span className="text-red-500">*</span>}
          </Label>
          <Select
            value={address.provinceCode ? String(address.provinceCode) : ""}
            onValueChange={(val) => {
              address.handleProvinceChange(val);
              if (onProvinceChange) {
                const code = val ? Number(val) : null;
                const name = address.provinces.find((p) => p.value === val)?.label || "";
                onProvinceChange(code, name);
              }
              // Clear downstream
              if (onDistrictChange) onDistrictChange(null, "");
              if (onSubdistrictChange) onSubdistrictChange(null, "");
              if (onPostalCodeChange) onPostalCodeChange("");
            }}
            disabled={disabled}
          >
            <SelectTrigger className="h-9 text-sm">
              <SelectValue placeholder={language === "th" ? "เลือกจังหวัด" : "Select Province"} />
            </SelectTrigger>
            <SelectContent className="max-h-[280px]">
              {address.provinces.map((p) => (
                <SelectItem key={p.value} value={p.value}>
                  {p.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* District */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium flex items-center gap-1">
            <Navigation className="h-3 w-3 text-muted-foreground" />
            {t("form.district")}
            {required && <span className="text-red-500">*</span>}
          </Label>
          <Select
            value={address.districtCode ? String(address.districtCode) : ""}
            onValueChange={(val) => {
              address.handleDistrictChange(val);
              if (onDistrictChange) {
                const code = val ? Number(val) : null;
                const name = address.districts.find((d) => d.value === val)?.label || "";
                onDistrictChange(code, name);
              }
              if (onSubdistrictChange) onSubdistrictChange(null, "");
              if (onPostalCodeChange) onPostalCodeChange("");
            }}
            disabled={disabled || !address.provinceCode}
          >
            <SelectTrigger className="h-9 text-sm">
              <SelectValue
                placeholder={
                  !address.provinceCode
                    ? language === "th" ? "เลือกจังหวัดก่อน" : "Select province first"
                    : language === "th" ? "เลือกอำเภอ/เขต" : "Select District"
                }
              />
            </SelectTrigger>
            <SelectContent className="max-h-[280px]">
              {address.districts.map((d) => (
                <SelectItem key={d.value} value={d.value}>
                  {d.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Subdistrict */}
        <div className="space-y-1.5">
          <Label className="text-xs font-medium flex items-center gap-1">
            <Navigation className="h-3 w-3 text-muted-foreground" />
            {t("form.subdistrict")}
            {required && <span className="text-red-500">*</span>}
          </Label>
          <Select
            value={address.subdistrictCode ? String(address.subdistrictCode) : ""}
            onValueChange={(val) => {
              address.handleSubdistrictChange(val);
              if (onSubdistrictChange) {
                const code = val ? Number(val) : null;
                const sub = address.subdistricts.find((s) => s.value === val);
                const name = sub?.label || "";
                onSubdistrictChange(code, name);
              }
              // Auto-fill postal code
              if (onPostalCodeChange) {
                const sub = address.subdistricts.find((s) => s.value === val);
                if (sub) {
                  onPostalCodeChange(String(sub.postalCode));
                }
              }
            }}
            disabled={disabled || !address.districtCode}
          >
            <SelectTrigger className="h-9 text-sm">
              <SelectValue
                placeholder={
                  !address.districtCode
                    ? language === "th" ? "เลือกอำเภอก่อน" : "Select district first"
                    : language === "th" ? "เลือกตำบล/แขวง" : "Select Subdistrict"
                }
              />
            </SelectTrigger>
            <SelectContent className="max-h-[280px]">
              {address.subdistricts.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Postal Code */}
        {showPostalCode && (
          <div className="space-y-1.5">
            <Label className="text-xs font-medium flex items-center gap-1">
              <Mail className="h-3 w-3 text-muted-foreground" />
              {language === "th" ? "รหัสไปรษณีย์" : "Postal Code"}
            </Label>
            <Input
              value={address.postalCode || externalPostalCode || ""}
              onChange={(e) => {
                const val = e.target.value.replace(/\D/g, "").slice(0, 5);
                address.setPostalCode(val);
                if (onPostalCodeChange) onPostalCodeChange(val);
              }}
              placeholder="xxxxx"
              maxLength={5}
              className="h-9 text-sm"
              disabled={disabled}
            />
          </div>
        )}
      </div>
    </div>
  );
}

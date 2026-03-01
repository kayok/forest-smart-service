import { useState, useRef, useEffect, useCallback } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  Building2, Search, Loader2, CheckCircle2, AlertCircle, X, ChevronDown,
  MapPin, User, Briefcase, Hash, ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

interface DbdAutoFillProps {
  companyName: string;
  taxId: string;
  onAutoFill: (data: {
    companyName: string;
    juristicType: string;
    taxId: string;
    registrationNumber: string;
    registrationDate: string;
    capitalAmount: string;
    businessType: string;
    companyAddress: string;
    companyProvince: string;
    companyDistrict: string;
    companySubdistrict: string;
    companyPostalCode: string;
    companyPhone: string;
    authorizedPerson: string;
    authorizedPosition: string;
  }) => void;
}

interface SearchResult {
  juristicId: string;
  juristicType: string;
  juristicTypeName: string;
  juristicName: string;
  juristicStatus: string;
  registerDate: string;
}

export function DbdAutoFill({ companyName, taxId, onAutoFill }: DbdAutoFillProps) {
  const { language } = useI18n();
  const isTh = language === "th";
  const [searchMode, setSearchMode] = useState<"name" | "id">("name");
  const [nameQuery, setNameQuery] = useState("");
  const [idQuery, setIdQuery] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedResult, setSelectedResult] = useState<any>(null);
  const [showPreview, setShowPreview] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout>(undefined);

  // Search by name query
  const nameSearch = trpc.dbd.searchByName.useQuery(
    { name: nameQuery },
    { enabled: nameQuery.length >= 2, staleTime: 30000 }
  );

  // Search by ID query
  const idSearch = trpc.dbd.getByJuristicId.useQuery(
    { juristicId: idQuery },
    { enabled: idQuery.length >= 10, staleTime: 30000 }
  );

  // Close dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleNameInput = useCallback((value: string) => {
    setNameQuery(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (value.length >= 2) setShowDropdown(true);
    }, 300);
  }, []);

  const handleIdInput = useCallback((value: string) => {
    const cleaned = value.replace(/\D/g, "");
    setIdQuery(cleaned);
    if (cleaned.length === 13) {
      // Auto-search when 13 digits entered
      setSearchMode("id");
    }
  }, []);

  const handleSelectSearchResult = (result: SearchResult) => {
    setShowDropdown(false);
    setIdQuery(result.juristicId);
    setSearchMode("id");
    // The ID query will auto-trigger and show preview
  };

  // When ID search returns result, show preview
  useEffect(() => {
    if (idSearch.data?.result && !showPreview) {
      setSelectedResult(idSearch.data.result);
      setShowPreview(true);
    }
  }, [idSearch.data?.result]);

  const handleConfirmAutoFill = () => {
    if (!selectedResult) return;

    const typeMap: Record<string, string> = {
      "บริษัทจำกัด": "company_limited",
      "บริษัทมหาชนจำกัด": "public_limited",
      "ห้างหุ้นส่วนสามัญ": "partnership",
      "ห้างหุ้นส่วนจำกัด": "limited_partnership",
      "สหกรณ์": "cooperative",
      "มูลนิธิ": "foundation",
      "สมาคม": "association",
    };

    const directors = selectedResult.directors || [];
    const firstDirector = directors[0];
    const directorName = firstDirector
      ? `${firstDirector.title}${firstDirector.firstName} ${firstDirector.lastName}`
      : "";
    const directorPosition = firstDirector?.type === "managing_partner"
      ? (isTh ? "หุ้นส่วนผู้จัดการ" : "Managing Partner")
      : (isTh ? "กรรมการ" : "Director");

    onAutoFill({
      companyName: selectedResult.juristicNameTh || selectedResult.juristicNameEn || "",
      juristicType: selectedResult.juristicType || typeMap[selectedResult.juristicTypeName] || "",
      taxId: selectedResult.juristicId || "",
      registrationNumber: selectedResult.juristicId || "",
      registrationDate: selectedResult.registerDate || "",
      capitalAmount: selectedResult.registerCapital || "",
      businessType: selectedResult.businessObjective || "",
      companyAddress: selectedResult.address?.fullAddress || "",
      companyProvince: selectedResult.address?.province || "",
      companyDistrict: selectedResult.address?.ampur || "",
      companySubdistrict: selectedResult.address?.tumbol || "",
      companyPostalCode: selectedResult.address?.postalCode || "",
      companyPhone: selectedResult.address?.phone || "",
      authorizedPerson: directorName,
      authorizedPosition: directorPosition,
    });

    toast.success(isTh ? "ดึงข้อมูลจาก DBD สำเร็จ" : "DBD data auto-filled successfully");
    setShowPreview(false);
    setSelectedResult(null);
    setNameQuery("");
    setIdQuery("");
  };

  const searchResults = nameSearch.data?.results || [];
  const isSearching = nameSearch.isLoading || idSearch.isLoading;
  const mode = nameSearch.data?.mode || idSearch.data?.mode || "mock";

  return (
    <div className="space-y-3">
      {/* DBD Lookup Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-purple-100 text-purple-700">
            <Building2 className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-800">
              {isTh ? "ค้นหาข้อมูลนิติบุคคล (DBD)" : "Juristic Person Lookup (DBD)"}
            </h4>
            <p className="text-[11px] text-muted-foreground">
              {isTh
                ? "กรอกชื่อหรือเลขทะเบียนเพื่อดึงข้อมูลอัตโนมัติ"
                : "Enter name or registration number to auto-fill"}
            </p>
          </div>
        </div>
        <Badge variant="outline" className="text-[10px] gap-1">
          {mode === "gdx" ? (
            <><CheckCircle2 className="h-3 w-3 text-green-500" /> GDX API</>
          ) : (
            <><AlertCircle className="h-3 w-3 text-amber-500" /> {isTh ? "ข้อมูลจำลอง" : "Mock Data"}</>
          )}
        </Badge>
      </div>

      {/* Search Tabs */}
      <div className="flex gap-2">
        <Button
          variant={searchMode === "name" ? "default" : "outline"}
          size="sm"
          className="text-xs h-8 gap-1"
          onClick={() => setSearchMode("name")}
        >
          <Search className="h-3 w-3" />
          {isTh ? "ค้นด้วยชื่อ" : "Search by Name"}
        </Button>
        <Button
          variant={searchMode === "id" ? "default" : "outline"}
          size="sm"
          className="text-xs h-8 gap-1"
          onClick={() => setSearchMode("id")}
        >
          <Hash className="h-3 w-3" />
          {isTh ? "ค้นด้วยเลขทะเบียน" : "Search by ID"}
        </Button>
      </div>

      {/* Search Input */}
      <div className="relative" ref={dropdownRef}>
        {searchMode === "name" ? (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={nameQuery}
              onChange={e => handleNameInput(e.target.value)}
              onFocus={() => nameQuery.length >= 2 && setShowDropdown(true)}
              placeholder={isTh ? "พิมพ์ชื่อบริษัท/นิติบุคคล อย่างน้อย 2 ตัวอักษร..." : "Type company name (min 2 chars)..."}
              className="pl-9 pr-10"
            />
            {isSearching && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
          </div>
        ) : (
          <div className="relative">
            <Hash className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={idQuery}
              onChange={e => handleIdInput(e.target.value)}
              maxLength={13}
              placeholder={isTh ? "เลขทะเบียนนิติบุคคล 13 หลัก" : "13-digit registration number"}
              className="pl-9 pr-10 font-mono"
            />
            {idSearch.isLoading && (
              <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
            )}
            {idQuery.length > 0 && idQuery.length < 13 && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                {idQuery.length}/13
              </span>
            )}
          </div>
        )}

        {/* Search Results Dropdown */}
        {showDropdown && searchMode === "name" && searchResults.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white border rounded-lg shadow-lg max-h-64 overflow-y-auto">
            {searchResults.map((r: SearchResult) => (
              <button
                key={r.juristicId}
                type="button"
                className="w-full text-left px-4 py-3 hover:bg-gray-50 border-b last:border-b-0 transition-colors"
                onClick={() => handleSelectSearchResult(r)}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-gray-900 truncate">{r.juristicName}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground font-mono">{r.juristicId}</span>
                      <Badge variant="outline" className="text-[10px] px-1.5 py-0">{r.juristicTypeName}</Badge>
                    </div>
                  </div>
                  <Badge
                    variant={r.juristicStatus.includes("ดำเนินกิจการ") ? "default" : "secondary"}
                    className="text-[10px] shrink-0"
                  >
                    {r.juristicStatus}
                  </Badge>
                </div>
              </button>
            ))}
          </div>
        )}

        {/* No results */}
        {showDropdown && searchMode === "name" && nameQuery.length >= 2 && !nameSearch.isLoading && searchResults.length === 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white border rounded-lg shadow-lg p-4 text-center">
            <p className="text-sm text-muted-foreground">
              {isTh ? "ไม่พบข้อมูลนิติบุคคล" : "No juristic person found"}
            </p>
          </div>
        )}
      </div>

      {/* Preview Card */}
      {showPreview && selectedResult && (
        <Card className="border-purple-200 bg-purple-50/30">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-5 w-5 text-green-600 shrink-0" />
                <div>
                  <h5 className="text-sm font-bold text-gray-900">{selectedResult.juristicNameTh}</h5>
                  {selectedResult.juristicNameEn && (
                    <p className="text-xs text-muted-foreground">{selectedResult.juristicNameEn}</p>
                  )}
                </div>
              </div>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => { setShowPreview(false); setSelectedResult(null); }}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
              <div className="flex items-center gap-1.5">
                <Hash className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">{isTh ? "เลขทะเบียน:" : "Reg. No.:"}</span>
                <span className="font-mono font-medium">{selectedResult.juristicId}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Briefcase className="h-3 w-3 text-muted-foreground" />
                <span className="text-muted-foreground">{isTh ? "ประเภท:" : "Type:"}</span>
                <span className="font-medium">{selectedResult.juristicTypeName}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Badge variant={selectedResult.juristicStatusCode === "active" ? "default" : "destructive"} className="text-[10px]">
                  {selectedResult.juristicStatus}
                </Badge>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-muted-foreground">{isTh ? "ทุน:" : "Capital:"}</span>
                <span className="font-medium">
                  {selectedResult.registerCapital
                    ? new Intl.NumberFormat("th-TH").format(Number(selectedResult.registerCapital)) + " บาท"
                    : "-"}
                </span>
              </div>
              {selectedResult.address && (
                <div className="col-span-2 flex items-start gap-1.5">
                  <MapPin className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                  <span className="text-muted-foreground leading-relaxed">{selectedResult.address.fullAddress}</span>
                </div>
              )}
              {selectedResult.directors?.length > 0 && (
                <div className="col-span-2 flex items-start gap-1.5">
                  <User className="h-3 w-3 text-muted-foreground mt-0.5 shrink-0" />
                  <span className="text-muted-foreground">
                    {isTh ? "กรรมการ:" : "Directors:"}{" "}
                    {selectedResult.directors.map((d: any) => `${d.title}${d.firstName} ${d.lastName}`).join(", ")}
                  </span>
                </div>
              )}
            </div>

            <div className="flex gap-2 pt-2 border-t">
              <Button
                size="sm"
                className="flex-1 gap-1.5 bg-purple-600 hover:bg-purple-700"
                onClick={handleConfirmAutoFill}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isTh ? "ใช้ข้อมูลนี้กรอกฟอร์ม" : "Use this data to fill form"}
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => { setShowPreview(false); setSelectedResult(null); }}
              >
                {isTh ? "ยกเลิก" : "Cancel"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

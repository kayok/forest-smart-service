import { useState, useCallback, useMemo, useEffect } from "react";
import type { Language } from "@/lib/i18n";

// Types
export interface Province {
  code: number;
  nameTh: string;
  nameEn: string;
}

export interface District {
  code: number;
  nameTh: string;
  nameEn: string;
}

export interface Subdistrict {
  code: number;
  nameTh: string;
  nameEn: string;
  postalCode: number;
}

interface AddressData {
  provinces: Province[];
  districts: Record<string, District[]>;
  subdistricts: Record<string, Subdistrict[]>;
}

// Lazy-loaded data
let addressData: AddressData | null = null;
let loadPromise: Promise<AddressData> | null = null;

async function loadAddressData(): Promise<AddressData> {
  if (addressData) return addressData;
  if (loadPromise) return loadPromise;
  loadPromise = import("@/data/thailand-address.json").then((mod) => {
    addressData = mod.default as AddressData;
    return addressData;
  });
  return loadPromise;
}

export interface AddressSelection {
  provinceCode: number | null;
  districtCode: number | null;
  subdistrictCode: number | null;
  postalCode: string;
}

export function useThaiAddress(language: Language = "th", initial?: Partial<AddressSelection>) {
  const [loaded, setLoaded] = useState(!!addressData);
  const [data, setData] = useState<AddressData | null>(addressData);

  const [provinceCode, setProvinceCode] = useState<number | null>(initial?.provinceCode ?? null);
  const [districtCode, setDistrictCode] = useState<number | null>(initial?.districtCode ?? null);
  const [subdistrictCode, setSubdistrictCode] = useState<number | null>(initial?.subdistrictCode ?? null);
  const [postalCode, setPostalCode] = useState<string>(initial?.postalCode ?? "");

  // Load data on mount
  useEffect(() => {
    if (!loaded) {
      loadAddressData().then((d) => {
        setData(d);
        setLoaded(true);
      });
    }
  }, [loaded]);

  // Province list
  const provinces = useMemo(() => {
    if (!data) return [];
    return data.provinces.map((p) => ({
      value: String(p.code),
      label: language === "th" ? p.nameTh : p.nameEn,
      code: p.code,
    }));
  }, [data, language]);

  // Districts for selected province
  const districts = useMemo(() => {
    if (!data || !provinceCode) return [];
    const list = data.districts[String(provinceCode)] || [];
    return list.map((d) => ({
      value: String(d.code),
      label: language === "th" ? d.nameTh : d.nameEn,
      code: d.code,
    }));
  }, [data, provinceCode, language]);

  // Subdistricts for selected district
  const subdistricts = useMemo(() => {
    if (!data || !districtCode) return [];
    const list = data.subdistricts[String(districtCode)] || [];
    return list.map((s) => ({
      value: String(s.code),
      label: language === "th" ? s.nameTh : s.nameEn,
      code: s.code,
      postalCode: s.postalCode,
    }));
  }, [data, districtCode, language]);

  // Get province name by code
  const getProvinceName = useCallback(
    (code: number | null) => {
      if (!data || !code) return "";
      const p = data.provinces.find((p) => p.code === code);
      return p ? (language === "th" ? p.nameTh : p.nameEn) : "";
    },
    [data, language]
  );

  // Handlers
  const handleProvinceChange = useCallback(
    (code: string) => {
      const numCode = code ? Number(code) : null;
      setProvinceCode(numCode);
      setDistrictCode(null);
      setSubdistrictCode(null);
      setPostalCode("");
    },
    []
  );

  const handleDistrictChange = useCallback(
    (code: string) => {
      const numCode = code ? Number(code) : null;
      setDistrictCode(numCode);
      setSubdistrictCode(null);
      setPostalCode("");
    },
    []
  );

  const handleSubdistrictChange = useCallback(
    (code: string) => {
      const numCode = code ? Number(code) : null;
      setSubdistrictCode(numCode);
      // Auto-fill postal code
      if (data && numCode && districtCode) {
        const list = data.subdistricts[String(districtCode)] || [];
        const sub = list.find((s) => s.code === numCode);
        if (sub) {
          setPostalCode(String(sub.postalCode));
        }
      }
    },
    [data, districtCode]
  );

  const reset = useCallback(() => {
    setProvinceCode(null);
    setDistrictCode(null);
    setSubdistrictCode(null);
    setPostalCode("");
  }, []);

  const setAll = useCallback(
    (sel: Partial<AddressSelection>) => {
      if (sel.provinceCode !== undefined) setProvinceCode(sel.provinceCode);
      if (sel.districtCode !== undefined) setDistrictCode(sel.districtCode);
      if (sel.subdistrictCode !== undefined) setSubdistrictCode(sel.subdistrictCode);
      if (sel.postalCode !== undefined) setPostalCode(sel.postalCode);
    },
    []
  );

  return {
    loaded,
    provinces,
    districts,
    subdistricts,
    provinceCode,
    districtCode,
    subdistrictCode,
    postalCode,
    getProvinceName,
    handleProvinceChange,
    handleDistrictChange,
    handleSubdistrictChange,
    setPostalCode,
    reset,
    setAll,
  };
}

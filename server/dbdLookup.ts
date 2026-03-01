/**
 * DBD (Department of Business Development) Lookup Service
 * 
 * Supports two modes:
 * 1. Mock mode (default): Returns realistic simulated data for development/demo
 * 2. Real GDX API mode: Connects to Government Data Exchange (api.egov.go.th) when credentials are configured
 * 
 * GDX API Reference:
 * - DBD-001-04: Lookup by Juristic ID → /ws/dbd/juristic/v4/profile/information?JuristicID=...
 * - DBD-021-04: Search by Name → /ws/dbd/juristic/v4/profile/infobyname?Name=...
 */

// ─── Types ───

export interface DbdJuristicResult {
  juristicId: string;
  juristicType: string;         // "company_limited" | "public_limited" | "partnership" | "limited_partnership" | etc.
  juristicTypeName: string;     // Thai display name
  juristicNameTh: string;
  juristicNameEn: string;
  registerDate: string;         // ISO date format
  registerCapital: string;
  paidRegisterCapital: string;
  juristicStatus: string;       // Thai status text
  juristicStatusCode: "active" | "dissolved" | "liquidated" | "bankrupt" | "dormant";
  standardId: string;           // TSIC 5-digit code
  businessObjective: string;
  address: {
    fullAddress: string;
    building: string;
    roomNo: string;
    floor: string;
    addressNo: string;
    moo: string;
    soi: string;
    road: string;
    tumbol: string;
    ampur: string;
    province: string;
    postalCode: string;
    phone: string;
    email: string;
  };
  directors: Array<{
    sequence: number;
    title: string;
    firstName: string;
    lastName: string;
    type: "director" | "partner" | "managing_partner";
  }>;
}

export interface DbdSearchResult {
  juristicId: string;
  juristicType: string;
  juristicTypeName: string;
  juristicName: string;
  juristicStatus: string;
  registerDate: string;
}

// ─── Mock Data ───

const MOCK_COMPANIES: DbdJuristicResult[] = [
  {
    juristicId: "0105562012345",
    juristicType: "company_limited",
    juristicTypeName: "บริษัทจำกัด",
    juristicNameTh: "บริษัท ป่าไม้ทอง จำกัด",
    juristicNameEn: "PAMAI THONG CO., LTD.",
    registerDate: "2019-03-15",
    registerCapital: "5000000",
    paidRegisterCapital: "5000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "02100",
    businessObjective: "ประกอบกิจการปลูกป่า ทำไม้ และผลิตภัณฑ์จากไม้",
    address: {
      fullAddress: "123/4 ถ.พหลโยธิน แขวงจตุจักร เขตจตุจักร กรุงเทพมหานคร 10900",
      building: "",
      roomNo: "",
      floor: "",
      addressNo: "123/4",
      moo: "",
      soi: "",
      road: "พหลโยธิน",
      tumbol: "จตุจักร",
      ampur: "จตุจักร",
      province: "กรุงเทพมหานคร",
      postalCode: "10900",
      phone: "02-123-4567",
      email: "info@pamaithong.co.th",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "สมชาย", lastName: "ป่าเขียว", type: "director" },
      { sequence: 2, title: "นาง", firstName: "สมหญิง", lastName: "ป่าเขียว", type: "director" },
    ],
  },
  {
    juristicId: "0105555098765",
    juristicType: "company_limited",
    juristicTypeName: "บริษัทจำกัด",
    juristicNameTh: "บริษัท กรีนฟอเรสท์ จำกัด",
    juristicNameEn: "GREEN FOREST CO., LTD.",
    registerDate: "2012-08-20",
    registerCapital: "10000000",
    paidRegisterCapital: "10000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "02200",
    businessObjective: "ประกอบกิจการเกี่ยวกับการทำไม้ การแปรรูปไม้ และผลิตภัณฑ์จากไม้",
    address: {
      fullAddress: "456 ถ.ลาดพร้าว แขวงจอมพล เขตจตุจักร กรุงเทพมหานคร 10900",
      building: "อาคารกรีนทาวเวอร์",
      roomNo: "1501",
      floor: "15",
      addressNo: "456",
      moo: "",
      soi: "",
      road: "ลาดพร้าว",
      tumbol: "จอมพล",
      ampur: "จตุจักร",
      province: "กรุงเทพมหานคร",
      postalCode: "10900",
      phone: "02-987-6543",
      email: "contact@greenforest.co.th",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "วิชัย", lastName: "ธรรมชาติ", type: "director" },
      { sequence: 2, title: "นางสาว", firstName: "ปิยะดา", lastName: "ธรรมชาติ", type: "director" },
      { sequence: 3, title: "นาย", firstName: "ประเสริฐ", lastName: "มั่นคง", type: "director" },
    ],
  },
  {
    juristicId: "0103558034567",
    juristicType: "limited_partnership",
    juristicTypeName: "ห้างหุ้นส่วนจำกัด",
    juristicNameTh: "ห้างหุ้นส่วนจำกัด ไม้สัก เชียงใหม่",
    juristicNameEn: "TEAK CHIANGMAI LIMITED PARTNERSHIP",
    registerDate: "2015-01-10",
    registerCapital: "2000000",
    paidRegisterCapital: "2000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "02100",
    businessObjective: "ประกอบกิจการเกี่ยวกับไม้สัก การปลูกป่าเศรษฐกิจ",
    address: {
      fullAddress: "88/1 ม.5 ต.แม่เหียะ อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50100",
      building: "",
      roomNo: "",
      floor: "",
      addressNo: "88/1",
      moo: "5",
      soi: "",
      road: "",
      tumbol: "แม่เหียะ",
      ampur: "เมืองเชียงใหม่",
      province: "เชียงใหม่",
      postalCode: "50100",
      phone: "053-123-456",
      email: "teak@chiangmai.com",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "อนันต์", lastName: "ไม้สัก", type: "managing_partner" },
      { sequence: 2, title: "นาง", firstName: "มาลี", lastName: "ไม้สัก", type: "partner" },
    ],
  },
  {
    juristicId: "0107560056789",
    juristicType: "public_limited",
    juristicTypeName: "บริษัทมหาชนจำกัด",
    juristicNameTh: "บริษัท ไม้ไทย จำกัด (มหาชน)",
    juristicNameEn: "THAI TIMBER PUBLIC COMPANY LIMITED",
    registerDate: "2017-06-01",
    registerCapital: "500000000",
    paidRegisterCapital: "350000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "16100",
    businessObjective: "ประกอบกิจการผลิตและจำหน่ายไม้แปรรูป เฟอร์นิเจอร์ไม้ ส่งออก",
    address: {
      fullAddress: "999 ถ.รัชดาภิเษก แขวงดินแดง เขตดินแดง กรุงเทพมหานคร 10400",
      building: "อาคารไม้ไทยทาวเวอร์",
      roomNo: "",
      floor: "25",
      addressNo: "999",
      moo: "",
      soi: "",
      road: "รัชดาภิเษก",
      tumbol: "ดินแดง",
      ampur: "ดินแดง",
      province: "กรุงเทพมหานคร",
      postalCode: "10400",
      phone: "02-555-9999",
      email: "info@thaitimber.co.th",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "ธนกร", lastName: "ศรีสุข", type: "director" },
      { sequence: 2, title: "นาย", firstName: "พิชัย", lastName: "ป่างาม", type: "director" },
      { sequence: 3, title: "นางสาว", firstName: "จิราภรณ์", lastName: "วงศ์ไม้", type: "director" },
      { sequence: 4, title: "นาย", firstName: "สุรศักดิ์", lastName: "เจริญทรัพย์", type: "director" },
    ],
  },
  {
    juristicId: "0105563078901",
    juristicType: "company_limited",
    juristicTypeName: "บริษัทจำกัด",
    juristicNameTh: "บริษัท เอ็นไวรอนเมนท์ โซลูชั่น จำกัด",
    juristicNameEn: "ENVIRONMENT SOLUTION CO., LTD.",
    registerDate: "2020-11-25",
    registerCapital: "3000000",
    paidRegisterCapital: "3000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "71121",
    businessObjective: "ประกอบกิจการให้คำปรึกษาด้านสิ่งแวดล้อม การจัดทำรายงาน EIA",
    address: {
      fullAddress: "55/3 ถ.งามวงศ์วาน แขวงลาดยาว เขตจตุจักร กรุงเทพมหานคร 10900",
      building: "",
      roomNo: "",
      floor: "",
      addressNo: "55/3",
      moo: "",
      soi: "14",
      road: "งามวงศ์วาน",
      tumbol: "ลาดยาว",
      ampur: "จตุจักร",
      province: "กรุงเทพมหานคร",
      postalCode: "10900",
      phone: "02-888-7777",
      email: "info@envsolution.co.th",
    },
    directors: [
      { sequence: 1, title: "ดร.", firstName: "กมล", lastName: "สิ่งแวดล้อม", type: "director" },
      { sequence: 2, title: "นางสาว", firstName: "ณัฐชา", lastName: "พิทักษ์ป่า", type: "director" },
    ],
  },
  {
    juristicId: "0105558023456",
    juristicType: "company_limited",
    juristicTypeName: "บริษัทจำกัด",
    juristicNameTh: "บริษัท สวนป่าสมบูรณ์ จำกัด",
    juristicNameEn: "SUAN PA SOMBOON CO., LTD.",
    registerDate: "2015-04-18",
    registerCapital: "8000000",
    paidRegisterCapital: "8000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "02100",
    businessObjective: "ประกอบกิจการปลูกสวนป่าเศรษฐกิจ ไม้ยูคาลิปตัส ไม้สัก",
    address: {
      fullAddress: "199 ม.3 ต.ท่าศาลา อ.เมืองนครศรีธรรมราช จ.นครศรีธรรมราช 80000",
      building: "",
      roomNo: "",
      floor: "",
      addressNo: "199",
      moo: "3",
      soi: "",
      road: "",
      tumbol: "ท่าศาลา",
      ampur: "เมืองนครศรีธรรมราช",
      province: "นครศรีธรรมราช",
      postalCode: "80000",
      phone: "075-123-789",
      email: "suanpa@somboon.co.th",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "ประยุทธ์", lastName: "สวนป่า", type: "director" },
    ],
  },
  {
    juristicId: "0105561045678",
    juristicType: "company_limited",
    juristicTypeName: "บริษัทจำกัด",
    juristicNameTh: "บริษัท ภูเขาทอง พร็อพเพอร์ตี้ จำกัด",
    juristicNameEn: "PHUKHAO THONG PROPERTY CO., LTD.",
    registerDate: "2018-09-12",
    registerCapital: "50000000",
    paidRegisterCapital: "25000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "41001",
    businessObjective: "ประกอบกิจการพัฒนาอสังหาริมทรัพย์ รีสอร์ท โรงแรม",
    address: {
      fullAddress: "77/7 ถ.ทุ่งโฮเต็ล ต.วัดเกต อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50000",
      building: "",
      roomNo: "",
      floor: "",
      addressNo: "77/7",
      moo: "",
      soi: "",
      road: "ทุ่งโฮเต็ล",
      tumbol: "วัดเกต",
      ampur: "เมืองเชียงใหม่",
      province: "เชียงใหม่",
      postalCode: "50000",
      phone: "053-999-888",
      email: "info@phukaothong.co.th",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "ธีรพงษ์", lastName: "ภูเขาทอง", type: "director" },
      { sequence: 2, title: "นาง", firstName: "สุภาพร", lastName: "ภูเขาทอง", type: "director" },
    ],
  },
  {
    juristicId: "0105559034567",
    juristicType: "company_limited",
    juristicTypeName: "บริษัทจำกัด",
    juristicNameTh: "บริษัท อุตสาหกรรมไม้ไผ่ จำกัด",
    juristicNameEn: "BAMBOO INDUSTRY CO., LTD.",
    registerDate: "2016-02-28",
    registerCapital: "15000000",
    paidRegisterCapital: "15000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "16290",
    businessObjective: "ประกอบกิจการผลิตและจำหน่ายผลิตภัณฑ์จากไม้ไผ่ ส่งออก",
    address: {
      fullAddress: "333 ม.8 ต.บ้านกลาง อ.เมืองลำพูน จ.ลำพูน 51000",
      building: "",
      roomNo: "",
      floor: "",
      addressNo: "333",
      moo: "8",
      soi: "",
      road: "",
      tumbol: "บ้านกลาง",
      ampur: "เมืองลำพูน",
      province: "ลำพูน",
      postalCode: "51000",
      phone: "053-567-890",
      email: "bamboo@industry.co.th",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "สุทัศน์", lastName: "ไม้ไผ่", type: "director" },
      { sequence: 2, title: "นาง", firstName: "วรรณา", lastName: "ไม้ไผ่", type: "director" },
    ],
  },
  {
    juristicId: "0105564089012",
    juristicType: "company_limited",
    juristicTypeName: "บริษัทจำกัด",
    juristicNameTh: "บริษัท เกษตรอินทรีย์ สยาม จำกัด",
    juristicNameEn: "ORGANIC AGRICULTURE SIAM CO., LTD.",
    registerDate: "2021-07-05",
    registerCapital: "1000000",
    paidRegisterCapital: "1000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "01190",
    businessObjective: "ประกอบกิจการเกษตรอินทรีย์ ปลูกพืชสมุนไพร ในพื้นที่ป่าชุมชน",
    address: {
      fullAddress: "44 ม.2 ต.ป่าแดด อ.เมืองเชียงราย จ.เชียงราย 57100",
      building: "",
      roomNo: "",
      floor: "",
      addressNo: "44",
      moo: "2",
      soi: "",
      road: "",
      tumbol: "ป่าแดด",
      ampur: "เมืองเชียงราย",
      province: "เชียงราย",
      postalCode: "57100",
      phone: "053-222-333",
      email: "organic@siam-agri.co.th",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "พิพัฒน์", lastName: "เกษตรดี", type: "director" },
    ],
  },
  {
    juristicId: "0105557011111",
    juristicType: "company_limited",
    juristicTypeName: "บริษัทจำกัด",
    juristicNameTh: "บริษัท ท่องเที่ยวเชิงนิเวศ จำกัด",
    juristicNameEn: "ECO TOURISM CO., LTD.",
    registerDate: "2014-12-01",
    registerCapital: "20000000",
    paidRegisterCapital: "20000000",
    juristicStatus: "ยังดำเนินกิจการอยู่",
    juristicStatusCode: "active",
    standardId: "79110",
    businessObjective: "ประกอบกิจการท่องเที่ยวเชิงนิเวศ ท่องเที่ยวป่า แคมป์ปิ้ง",
    address: {
      fullAddress: "22/1 ถ.นิมมานเหมินท์ ต.สุเทพ อ.เมืองเชียงใหม่ จ.เชียงใหม่ 50200",
      building: "",
      roomNo: "",
      floor: "",
      addressNo: "22/1",
      moo: "",
      soi: "9",
      road: "นิมมานเหมินท์",
      tumbol: "สุเทพ",
      ampur: "เมืองเชียงใหม่",
      province: "เชียงใหม่",
      postalCode: "50200",
      phone: "053-444-555",
      email: "info@ecotourism.co.th",
    },
    directors: [
      { sequence: 1, title: "นาย", firstName: "ณัฐพล", lastName: "ท่องป่า", type: "director" },
      { sequence: 2, title: "นางสาว", firstName: "กนกวรรณ", lastName: "ธรรมชาติ", type: "director" },
    ],
  },
];

// ─── DBD Type Mapping ───

function mapDbdJuristicType(dbdType: string): string {
  const map: Record<string, string> = {
    "2": "partnership",
    "3": "limited_partnership",
    "5": "company_limited",
    "7": "public_limited",
  };
  return map[dbdType] || "other";
}

function mapDbdJuristicTypeName(dbdType: string): string {
  const map: Record<string, string> = {
    "2": "ห้างหุ้นส่วนสามัญ",
    "3": "ห้างหุ้นส่วนจำกัด",
    "5": "บริษัทจำกัด",
    "7": "บริษัทมหาชนจำกัด",
  };
  return map[dbdType] || "อื่นๆ";
}

function parseBuddhistDate(dateStr: string): string {
  // Format: YYYYMMDD in Buddhist Era (e.g. "25620829")
  if (!dateStr || dateStr.length !== 8) return "";
  const beYear = parseInt(dateStr.substring(0, 4), 10);
  const month = dateStr.substring(4, 6);
  const day = dateStr.substring(6, 8);
  const ceYear = beYear - 543;
  return `${ceYear}-${month}-${day}`;
}

function mapDbdStatus(status: string): "active" | "dissolved" | "liquidated" | "bankrupt" | "dormant" {
  if (status.includes("ยังดำเนินกิจการ")) return "active";
  if (status.includes("เลิก") && status.includes("เสร็จ")) return "liquidated";
  if (status.includes("เลิก")) return "dissolved";
  if (status.includes("ล้มละลาย")) return "bankrupt";
  return "dormant";
}

// ─── Mock Search Functions ───

function mockSearchByName(name: string): DbdSearchResult[] {
  const query = name.toLowerCase().trim();
  return MOCK_COMPANIES
    .filter(c =>
      c.juristicNameTh.toLowerCase().includes(query) ||
      c.juristicNameEn.toLowerCase().includes(query)
    )
    .map(c => ({
      juristicId: c.juristicId,
      juristicType: c.juristicType,
      juristicTypeName: c.juristicTypeName,
      juristicName: c.juristicNameTh,
      juristicStatus: c.juristicStatus,
      registerDate: c.registerDate,
    }));
}

function mockGetByJuristicId(id: string): DbdJuristicResult | null {
  return MOCK_COMPANIES.find(c => c.juristicId === id) || null;
}

// ─── Real GDX API Functions (when credentials available) ───

async function gdxSearchByName(name: string, apiKey: string, baseUrl: string): Promise<DbdSearchResult[]> {
  const url = `${baseUrl}/ws/dbd/juristic/v4/profile/infobyname?Name=${encodeURIComponent(name)}`;
  const res = await fetch(url, {
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) throw new Error(`GDX API error: ${res.status}`);
  const data = await res.json();
  if (!data.ResultList) return [];
  return data.ResultList.map((item: any) => ({
    juristicId: item.JuristicID,
    juristicType: mapDbdJuristicType(item.JuristicType),
    juristicTypeName: item.JuristicTypeName || mapDbdJuristicTypeName(item.JuristicType),
    juristicName: item.JuristicName,
    juristicStatus: item.JuristicStatus,
    registerDate: parseBuddhistDate(item.RegisterDate),
  }));
}

async function gdxGetByJuristicId(id: string, apiKey: string, baseUrl: string): Promise<DbdJuristicResult | null> {
  const url = `${baseUrl}/ws/dbd/juristic/v4/profile/information?JuristicID=${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
  });
  if (!res.ok) throw new Error(`GDX API error: ${res.status}`);
  const data = await res.json();
  if (!data.ResultList || data.ResultList.length === 0) return null;
  const item = data.ResultList[0];
  const addr = item.AddressInformations?.[0] || {};
  return {
    juristicId: item.JuristicID,
    juristicType: mapDbdJuristicType(item.JuristicType),
    juristicTypeName: mapDbdJuristicTypeName(item.JuristicType),
    juristicNameTh: item.JuristicName_TH || "",
    juristicNameEn: item.JuristicName_EN || "",
    registerDate: parseBuddhistDate(item.RegisterDate),
    registerCapital: item.RegisterCapital || "",
    paidRegisterCapital: item.PaidRegisterCapital || "",
    juristicStatus: item.JuristicStatus || "",
    juristicStatusCode: mapDbdStatus(item.JuristicStatus || ""),
    standardId: item.StandardID || "",
    businessObjective: item.StandardObjectives?.[0]?.ObjectiveDescription || "",
    address: {
      fullAddress: addr.FullAddress || "",
      building: addr.Building || "",
      roomNo: addr.RoomNo || "",
      floor: addr.Floor || "",
      addressNo: addr.AddressNo || "",
      moo: addr.Moo || "",
      soi: addr.Soi || "",
      road: addr.Road || "",
      tumbol: addr.Tumbol || "",
      ampur: addr.Ampur || "",
      province: addr.Province || "",
      postalCode: "",
      phone: addr.Phone || "",
      email: addr.Email || "",
    },
    directors: (item.CommitteeInformations || []).map((c: any, i: number) => ({
      sequence: c.Sequence || i + 1,
      title: c.Title || "",
      firstName: c.FirstName || "",
      lastName: c.LastName || "",
      type: c.Type === "L" ? "managing_partner" : c.Type === "K" ? "director" : "partner",
    })),
  };
}

// ─── Public API ───

function isGdxConfigured(): boolean {
  return !!(process.env.GDX_API_KEY && process.env.GDX_API_BASE_URL);
}

export async function searchDbdByName(name: string): Promise<DbdSearchResult[]> {
  if (!name || name.trim().length < 2) return [];
  
  if (isGdxConfigured()) {
    try {
      return await gdxSearchByName(name, process.env.GDX_API_KEY!, process.env.GDX_API_BASE_URL!);
    } catch (err) {
      console.error("[DBD Lookup] GDX API error, falling back to mock:", err);
      return mockSearchByName(name);
    }
  }
  
  return mockSearchByName(name);
}

export async function getDbdByJuristicId(id: string): Promise<DbdJuristicResult | null> {
  if (!id || id.trim().length < 10) return null;
  
  if (isGdxConfigured()) {
    try {
      return await gdxGetByJuristicId(id, process.env.GDX_API_KEY!, process.env.GDX_API_BASE_URL!);
    } catch (err) {
      console.error("[DBD Lookup] GDX API error, falling back to mock:", err);
      return mockGetByJuristicId(id);
    }
  }
  
  return mockGetByJuristicId(id);
}

export function getDbdMode(): "gdx" | "mock" {
  return isGdxConfigured() ? "gdx" : "mock";
}

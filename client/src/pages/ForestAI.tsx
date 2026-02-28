import { useState, useRef, useCallback } from "react";
import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { AIChatBox, type Message } from "@/components/AIChatBox";
import { MapView } from "@/components/Map";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Bot, Map, TreePine, Info, Sparkles, ArrowLeft } from "lucide-react";
import { useLocation } from "wouter";

// Sample forest reserve areas in Thailand
const FOREST_RESERVES = [
  { name: "ป่าสงวนแห่งชาติป่าแม่แจ่ม", nameEn: "Mae Chaem National Forest Reserve", lat: 18.4972, lng: 98.3731, province: "เชียงใหม่", area: 625000 },
  { name: "ป่าสงวนแห่งชาติป่าแม่ยม", nameEn: "Mae Yom National Forest Reserve", lat: 18.1500, lng: 100.1500, province: "แพร่", area: 412000 },
  { name: "ป่าสงวนแห่งชาติป่าสาลวิน", nameEn: "Salween National Forest Reserve", lat: 17.9500, lng: 97.9500, province: "แม่ฮ่องสอน", area: 870000 },
  { name: "ป่าสงวนแห่งชาติป่าทุ่งแสลงหลวง", nameEn: "Thung Salaeng Luang National Forest Reserve", lat: 16.8333, lng: 100.8833, province: "พิษณุโลก", area: 789000 },
  { name: "ป่าสงวนแห่งชาติป่าภูเขียว", nameEn: "Phu Khiao National Forest Reserve", lat: 16.4000, lng: 101.7500, province: "ชัยภูมิ", area: 156000 },
  { name: "ป่าสงวนแห่งชาติป่าเขาหลวง", nameEn: "Khao Luang National Forest Reserve", lat: 8.4167, lng: 99.7833, province: "นครศรีธรรมราช", area: 356000 },
  { name: "ป่าสงวนแห่งชาติป่าทับเที่ยง", nameEn: "Thap Thiang National Forest Reserve", lat: 7.5667, lng: 99.6167, province: "ตรัง", area: 234000 },
  { name: "ป่าสงวนแห่งชาติป่าดงใหญ่", nameEn: "Dong Yai National Forest Reserve", lat: 14.5000, lng: 103.0000, province: "บุรีรัมย์", area: 313000 },
  { name: "ป่าสงวนแห่งชาติป่าห้วยทับทัน", nameEn: "Huai Thap Than National Forest Reserve", lat: 14.7000, lng: 104.1000, province: "ศรีสะเกษ", area: 178000 },
  { name: "ป่าสงวนแห่งชาติป่าแก่งกระจาน", nameEn: "Kaeng Krachan National Forest Reserve", lat: 12.8000, lng: 99.4500, province: "เพชรบุรี", area: 290000 },
];

export default function ForestAI() {
  const { t, language } = useI18n();
  const [, setLocation] = useLocation();
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeTab, setActiveTab] = useState("chat");
  const mapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);

  const chatMutation = trpc.ai.chat.useMutation({
    onSuccess: (response) => {
      setMessages(prev => [...prev, { role: "assistant", content: response.content }]);
    },
    onError: () => {
      setMessages(prev => [...prev, {
        role: "assistant",
        content: language === "th"
          ? "ขออภัย ระบบไม่สามารถตอบได้ในขณะนี้ กรุณาลองใหม่อีกครั้ง"
          : "Sorry, the system cannot respond at this time. Please try again."
      }]);
    },
  });

  const handleSendMessage = (content: string) => {
    const newMessages: Message[] = [...messages, { role: "user", content }];
    setMessages(newMessages);
    chatMutation.mutate({ messages: newMessages });
  };

  const handleMapReady = useCallback((map: google.maps.Map) => {
    mapRef.current = map;

    // Add forest reserve markers
    FOREST_RESERVES.forEach((reserve) => {
      const markerContent = document.createElement("div");
      markerContent.innerHTML = `
        <div style="
          background: linear-gradient(135deg, #16a34a, #059669);
          color: white;
          padding: 6px 10px;
          border-radius: 8px;
          font-size: 11px;
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(0,0,0,0.2);
          white-space: nowrap;
          font-family: 'IBM Plex Sans Thai', sans-serif;
        ">
          🌲 ${language === "th" ? reserve.name.replace("ป่าสงวนแห่งชาติ", "") : reserve.nameEn.replace("National Forest Reserve", "")}
        </div>
      `;

      const marker = new google.maps.marker.AdvancedMarkerElement({
        map,
        position: { lat: reserve.lat, lng: reserve.lng },
        title: language === "th" ? reserve.name : reserve.nameEn,
        content: markerContent,
      });

      marker.addListener("click", () => {
        const infoWindow = new google.maps.InfoWindow({
          content: `
            <div style="font-family: 'IBM Plex Sans Thai', sans-serif; padding: 8px; max-width: 280px;">
              <h3 style="margin: 0 0 8px; font-size: 14px; color: #16a34a; font-weight: 700;">
                🌲 ${language === "th" ? reserve.name : reserve.nameEn}
              </h3>
              <p style="margin: 4px 0; font-size: 12px; color: #666;">
                <strong>${language === "th" ? "จังหวัด" : "Province"}:</strong> ${reserve.province}
              </p>
              <p style="margin: 4px 0; font-size: 12px; color: #666;">
                <strong>${language === "th" ? "พื้นที่" : "Area"}:</strong> ${(reserve.area).toLocaleString()} ${language === "th" ? "ไร่" : "Rai"}
              </p>
            </div>
          `,
        });
        infoWindow.open(map, marker);
      });

      markersRef.current.push(marker);
    });
  }, [language]);

  const suggestedPromptsTh = [
    "ขั้นตอนการยื่นคำขอ ม.4(1) มีอะไรบ้าง?",
    "เอกสารที่ต้องใช้ในการขออนุญาต ม.16 คืออะไร?",
    "ค่าธรรมเนียมและค่าภาคหลวงคิดอย่างไร?",
    "ม.13/1 กับ ม.16 ต่างกันอย่างไร?",
  ];

  const suggestedPromptsEn = [
    "What are the steps to apply for Section 4(1)?",
    "What documents are required for Section 16?",
    "How are fees and royalties calculated?",
    "What's the difference between Sec.13/1 and Sec.16?",
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => window.history.length > 1 ? window.history.back() : setLocation("/")}
            className="inline-flex items-center justify-center rounded-lg border border-border bg-background hover:bg-accent p-2 transition-colors"
            title={language === "th" ? "กลับ" : "Back"}
          >
            <ArrowLeft className="h-5 w-5 text-muted-foreground" />
          </button>
          <div>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            {language === "th" ? "ป่าไม้ AI & แผนที่ป่าสงวน" : "Forest AI & Reserve Map"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {language === "th"
              ? "ถามคำถามเกี่ยวกับกฎหมายป่าไม้ ขั้นตอนการยื่นคำขอ หรือดูแผนที่ป่าสงวนแห่งชาติ"
              : "Ask questions about forest law, application procedures, or view national forest reserve map"}
          </p>
          </div>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 max-w-md">
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            {language === "th" ? "ป่าไม้ AI" : "Forest AI"}
          </TabsTrigger>
          <TabsTrigger value="map" className="flex items-center gap-2">
            <Map className="h-4 w-4" />
            {language === "th" ? "แผนที่ป่าสงวน" : "Forest Map"}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="chat" className="mt-4">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Chat Area */}
            <div className="lg:col-span-3">
              <AIChatBox
                messages={messages}
                onSendMessage={handleSendMessage}
                isLoading={chatMutation.isPending}
                placeholder={language === "th" ? "ถามเกี่ยวกับกฎหมายป่าไม้ หรือขั้นตอนการยื่นคำขอ..." : "Ask about forest law or application procedures..."}
                height="600px"
                emptyStateMessage={language === "th" ? "สวัสดีครับ ผม \"ป่าไม้ AI\" พร้อมช่วยตอบคำถามเกี่ยวกับกฎหมายป่าไม้ครับ" : "Hello! I'm \"Forest AI\", ready to help with forest law questions."}
                suggestedPrompts={language === "th" ? suggestedPromptsTh : suggestedPromptsEn}
              />
            </div>

            {/* Info Sidebar */}
            <div className="space-y-4">
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Info className="h-4 w-4 text-primary" />
                    {language === "th" ? "ความสามารถ AI" : "AI Capabilities"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-xs text-muted-foreground">
                  <div className="flex items-start gap-2">
                    <Badge variant="secondary" className="text-[10px] shrink-0">1</Badge>
                    <span>{language === "th" ? "ตอบคำถามกฎหมายป่าไม้ 7 มาตรา" : "Answer forest law questions (7 sections)"}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="secondary" className="text-[10px] shrink-0">2</Badge>
                    <span>{language === "th" ? "แนะนำขั้นตอนการยื่นคำขอ" : "Guide application procedures"}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="secondary" className="text-[10px] shrink-0">3</Badge>
                    <span>{language === "th" ? "อธิบายเอกสารที่ต้องใช้" : "Explain required documents"}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="secondary" className="text-[10px] shrink-0">4</Badge>
                    <span>{language === "th" ? "คำนวณค่าธรรมเนียม ค่าภาคหลวง" : "Calculate fees and royalties"}</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <Badge variant="secondary" className="text-[10px] shrink-0">5</Badge>
                    <span>{language === "th" ? "รองรับภาษาไทยและอังกฤษ" : "Support Thai and English"}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <TreePine className="h-4 w-4 text-primary" />
                    {language === "th" ? "บริการ 7 ประเภท" : "7 Service Types"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-1.5">
                  {[
                    { key: "4(1) BKK", th: "ม.4(1) กรุงเทพฯ" },
                    { key: "4(1) REG", th: "ม.4(1) ภูมิภาค" },
                    { key: "13/1", th: "ม.13/1" },
                    { key: "16", th: "ม.16" },
                    { key: "17", th: "ม.17" },
                    { key: "18", th: "ม.18" },
                    { key: "20", th: "ม.20" },
                  ].map((svc) => (
                    <div key={svc.key} className="flex items-center gap-2 text-xs">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />
                      <span className="text-muted-foreground">{language === "th" ? svc.th : `Sec.${svc.key}`}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="map" className="mt-4">
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <Map className="h-5 w-5 text-primary" />
                  {language === "th" ? "แผนที่ป่าสงวนแห่งชาติ" : "National Forest Reserve Map"}
                </CardTitle>
                <Badge variant="outline" className="text-xs">
                  {FOREST_RESERVES.length} {language === "th" ? "แห่ง" : "locations"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                {language === "th"
                  ? "คลิกที่เครื่องหมายบนแผนที่เพื่อดูรายละเอียดป่าสงวนแห่งชาติ"
                  : "Click markers on the map to view national forest reserve details"}
              </p>
            </CardHeader>
            <CardContent className="p-0">
              <MapView
                className="h-[600px] rounded-b-lg"
                initialCenter={{ lat: 13.7563, lng: 100.5018 }}
                initialZoom={6}
                onMapReady={handleMapReady}
              />
            </CardContent>
          </Card>

          {/* Forest Reserve List */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 mt-4">
            {FOREST_RESERVES.map((reserve, i) => (
              <Card
                key={i}
                className="cursor-pointer hover:shadow-md transition-all hover:border-primary/30"
                onClick={() => {
                  if (mapRef.current) {
                    mapRef.current.panTo({ lat: reserve.lat, lng: reserve.lng });
                    mapRef.current.setZoom(10);
                    setActiveTab("map");
                  }
                }}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      <TreePine className="h-4 w-4 text-primary" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-sm font-medium text-foreground truncate">
                        {language === "th" ? reserve.name.replace("ป่าสงวนแห่งชาติ", "") : reserve.nameEn.replace(" National Forest Reserve", "")}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {reserve.province} · {reserve.area.toLocaleString()} {language === "th" ? "ไร่" : "Rai"}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

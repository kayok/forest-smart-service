import { useI18n } from "@/lib/i18n";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Star, MessageSquare, Send, Loader2, CheckCircle2, ThumbsUp,
  BarChart3, TrendingUp, Users, Award, Clock, MessageCircle, MessageSquareWarning,
} from "lucide-react";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import { SubNavTabs } from "@/components/SubNavTabs";

const RATING_LABELS = {
  1: { th: "ไม่พอใจมาก", en: "Very Dissatisfied", emoji: "😞" },
  2: { th: "ไม่พอใจ", en: "Dissatisfied", emoji: "😕" },
  3: { th: "ปานกลาง", en: "Neutral", emoji: "😐" },
  4: { th: "พอใจ", en: "Satisfied", emoji: "😊" },
  5: { th: "พอใจมาก", en: "Very Satisfied", emoji: "😄" },
};

const CATEGORIES = [
  { key: "overall", th: "ภาพรวม", en: "Overall" },
  { key: "service_quality", th: "คุณภาพบริการ", en: "Service Quality" },
  { key: "speed", th: "ความรวดเร็ว", en: "Speed" },
  { key: "officer_attitude", th: "ทัศนคติเจ้าหน้าที่", en: "Officer Attitude" },
  { key: "system_usability", th: "ความง่ายในการใช้งาน", en: "System Usability" },
];

function StarRating({ value, onChange, size = "lg" }: { value: number; onChange: (v: number) => void; size?: "sm" | "lg" }) {
  const [hover, setHover] = useState(0);
  const starSize = size === "lg" ? "h-8 w-8" : "h-5 w-5";

  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110"
        >
          <Star
            className={`${starSize} transition-colors ${
              star <= (hover || value)
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function Feedback() {
  const { language } = useI18n();
  const { user } = useAuth();
  const isTh = language === "th";

  const { data: myApps } = trpc.application.myApplications.useQuery();
  const { data: myFeedback } = trpc.feedback.myFeedback.useQuery();
  const { data: stats } = trpc.feedback.stats.useQuery();
  const submitFeedback = trpc.feedback.submit.useMutation();
  const utils = trpc.useUtils();

  const [selectedAppId, setSelectedAppId] = useState<string>("");
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [category, setCategory] = useState<string>("overall");
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Filter apps that are approved/completed and haven't been rated yet
  const eligibleApps = useMemo(() => {
    if (!myApps || !myFeedback) return [];
    const ratedAppIds = new Set(myFeedback.map((f: any) => f.applicationId));
    return myApps.filter((a: any) =>
      ["approved", "completed", "permit_issued"].includes(a.status) && !ratedAppIds.has(a.id)
    );
  }, [myApps, myFeedback]);

  const handleSubmit = async () => {
    if (!selectedAppId || rating === 0) {
      toast.error(isTh ? "กรุณาเลือกคำขอและให้คะแนน" : "Please select an application and rate");
      return;
    }

    try {
      const app = myApps?.find((a: any) => a.id === Number(selectedAppId));
      await submitFeedback.mutateAsync({
        applicationId: Number(selectedAppId),
        rating,
        comment: comment.trim() || undefined,
        serviceType: app?.serviceType,
        category: category as any,
        isAnonymous,
      });
      toast.success(isTh ? "ขอบคุณสำหรับการประเมิน!" : "Thank you for your feedback!");
      setSubmitted(true);
      setRating(0);
      setComment("");
      setSelectedAppId("");
      setCategory("overall");
      utils.feedback.myFeedback.invalidate();
      utils.feedback.stats.invalidate();
      setTimeout(() => setSubmitted(false), 3000);
    } catch {
      toast.error(isTh ? "เกิดข้อผิดพลาด กรุณาลองใหม่" : "An error occurred. Please try again.");
    }
  };

  return (
    <div>
      <SubNavTabs tabs={[
        { labelKey: "nav.messages", path: "/chat", icon: MessageCircle },
        { labelKey: "nav.complaints", path: "/complaints", icon: MessageSquareWarning },
        { labelKey: "nav.feedback", path: "/feedback", icon: Star },
      ]} />
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-sm">
          <Star className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isTh ? "ประเมินความพึงพอใจ" : "Service Feedback"}
          </h1>
          <p className="text-sm text-gray-500">
            {isTh ? "ให้คะแนนและแสดงความคิดเห็นเพื่อพัฒนาบริการ" : "Rate and share your experience to help us improve"}
          </p>
        </div>
      </div>

      {/* Stats Summary */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="text-2xl font-bold text-gray-900">
                  {stats.avgRating ? Number(stats.avgRating).toFixed(1) : "—"}
                </span>
              </div>
              <p className="text-[11px] text-gray-500">{isTh ? "คะแนนเฉลี่ย" : "Avg Rating"}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Users className="h-4 w-4 text-blue-500" />
                <span className="text-2xl font-bold text-gray-900">{stats.total || 0}</span>
              </div>
              <p className="text-[11px] text-gray-500">{isTh ? "จำนวนรีวิว" : "Total Reviews"}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <ThumbsUp className="h-4 w-4 text-green-500" />
                <span className="text-2xl font-bold text-gray-900">
                  {(() => {
                    const t = stats.total || 0;
                    const good = (stats.distribution?.[4] || 0) + (stats.distribution?.[5] || 0);
                    return t > 0 ? `${Math.round((good / t) * 100)}%` : "—";
                  })()}
                </span>
              </div>
              <p className="text-[11px] text-gray-500">{isTh ? "ความพึงพอใจ" : "Satisfaction"}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="flex items-center justify-center gap-1 mb-1">
                <Award className="h-4 w-4 text-purple-500" />
                <span className="text-2xl font-bold text-gray-900">
                  {stats.distribution?.[5] || 0}
                </span>
              </div>
              <p className="text-[11px] text-gray-500">{isTh ? "5 ดาว" : "5 Stars"}</p>
            </CardContent>
          </Card>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Feedback Form */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-amber-600" />
                {isTh ? "ส่งการประเมิน" : "Submit Feedback"}
              </CardTitle>
              <CardDescription>
                {isTh
                  ? "เลือกคำขอที่ต้องการประเมิน แล้วให้คะแนนและความคิดเห็น"
                  : "Select an application to rate, then provide your rating and comments"}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {submitted ? (
                <div className="flex flex-col items-center justify-center py-10 text-center">
                  <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
                    <CheckCircle2 className="h-8 w-8 text-green-600" />
                  </div>
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">
                    {isTh ? "ขอบคุณสำหรับการประเมิน!" : "Thank you for your feedback!"}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {isTh ? "ความคิดเห็นของคุณช่วยพัฒนาบริการให้ดียิ่งขึ้น" : "Your feedback helps us improve our services"}
                  </p>
                </div>
              ) : (
                <>
                  {/* Select Application */}
                  <div className="space-y-2">
                    <Label>{isTh ? "เลือกคำขอที่ต้องการประเมิน" : "Select Application to Rate"}</Label>
                    {eligibleApps.length === 0 ? (
                      <div className="p-4 rounded-lg bg-gray-50 border border-dashed text-center">
                        <p className="text-sm text-gray-500">
                          {isTh
                            ? "ไม่มีคำขอที่สามารถประเมินได้ (ต้องเป็นคำขอที่อนุมัติแล้วและยังไม่ได้ประเมิน)"
                            : "No applications available for feedback (must be approved and not yet rated)"}
                        </p>
                      </div>
                    ) : (
                      <Select value={selectedAppId} onValueChange={setSelectedAppId}>
                        <SelectTrigger>
                          <SelectValue placeholder={isTh ? "เลือกคำขอ..." : "Select application..."} />
                        </SelectTrigger>
                        <SelectContent>
                          {eligibleApps.map((app: any) => (
                            <SelectItem key={app.id} value={String(app.id)}>
                              {app.applicationNumber} — {isTh ? app.serviceType : app.serviceType}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>

                  {/* Rating */}
                  <div className="space-y-3">
                    <Label>{isTh ? "ให้คะแนน" : "Your Rating"}</Label>
                    <div className="flex items-center gap-4">
                      <StarRating value={rating} onChange={setRating} />
                      {rating > 0 && (
                        <span className="text-sm font-medium text-gray-600">
                          {(RATING_LABELS as any)[rating]?.emoji}{" "}
                          {isTh ? (RATING_LABELS as any)[rating]?.th : (RATING_LABELS as any)[rating]?.en}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Category */}
                  <div className="space-y-2">
                    <Label>{isTh ? "หมวดหมู่" : "Category"}</Label>
                    <Select value={category} onValueChange={setCategory}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map(cat => (
                          <SelectItem key={cat.key} value={cat.key}>
                            {isTh ? cat.th : cat.en}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Comment */}
                  <div className="space-y-2">
                    <Label>{isTh ? "ความคิดเห็นเพิ่มเติม (ไม่บังคับ)" : "Additional Comments (Optional)"}</Label>
                    <Textarea
                      value={comment}
                      onChange={e => setComment(e.target.value)}
                      placeholder={isTh ? "แบ่งปันประสบการณ์ของคุณ..." : "Share your experience..."}
                      rows={4}
                      maxLength={1000}
                    />
                    <p className="text-[10px] text-gray-400 text-right">{comment.length}/1000</p>
                  </div>

                  {/* Anonymous */}
                  <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50">
                    <div>
                      <p className="text-sm font-medium">{isTh ? "ส่งแบบไม่ระบุตัวตน" : "Submit Anonymously"}</p>
                      <p className="text-[11px] text-gray-500">
                        {isTh ? "ชื่อของคุณจะไม่แสดงในรีวิว" : "Your name won't be shown in the review"}
                      </p>
                    </div>
                    <Switch checked={isAnonymous} onCheckedChange={setIsAnonymous} />
                  </div>

                  {/* Submit */}
                  <Button
                    onClick={handleSubmit}
                    disabled={!selectedAppId || rating === 0 || submitFeedback.isPending}
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-600 text-white"
                  >
                    {submitFeedback.isPending ? (
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    ) : (
                      <Send className="h-4 w-4 mr-2" />
                    )}
                    {isTh ? "ส่งการประเมิน" : "Submit Feedback"}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>

        {/* My Previous Feedback */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Clock className="h-4 w-4 text-gray-500" />
                {isTh ? "การประเมินก่อนหน้า" : "Previous Feedback"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!myFeedback || myFeedback.length === 0 ? (
                <div className="text-center py-8">
                  <Star className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                  <p className="text-sm text-gray-500">
                    {isTh ? "ยังไม่มีการประเมิน" : "No feedback yet"}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 max-h-[500px] overflow-y-auto">
                  {myFeedback.map((fb: any) => (
                    <div key={fb.id} className="p-3 rounded-lg border bg-gray-50/50">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map(s => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= fb.rating ? "fill-amber-400 text-amber-400" : "text-gray-300"
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[10px] text-gray-400">
                          {new Date(fb.createdAt).toLocaleDateString(isTh ? "th-TH" : "en-US")}
                        </span>
                      </div>
                      {fb.comment && (
                        <p className="text-xs text-gray-600 line-clamp-2">{fb.comment}</p>
                      )}
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-gray-100 text-gray-500">
                          {CATEGORIES.find(c => c.key === fb.category)?.[isTh ? "th" : "en"] || fb.category}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Rating Distribution */}
          {stats && stats.distribution && (
            <Card className="mt-4">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-gray-500" />
                  {isTh ? "การกระจายคะแนน" : "Rating Distribution"}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {[5, 4, 3, 2, 1].map(star => {
                  const count = (stats.distribution as any)?.[star] || 0;
                  const total = stats.total || 1;
                  const pct = Math.round((count / total) * 100);
                  return (
                    <div key={star} className="flex items-center gap-2">
                      <span className="text-xs text-gray-500 w-3">{star}</span>
                      <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-amber-400 rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-gray-400 w-8 text-right">{count}</span>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

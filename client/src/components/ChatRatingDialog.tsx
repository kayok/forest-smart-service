import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Star, MessageSquareHeart } from "lucide-react";
import { toast } from "sonner";

interface ChatRatingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  conversationId: number;
  onRated?: () => void;
}

export default function ChatRatingDialog({ open, onOpenChange, conversationId, onRated }: ChatRatingDialogProps) {
  const { t, language } = useI18n();
  const isTh = language === "th";
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [feedback, setFeedback] = useState("");

  const submitRating = trpc.chat.submitRating.useMutation({
    onSuccess: () => {
      toast.success(isTh ? "ขอบคุณสำหรับคะแนนความพึงพอใจ" : "Thank you for your feedback!");
      onOpenChange(false);
      onRated?.();
    },
    onError: (err) => {
      if (err.data?.code === "CONFLICT") {
        toast.info(isTh ? "คุณได้ให้คะแนนการสนทนานี้แล้ว" : "You have already rated this conversation");
        onOpenChange(false);
      } else {
        toast.error(isTh ? "เกิดข้อผิดพลาด" : "An error occurred");
      }
    },
  });

  const handleSubmit = () => {
    if (rating === 0) {
      toast.error(isTh ? "กรุณาเลือกคะแนน" : "Please select a rating");
      return;
    }
    submitRating.mutate({
      conversationId,
      rating,
      feedback: feedback.trim() || undefined,
    });
  };

  const ratingLabels = isTh
    ? ["", "ไม่พอใจมาก", "ไม่พอใจ", "ปานกลาง", "พอใจ", "พอใจมาก"]
    : ["", "Very Dissatisfied", "Dissatisfied", "Neutral", "Satisfied", "Very Satisfied"];

  const displayRating = hoveredRating || rating;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquareHeart className="h-5 w-5 text-green-600" />
            {isTh ? "ให้คะแนนความพึงพอใจ" : "Rate Your Experience"}
          </DialogTitle>
          <DialogDescription>
            {isTh
              ? "กรุณาให้คะแนนความพึงพอใจในการสนทนากับเจ้าหน้าที่"
              : "Please rate your satisfaction with this conversation"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Star rating */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  className="p-1 transition-transform hover:scale-110 focus:outline-none"
                  onMouseEnter={() => setHoveredRating(star)}
                  onMouseLeave={() => setHoveredRating(0)}
                  onClick={() => setRating(star)}
                >
                  <Star
                    className={`h-8 w-8 transition-colors ${
                      star <= displayRating
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-gray-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            {displayRating > 0 && (
              <p className="text-sm font-medium text-muted-foreground animate-in fade-in">
                {ratingLabels[displayRating]}
              </p>
            )}
          </div>

          {/* Feedback textarea */}
          <div>
            <Textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder={isTh ? "ข้อเสนอแนะเพิ่มเติม (ไม่บังคับ)" : "Additional feedback (optional)"}
              maxLength={500}
              rows={3}
              className="resize-none"
            />
            <p className="text-xs text-muted-foreground mt-1 text-right">
              {feedback.length}/500
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {isTh ? "ข้าม" : "Skip"}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={rating === 0 || submitRating.isPending}
            className="bg-green-600 hover:bg-green-700"
          >
            {submitRating.isPending
              ? (isTh ? "กำลังส่ง..." : "Submitting...")
              : (isTh ? "ส่งคะแนน" : "Submit Rating")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

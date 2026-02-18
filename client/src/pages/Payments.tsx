import { useI18n } from "@/lib/i18n";
import { trpc } from "@/lib/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, CreditCard, QrCode, Banknote, Receipt, CheckCircle2, Clock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useState } from "react";
import { toast } from "sonner";

export default function Payments() {
  const { t, language } = useI18n();
  const { data: payments, isLoading } = trpc.payment.myPayments.useQuery();
  const [qrDialog, setQrDialog] = useState(false);

  const statusColor = (s: string) => {
    if (s === "completed") return "bg-green-100 text-green-700";
    if (s === "pending") return "bg-amber-100 text-amber-700";
    return "bg-gray-100 text-gray-600";
  };

  if (isLoading) {
    return <div className="flex items-center justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-green-600" /></div>;
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t("payment.title")}</h1>
        <p className="text-sm text-gray-500 mt-1">
          {language === "th" ? "ประวัติการชำระเงินและใบเสร็จ" : "Payment history and receipts"}
        </p>
      </div>

      {!payments?.length ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <CreditCard className="h-12 w-12 text-gray-300 mb-4" />
            <h3 className="font-semibold text-gray-700">{t("common.noData")}</h3>
            <p className="text-sm text-gray-400">{language === "th" ? "ยังไม่มีรายการชำระเงิน" : "No payment records yet"}</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {payments.map((pay: any) => (
            <Card key={pay.id} className="hover:shadow-md transition-all">
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center shrink-0">
                      <Banknote className="h-6 w-6 text-green-700" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">{pay.paymentNumber}</span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColor(pay.status)}`}>
                          {pay.status === "completed" ? (language === "th" ? "ชำระแล้ว" : "Paid") : (language === "th" ? "รอชำระ" : "Pending")}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 mt-3 text-sm">
                        <div>
                          <p className="text-gray-400 text-xs">{t("payment.fee")}</p>
                          <p className="font-medium">฿{Number(pay.feeAmount).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-xs">{t("payment.royalty")}</p>
                          <p className="font-medium">฿{Number(pay.royaltyAmount).toLocaleString()}</p>
                        </div>
                        <div>
                          <p className="text-gray-400 text-xs">{t("payment.compensation")}</p>
                          <p className="font-medium">฿{Number(pay.compensationAmount).toLocaleString()}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-gray-400 mb-1">{t("payment.total")}</p>
                    <p className="text-xl font-bold text-green-700">฿{Number(pay.totalAmount).toLocaleString()}</p>
                    <div className="flex gap-2 mt-3">
                      {pay.status === "pending" && (
                        <Button size="sm" className="bg-gradient-to-r from-green-600 to-emerald-700 text-white" onClick={() => setQrDialog(true)}>
                          <QrCode className="h-3.5 w-3.5 mr-1" /> {t("payment.payNow")}
                        </Button>
                      )}
                      {pay.status === "completed" && (
                        <Button size="sm" variant="outline" className="border-green-300 text-green-700" onClick={() => toast.info(language === "th" ? "ฟีเจอร์กำลังพัฒนา" : "Feature coming soon")}>
                          <Receipt className="h-3.5 w-3.5 mr-1" /> {t("payment.receipt")}
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* QR Code Dialog */}
      <Dialog open={qrDialog} onOpenChange={setQrDialog}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-center">{t("payment.qrPromptPay")}</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center py-6">
            <div className="w-48 h-48 bg-gray-100 rounded-xl flex items-center justify-center mb-4 border-2 border-dashed border-green-200">
              <QrCode className="h-24 w-24 text-green-600" />
            </div>
            <p className="text-sm text-gray-500 text-center">
              {language === "th" ? "สแกน QR Code เพื่อชำระเงินผ่าน PromptPay" : "Scan QR Code to pay via PromptPay"}
            </p>
            <p className="text-xs text-gray-400 mt-2">
              {language === "th" ? "กรมป่าไม้ กระทรวงทรัพยากรธรรมชาติและสิ่งแวดล้อม" : "Royal Forest Department, Ministry of Natural Resources and Environment"}
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setQrDialog(false)} className="w-full">{t("common.close")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

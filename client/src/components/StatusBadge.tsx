import { useI18n } from "@/lib/i18n";
import type { ApplicationStatus } from "../../../shared/services";

const statusStyles: Record<string, string> = {
  draft: "bg-gray-100 text-gray-700 border-gray-200",
  pending_documents: "bg-orange-50 text-orange-700 border-orange-200",
  submitted: "bg-blue-50 text-blue-700 border-blue-200",
  under_review: "bg-amber-50 text-amber-700 border-amber-200",
  pending_verification: "bg-teal-50 text-teal-700 border-teal-200",
  pending_inspection: "bg-emerald-50 text-emerald-700 border-emerald-200",
  additional_docs_required: "bg-orange-50 text-orange-700 border-orange-200",
  officer_approved: "bg-emerald-50 text-emerald-700 border-emerald-200",
  governor_review: "bg-purple-50 text-purple-700 border-purple-200",
  governor_approved: "bg-purple-50 text-purple-700 border-purple-200",
  committee_review: "bg-indigo-50 text-indigo-700 border-indigo-200",
  committee_approved: "bg-indigo-50 text-indigo-700 border-indigo-200",
  payment_pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  payment_completed: "bg-teal-50 text-teal-700 border-teal-200",
  permit_issued: "bg-green-50 text-green-800 border-green-300",
  rejected: "bg-red-50 text-red-700 border-red-200",
  cancelled: "bg-gray-100 text-gray-500 border-gray-200",
  expired: "bg-gray-100 text-gray-500 border-gray-200",
};

export function StatusBadge({ status }: { status: ApplicationStatus | string }) {
  const { t } = useI18n();
  const style = statusStyles[status] || "bg-gray-100 text-gray-700 border-gray-200";

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${style}`}>
      {t(`status.${status}`)}
    </span>
  );
}

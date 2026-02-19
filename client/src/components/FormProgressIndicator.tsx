import { CheckCircle2, User, MapPin, Upload, Send } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FormStep {
  id: number;
  labelTh: string;
  labelEn: string;
  icon: React.ElementType;
}

const DEFAULT_STEPS: FormStep[] = [
  { id: 1, labelTh: "ข้อมูลผู้ขอ", labelEn: "Applicant", icon: User },
  { id: 2, labelTh: "พื้นที่", labelEn: "Location", icon: MapPin },
  { id: 3, labelTh: "เอกสาร", labelEn: "Documents", icon: Upload },
  { id: 4, labelTh: "ยืนยัน", labelEn: "Confirm", icon: Send },
];

interface FormProgressIndicatorProps {
  /** Current active step (1-based) */
  currentStep: number;
  /** Steps config, defaults to the 4-step application flow */
  steps?: FormStep[];
  /** Language: "th" or "en" */
  language?: string;
  /** Callback when user clicks a step (optional, for navigation) */
  onStepClick?: (stepId: number) => void;
  /** Completed steps set */
  completedSteps?: Set<number>;
}

export function FormProgressIndicator({
  currentStep,
  steps = DEFAULT_STEPS,
  language = "th",
  onStepClick,
  completedSteps = new Set(),
}: FormProgressIndicatorProps) {
  const isTh = language === "th";

  return (
    <div className="w-full mb-6">
      {/* Desktop: horizontal stepper */}
      <div className="hidden sm:flex items-center justify-between relative">
        {/* Background line */}
        <div className="absolute top-5 left-0 right-0 h-0.5 bg-gray-200" />
        {/* Progress line */}
        <div
          className="absolute top-5 left-0 h-0.5 bg-gradient-to-r from-green-500 to-emerald-600 transition-all duration-500 ease-in-out"
          style={{
            width: `${((Math.max(currentStep, 1) - 1) / (steps.length - 1)) * 100}%`,
          }}
        />

        {steps.map((step) => {
          const isActive = step.id === currentStep;
          const isCompleted = completedSteps.has(step.id) || step.id < currentStep;
          const isPast = step.id < currentStep;
          const Icon = step.icon;

          return (
            <div
              key={step.id}
              className={cn(
                "flex flex-col items-center relative z-10 cursor-default",
                onStepClick && "cursor-pointer"
              )}
              onClick={() => onStepClick?.(step.id)}
            >
              <div
                className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                  isActive
                    ? "bg-gradient-to-br from-green-500 to-emerald-600 border-green-500 text-white shadow-lg shadow-green-200 scale-110"
                    : isCompleted
                    ? "bg-green-500 border-green-500 text-white"
                    : "bg-white border-gray-300 text-gray-400"
                )}
              >
                {isCompleted && !isActive ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : (
                  <Icon className="h-4 w-4" />
                )}
              </div>
              <span
                className={cn(
                  "text-xs mt-2 font-medium transition-colors duration-300 whitespace-nowrap",
                  isActive
                    ? "text-green-700"
                    : isCompleted
                    ? "text-green-600"
                    : "text-gray-400"
                )}
              >
                {isTh ? step.labelTh : step.labelEn}
              </span>
            </div>
          );
        })}
      </div>

      {/* Mobile: compact stepper */}
      <div className="sm:hidden">
        <div className="flex items-center gap-1.5 mb-2">
          {steps.map((step) => {
            const isActive = step.id === currentStep;
            const isCompleted = completedSteps.has(step.id) || step.id < currentStep;
            return (
              <div
                key={step.id}
                className={cn(
                  "flex-1 h-1.5 rounded-full transition-all duration-300",
                  isActive
                    ? "bg-gradient-to-r from-green-500 to-emerald-600"
                    : isCompleted
                    ? "bg-green-400"
                    : "bg-gray-200"
                )}
              />
            );
          })}
        </div>
        <div className="flex items-center justify-between">
          <p className="text-sm font-medium text-green-700">
            {isTh
              ? `ขั้นตอน ${currentStep}/${steps.length}: ${steps[currentStep - 1]?.labelTh || ""}`
              : `Step ${currentStep}/${steps.length}: ${steps[currentStep - 1]?.labelEn || ""}`}
          </p>
          <span className="text-xs text-gray-400">
            {Math.round(((currentStep - 1) / (steps.length - 1)) * 100)}%
          </span>
        </div>
      </div>

      {/* Progress percentage bar (both mobile and desktop) */}
      <div className="mt-3 hidden sm:block">
        <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
          <span>
            {isTh
              ? `ขั้นตอนที่ ${currentStep} จาก ${steps.length}`
              : `Step ${currentStep} of ${steps.length}`}
          </span>
          <span className="font-medium text-green-600">
            {Math.round(((currentStep - 1) / (steps.length - 1)) * 100)}%
          </span>
        </div>
        <div className="w-full h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all duration-500 ease-in-out"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>
      </div>
    </div>
  );
}

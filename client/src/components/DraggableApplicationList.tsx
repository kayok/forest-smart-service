import { useState, useMemo, useCallback } from "react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ArrowUpDown, X, Save, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface DraggableApplicationListProps {
  children: React.ReactNode;
  items: any[];
  onReorder: (reorderedItems: any[]) => void;
  language: string;
}

function SortableItem({ id, children }: { id: string | number; children: React.ReactNode }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    position: "relative" as const,
  };

  return (
    <div ref={setNodeRef} style={style} className="group">
      <div className="flex items-stretch">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="flex items-center justify-center w-8 shrink-0 cursor-grab active:cursor-grabbing hover:bg-accent/50 rounded-l-lg transition-colors touch-none"
          title="ลากเพื่อจัดลำดับ"
        >
          <GripVertical className="h-4 w-4 text-muted-foreground group-hover:text-primary transition-colors" />
        </div>
        {/* Content */}
        <div className="flex-1 min-w-0">
          {children}
        </div>
      </div>
    </div>
  );
}

function DragOverlayContent({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-background border-2 border-primary rounded-lg shadow-xl p-2 opacity-90">
      <div className="flex items-center gap-2">
        <GripVertical className="h-4 w-4 text-primary" />
        <span className="text-sm font-medium text-primary">กำลังย้าย...</span>
      </div>
    </div>
  );
}

export function DraggableApplicationList({
  children,
  items,
  onReorder,
  language,
}: DraggableApplicationListProps) {
  const isTh = language === "th";
  const [isReorderMode, setIsReorderMode] = useState(false);
  const [localOrder, setLocalOrder] = useState<any[]>([]);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeId, setActiveId] = useState<string | number | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const enterReorderMode = useCallback(() => {
    setLocalOrder([...items]);
    setIsReorderMode(true);
    setHasChanges(false);
    toast.info(isTh ? "โหมดจัดลำดับ: ลากรายการเพื่อจัดลำดับความสำคัญ" : "Reorder mode: Drag items to set priority");
  }, [items, isTh]);

  const exitReorderMode = useCallback(() => {
    setIsReorderMode(false);
    setHasChanges(false);
    setLocalOrder([]);
  }, []);

  const saveOrder = useCallback(() => {
    onReorder(localOrder);
    // Save to localStorage for persistence
    const orderMap = localOrder.map((item, index) => ({ id: item.id, priority: index }));
    localStorage.setItem("officer-priority-order", JSON.stringify(orderMap));
    toast.success(isTh ? "บันทึกลำดับความสำคัญสำเร็จ" : "Priority order saved");
    setIsReorderMode(false);
    setHasChanges(false);
  }, [localOrder, onReorder, isTh]);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    setActiveId(event.active.id);
  }, []);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);

    if (over && active.id !== over.id) {
      setLocalOrder((items) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
      setHasChanges(true);
    }
  }, []);

  const itemIds = useMemo(() => localOrder.map((item) => item.id), [localOrder]);

  if (!isReorderMode) {
    return (
      <div>
        <div className="flex items-center justify-end mb-2">
          <Button
            variant="outline"
            size="sm"
            className="text-xs gap-1.5 h-8"
            onClick={enterReorderMode}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {isTh ? "จัดลำดับความสำคัญ" : "Set Priority"}
          </Button>
        </div>
        {children}
      </div>
    );
  }

  return (
    <div>
      {/* Reorder Mode Header */}
      <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 mb-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ArrowUpDown className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-primary">
            {isTh ? "โหมดจัดลำดับความสำคัญ" : "Priority Reorder Mode"}
          </span>
          <span className="text-xs text-muted-foreground">
            {isTh ? "ลากรายการเพื่อจัดลำดับ" : "Drag items to reorder"}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && (
            <Button
              size="sm"
              className="h-7 text-xs bg-green-600 hover:bg-green-700 text-white gap-1"
              onClick={saveOrder}
            >
              <Save className="h-3 w-3" />
              {isTh ? "บันทึก" : "Save"}
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs gap-1"
            onClick={() => {
              setLocalOrder([...items]);
              setHasChanges(false);
            }}
          >
            <RotateCcw className="h-3 w-3" />
            {isTh ? "รีเซ็ต" : "Reset"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-7 text-xs gap-1"
            onClick={exitReorderMode}
          >
            <X className="h-3 w-3" />
            {isTh ? "ยกเลิก" : "Cancel"}
          </Button>
        </div>
      </div>

      {/* Draggable List */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
      >
        <SortableContext items={itemIds} strategy={verticalListSortingStrategy}>
          <div className="space-y-1 border rounded-xl overflow-hidden bg-white">
            {localOrder.map((item, index) => (
              <SortableItem key={item.id} id={item.id}>
                <div className="px-3 py-2.5 border-b last:border-b-0 hover:bg-accent/30 transition-colors">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-primary bg-primary/10 rounded-full w-6 h-6 flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm">{item.applicationNumber}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                          item.status === "submitted" ? "bg-blue-100 text-blue-700" :
                          item.status === "under_review" ? "bg-amber-100 text-amber-700" :
                          "bg-gray-100 text-gray-700"
                        }`}>
                          {item.status}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {item.applicantName || "-"}
                        {item.locationProvince && <> • {item.locationProvince}</>}
                        {item.submittedAt && (
                          <> • {new Date(item.submittedAt).toLocaleDateString(isTh ? "th-TH" : "en-US")}</>
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              </SortableItem>
            ))}
          </div>
        </SortableContext>

        <DragOverlay>
          {activeId ? <DragOverlayContent><span /></DragOverlayContent> : null}
        </DragOverlay>
      </DndContext>

      {/* Priority Legend */}
      <div className="mt-3 text-xs text-muted-foreground text-center">
        {isTh
          ? "ลำดับ 1 = สำคัญที่สุด • ลำดับจะถูกบันทึกเมื่อกดปุ่ม \"บันทึก\""
          : "Position 1 = Highest priority • Order is saved when you click \"Save\""}
      </div>
    </div>
  );
}

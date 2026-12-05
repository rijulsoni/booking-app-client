import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PagerProps {
  page: number;
  totalPages: number;
  totalCount: number;
  onChange: (page: number) => void;
}

export const Pager = ({ page, totalPages, totalCount, onChange }: PagerProps) => (
  <div className="flex items-center justify-between pt-4 text-sm text-muted-foreground">
    <span>{totalCount} total</span>
    <div className="flex items-center gap-2">
      <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ChevronLeft className="h-4 w-4" /> Prev
      </Button>
      <span className="tabular-nums">
        Page {page} of {Math.max(totalPages, 1)}
      </span>
      <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => onChange(page + 1)}>
        Next <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  </div>
);

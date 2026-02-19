import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Download, FileSpreadsheet, FileText, Loader2 } from "lucide-react";
import { toast } from "sonner";

function downloadFile(content: string, filename: string, mimeType: string) {
  const bom = "\uFEFF";
  const blob = new Blob([bom + content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export interface ExportColumn {
  key: string;
  label: string;
}

interface ExportFilteredDataProps {
  /** Data array to export */
  data: any[];
  /** Column definitions */
  columns: ExportColumn[];
  /** Base filename (without extension) */
  filename: string;
  /** Language */
  language?: string;
  /** Optional: date range info for filename suffix */
  dateRange?: { from?: Date; to?: Date };
  /** Custom row mapper - return array of string values matching columns order */
  rowMapper?: (item: any) => string[];
}

export function ExportFilteredData({
  data,
  columns,
  filename,
  language = "th",
  dateRange,
  rowMapper,
}: ExportFilteredDataProps) {
  const isTh = language === "th";
  const [exporting, setExporting] = useState(false);

  const getRows = (): string[][] => {
    if (rowMapper) {
      return data.map(rowMapper);
    }
    return data.map((item) =>
      columns.map((col) => {
        const val = item[col.key];
        if (val === null || val === undefined) return "";
        if (val instanceof Date) return val.toLocaleDateString();
        return String(val);
      })
    );
  };

  const getFilenameWithDate = (ext: string) => {
    let suffix = new Date().toISOString().slice(0, 10);
    if (dateRange?.from) {
      const from = dateRange.from.toISOString().slice(0, 10);
      const to = dateRange.to ? dateRange.to.toISOString().slice(0, 10) : "now";
      suffix = `${from}_to_${to}`;
    }
    return `${filename}_${suffix}.${ext}`;
  };

  const handleExportCSV = () => {
    setExporting(true);
    try {
      const headers = columns.map((c) => c.label);
      const rows = getRows();
      const csv = [headers, ...rows]
        .map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(","))
        .join("\n");
      downloadFile(csv, getFilenameWithDate("csv"), "text/csv");
      toast.success(isTh ? `ส่งออก CSV สำเร็จ (${data.length} รายการ)` : `CSV exported (${data.length} items)`);
    } catch (err) {
      toast.error(isTh ? "ส่งออกไม่สำเร็จ" : "Export failed");
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = () => {
    setExporting(true);
    try {
      const headers = columns.map((c) => c.label);
      const rows = getRows();

      const headerRow = `<Row>${headers
        .map((h) => `<Cell ss:StyleID="header"><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`)
        .join("")}</Row>`;

      const xmlRows = rows
        .map(
          (row) =>
            `<Row>${row
              .map(
                (cell) =>
                  `<Cell><Data ss:Type="${isNaN(Number(cell)) || cell === "" ? "String" : "Number"}">${escapeXml(cell)}</Data></Cell>`
              )
              .join("")}</Row>`
        )
        .join("\n");

      const xml = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles>
  <Style ss:ID="header">
    <Font ss:Bold="1" ss:Color="#FFFFFF"/>
    <Interior ss:Color="#059669" ss:Pattern="Solid"/>
  </Style>
</Styles>
<Worksheet ss:Name="Export">
  <Table>
    ${headerRow}
    ${xmlRows}
  </Table>
</Worksheet>
</Workbook>`;

      downloadFile(xml, getFilenameWithDate("xls"), "application/vnd.ms-excel");
      toast.success(isTh ? `ส่งออก Excel สำเร็จ (${data.length} รายการ)` : `Excel exported (${data.length} items)`);
    } catch (err) {
      toast.error(isTh ? "ส่งออกไม่สำเร็จ" : "Export failed");
    } finally {
      setExporting(false);
    }
  };

  if (!data.length) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="h-9 gap-1.5 text-sm" disabled={exporting}>
          {exporting ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          {isTh ? `ส่งออก (${data.length})` : `Export (${data.length})`}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleExportCSV} className="gap-2">
          <FileText className="h-4 w-4 text-green-600" />
          {isTh ? "ส่งออก CSV" : "Export CSV"}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleExportExcel} className="gap-2">
          <FileSpreadsheet className="h-4 w-4 text-green-600" />
          {isTh ? "ส่งออก Excel" : "Export Excel"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

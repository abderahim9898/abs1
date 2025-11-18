import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { useSheetData, SheetData } from "@/hooks/useSheetData";
import { cn } from "@/lib/utils";
import { AlertCircle, Loader, RefreshCw, ChevronLeft } from "lucide-react";

interface DataTableProps {
  scriptUrl: string;
  sheetName: string;
  onBack: () => void;
  isRTL?: boolean;
}

export function DataTable({
  scriptUrl,
  sheetName,
  onBack,
  isRTL = false,
}: DataTableProps) {
  const { data, loading, error, updating, updateCell, refetch } = useSheetData({
    scriptUrl,
  });

  const [editingCell, setEditingCell] = useState<{
    row: number;
    col: number;
  } | null>(null);
  const [editValue, setEditValue] = useState("");
  const [cellErrors, setCellErrors] = useState<Record<string, string>>({});
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingCell && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingCell]);

  const handleCellClick = (rowIdx: number, colIdx: number) => {
    if (!data?.rows[rowIdx]) return;

    const cellValue = data.rows[rowIdx][colIdx];
    setEditingCell({ row: rowIdx, col: colIdx });
    setEditValue(String(cellValue ?? ""));
    setCellErrors({});
  };

  const handleCellChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEditValue(e.target.value);
  };

  const handleCellKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      saveCellEdit();
    } else if (e.key === "Escape") {
      setEditingCell(null);
      setCellErrors({});
    }
  };

  const saveCellEdit = async () => {
    if (!editingCell) return;

    const cellKey = `${editingCell.row}-${editingCell.col}`;

    try {
      const success = await updateCell(
        editingCell.row,
        editingCell.col,
        editValue
      );

      if (success) {
        setEditingCell(null);
        setCellErrors({});
      } else {
        setCellErrors((prev) => ({
          ...prev,
          [cellKey]: "Failed to update cell",
        }));
      }
    } catch (err) {
      setCellErrors((prev) => ({
        ...prev,
        [cellKey]: err instanceof Error ? err.message : "Unknown error",
      }));
    }
  };

  const handleCellBlur = () => {
    saveCellEdit();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <Loader className="animate-spin text-blue-600" size={40} />
          <p className="text-gray-600">Loading sheet data...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4"
      dir={isRTL ? "rtl" : "ltr"}
    >
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-4 mb-2">
              <Button
                onClick={onBack}
                variant="outline"
                className="gap-2"
                size="sm"
              >
                <ChevronLeft size={16} />
                Back
              </Button>
              <h1 className="text-3xl font-bold text-gray-900">{sheetName}</h1>
            </div>
            <p className="text-gray-600">Edit cells inline to update your data</p>
          </div>

          <Button
            onClick={refetch}
            variant="outline"
            className="gap-2"
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </Button>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
            <div>
              <h3 className="font-medium text-red-900">Error Loading Data</h3>
              <p className="text-sm text-red-700">{error}</p>
              <p className="text-xs text-red-600 mt-2">Check the browser console (F12) for more details.</p>
            </div>
          </div>
        )}

        {data && Array.isArray(data.rows) && data.rows.length > 0 ? (
          <div className="bg-white rounded-lg shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-50 border-b border-gray-200">
                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-700 bg-gray-100 w-12 text-center sticky left-0 z-10">
                      #
                    </th>
                    {data.headers && Array.isArray(data.headers) && data.headers.length > 0
                      ? data.headers.map((header, colIdx) => (
                          <th
                            key={colIdx}
                            className="px-4 py-3 text-left text-sm font-semibold text-gray-700 bg-gray-100 whitespace-nowrap"
                          >
                            {String(header ?? `Col ${colIdx + 1}`)}
                          </th>
                        ))
                      : data.rows[0]
                      ? data.rows[0].map((_, colIdx) => (
                          <th
                            key={colIdx}
                            className="px-4 py-3 text-left text-sm font-semibold text-gray-700 bg-gray-100 whitespace-nowrap"
                          >
                            Column {colIdx + 1}
                          </th>
                        ))
                      : null}
                  </tr>
                </thead>
                <tbody>
                  {data.rows.map((row, rowIdx) => (
                    <tr
                      key={rowIdx}
                      className="border-b border-gray-200 hover:bg-blue-50 transition-colors"
                    >
                      <td className="px-4 py-3 text-sm text-gray-500 bg-gray-50 font-medium text-center sticky left-0 z-10">
                        {rowIdx + 1}
                      </td>
                      {row.map((cell, colIdx) => {
                        const isEditing =
                          editingCell?.row === rowIdx &&
                          editingCell?.col === colIdx;
                        const cellKey = `${rowIdx}-${colIdx}`;
                        const hasCellError = cellKey in cellErrors;

                        return (
                          <td
                            key={colIdx}
                            className={cn(
                              "px-4 py-3 text-sm border-r border-gray-100 cursor-text transition-all",
                              isEditing && "bg-blue-100 outline outline-2 outline-blue-500",
                              hasCellError && "bg-red-50",
                              !isEditing && "bg-white hover:bg-blue-50"
                            )}
                            onClick={() => handleCellClick(rowIdx, colIdx)}
                          >
                            {isEditing ? (
                              <input
                                ref={inputRef}
                                type="text"
                                value={editValue}
                                onChange={handleCellChange}
                                onKeyDown={handleCellKeyDown}
                                onBlur={handleCellBlur}
                                disabled={updating}
                                className={cn(
                                  "w-full bg-white text-gray-900 border border-blue-400 rounded px-2 py-1 focus:outline-none",
                                  updating && "opacity-60"
                                )}
                              />
                            ) : (
                              <span
                                className={cn(
                                  "block",
                                  !cell && "text-gray-400"
                                )}
                              >
                                {cell !== null && cell !== undefined && cell !== ""
                                  ? String(cell)
                                  : "—"}
                              </span>
                            )}
                            {hasCellError && (
                              <p className="text-xs text-red-600 mt-1">
                                {cellErrors[cellKey]}
                              </p>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-gray-600">
              <div>
                Showing <strong>{data.rows?.length || 0}</strong> rows ×{" "}
                <strong>{Array.isArray(data.rows) && data.rows.length > 0 ? data.rows[0]?.length || 0 : 0}</strong> columns
              </div>
              {updating && (
                <div className="flex items-center gap-2 text-blue-600">
                  <Loader size={14} className="animate-spin" />
                  Saving changes...
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-lg p-12 text-center">
            <p className="text-gray-500">No data found in the sheet</p>
          </div>
        )}
      </div>
    </div>
  );
}

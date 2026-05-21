import { trpc } from "@/providers/trpc";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertCircle, FileText } from "lucide-react";

interface FileViewerProps {
  fileId: number | null;
  open: boolean;
  onClose: () => void;
}

function formatSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function FileViewer({ fileId, open, onClose }: FileViewerProps) {
  const { data, isLoading } = trpc.search.fileContent.useQuery(
    { fileId: fileId! },
    { enabled: !!fileId && open }
  );

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="rounded-xl border-[#E0E6E0] max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          {isLoading ? (
            <Skeleton className="h-6 w-48 rounded" />
          ) : (
            <DialogTitle className="text-[15px] font-semibold text-[#2A302A] flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-[#E8F0E8] flex items-center justify-center">
                <FileText className="w-4 h-4 text-[#5A7D5A]" strokeWidth={1.6} />
              </div>
              <span className="truncate">{data?.file?.fileName}</span>
            </DialogTitle>
          )}
          {data?.file && (
            <div className="flex items-center gap-3 mt-1">
              <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-[#D8E0D8] text-[#5A6D5A] font-normal rounded-md">
                {data.file.fileType.toUpperCase()}
              </Badge>
              <span className="text-[11px] text-[#8A9E8A]">{formatSize(data.file.fileSize)}</span>
              <Badge className={`text-[10px] px-2 py-0.5 border-0 font-normal rounded-md ${
                data.file.parseStatus === "completed" ? "bg-[#E8F0E8] text-[#5A7D5A]" :
                data.file.parseStatus === "parsing" ? "bg-[#FDF5E8] text-[#C4A07D]" :
                data.file.parseStatus === "failed" ? "bg-[#FCF5F5] text-[#C47D7D]" :
                "bg-[#F0F2F0] text-[#8A9E8A]"
              }`}>
                {data.file.parseStatus === "completed" ? "已解析" :
                 data.file.parseStatus === "parsing" ? "解析中" :
                 data.file.parseStatus === "failed" ? "解析失败" : "待解析"}
              </Badge>
            </div>
          )}
        </DialogHeader>

        <div className="flex-1 overflow-y-auto min-h-0 mt-2 -mx-6 px-6">
          {isLoading ? (
            <div className="space-y-3">
              <Skeleton className="h-4 w-full rounded" />
              <Skeleton className="h-4 w-[90%] rounded" />
              <Skeleton className="h-4 w-[80%] rounded" />
              <Skeleton className="h-32 w-full rounded mt-6" />
            </div>
          ) : data?.error ? (
            <div className="flex items-center gap-2 text-[12px] text-[#C47D7D] py-8">
              <AlertCircle className="w-4 h-4" strokeWidth={1.6} />
              {data.error}
            </div>
          ) : !data?.content?.text ? (
            <div className="text-center py-12">
              <FileText className="w-10 h-10 text-[#D0DDD0] mx-auto mb-3" strokeWidth={1.5} />
              <p className="text-[13px] text-[#8A9E8A]">暂无解析内容</p>
              {data?.content?.parseError && (
                <p className="text-[11px] text-[#C47D7D] mt-2">{data.content.parseError}</p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* 文本内容 */}
              <div className="bg-[#FAFBFA] rounded-xl p-4 border border-[#F0F2F0]">
                <h4 className="text-[11px] font-semibold text-[#8A9E8A] mb-2 tracking-wider uppercase">文本内容</h4>
                <pre className="text-[13px] text-[#3A403A] leading-relaxed whitespace-pre-wrap font-sans">
                  {data.content.text}
                </pre>
              </div>

              {/* 表格数据 */}
              {data.content.tables && data.content.tables.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[11px] font-semibold text-[#8A9E8A] tracking-wider uppercase">表格数据</h4>
                  {data.content.tables.map((table: { sheetName?: string; headers: string[]; rows: string[][] }, idx: number) => (
                    <div key={idx} className="bg-white rounded-xl border border-[#E0E6E0] overflow-hidden">
                      {table.sheetName && (
                        <div className="px-4 py-2 bg-[#F8F9F8] border-b border-[#F0F2F0]">
                          <span className="text-[11px] font-medium text-[#5A7D5A]">{table.sheetName}</span>
                        </div>
                      )}
                      <div className="overflow-x-auto">
                        <table className="w-full text-[12px]">
                          <thead>
                            <tr className="border-b border-[#F0F2F0]">
                              {table.headers.map((h: string, i: number) => (
                                <th key={i} className="px-3 py-2 text-left text-[11px] font-semibold text-[#5A6D5A] bg-[#F8F9F8]">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {table.rows.slice(0, 50).map((row: string[], ri: number) => (
                              <tr key={ri} className="border-b border-[#F8F9F8] hover:bg-[#FAFBFA]">
                                {row.map((cell: string, ci: number) => (
                                  <td key={ci} className="px-3 py-1.5 text-[#3A403A]">{cell}</td>
                                ))}
                              </tr>
                            ))}
                            {table.rows.length > 50 && (
                              <tr>
                                <td colSpan={table.headers.length} className="px-3 py-2 text-[11px] text-[#A0B0A0] text-center">
                                  ... 还有 {table.rows.length - 50} 行数据 ...
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

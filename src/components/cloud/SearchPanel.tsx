import { useState, useEffect, useRef, useCallback } from "react";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Search, X, Folder, FolderOpen, FileText, Loader2,
  ChevronRight, StickyNote,
} from "lucide-react";

interface SearchResult {
  type: "project" | "folder" | "file" | "content";
  id: number;
  title: string;
  subtitle: string;
  projectId?: number;
  projectName?: string;
  folderId?: number;
  folderName?: string;
  fileId?: number;
  fileName?: string;
  matchedField: string;
  excerpt: string;
}

interface SearchPanelProps {
  scope: "project" | "knowledge" | "all";
  placeholder?: string;
  onClickProject?: (id: number, name: string) => void;
  onClickFolder?: (id: number) => void;
  onClickFile?: (id: number, name: string) => void;
  compact?: boolean;
}

export default function SearchPanel({
  scope,
  placeholder = "搜索项目名称、文件夹、文件名或文件内容...",
  onClickProject,
  onClickFolder,
  onClickFile,
  compact = false,
}: SearchPanelProps) {
  const [keyword, setKeyword] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState<SearchResult[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const doSearch = useCallback(async (q: string) => {
    if (!q.trim()) {
      setResults([]);
      return;
    }
    setIsSearching(true);
    try {
      const res = await fetch(`/api/trpc/search.unified?input=${encodeURIComponent(JSON.stringify({ keyword: q, scope, limit: 30 }))}`);
      const data = await res.json();
      setResults(data.result?.data?.results || []);
    } catch {
      setResults([]);
    }
    setIsSearching(false);
  }, [scope]);

  // 防抖搜索
  useEffect(() => {
    const timer = setTimeout(() => {
      if (keyword.trim()) {
        doSearch(keyword);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [keyword, doSearch]);

  // 点击外部关闭
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const typeIcons = {
    project: { icon: Folder, color: "text-[#5A7D5A]", bg: "bg-[#E8F0E8]" },
    folder: { icon: FolderOpen, color: "text-[#7A8E9A]", bg: "bg-[#E4EBF0]" },
    file: { icon: FileText, color: "text-[#5A7D9A]", bg: "bg-[#E4EBF0]" },
    content: { icon: StickyNote, color: "text-[#C4A07D]", bg: "bg-[#FDF5E8]" },
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0B0A0]" strokeWidth={1.6} />
        <Input
          ref={inputRef}
          value={keyword}
          onChange={(e) => { setKeyword(e.target.value); setShowResults(true); }}
          onFocus={() => setShowResults(true)}
          placeholder={placeholder}
          className={`pl-10 pr-10 rounded-xl border-[#D8E0D8] bg-white text-[13px] focus-visible:ring-[#5A7D5A] focus-visible:ring-1 ${compact ? "h-9" : "h-10"}`}
        />
        {keyword && (
          <button
            onClick={() => { setKeyword(""); setResults([]); inputRef.current?.focus(); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 hover:bg-[#F0F2F0] rounded"
          >
            <X className="w-3.5 h-3.5 text-[#A0B0A0]" strokeWidth={1.6} />
          </button>
        )}
      </div>

      {/* 搜索结果下拉 */}
      {showResults && keyword.trim() && (
        <div className="absolute z-50 top-full left-0 right-0 mt-2 bg-white border border-[#E0E6E0] rounded-xl shadow-[0_8px_32px_rgba(0,0,0,0.08)] overflow-hidden max-h-[500px] overflow-y-auto">
          {isSearching ? (
            <div className="flex items-center gap-2 py-6 px-4 text-[12px] text-[#8A9E8A]">
              <Loader2 className="w-4 h-4 animate-spin" strokeWidth={1.6} />
              搜索中...
            </div>
          ) : results.length === 0 ? (
            <div className="py-6 px-4 text-[12px] text-[#A0B0A0] text-center">
              未找到与"{keyword}"相关的内容
            </div>
          ) : (
            <div>
              <div className="px-4 py-2 text-[10px] text-[#A0B0A0] border-b border-[#F0F2F0]">
                找到 {results.length} 条结果
              </div>
              {results.map((r, i) => {
                const { icon: Icon, color, bg } = typeIcons[r.type];
                return (
                  <div
                    key={`${r.type}-${r.id}-${i}`}
                    className="flex items-start gap-3 px-4 py-2.5 hover:bg-[#FAFBFA] cursor-pointer border-b border-[#F8F9F8] transition-colors"
                    onClick={() => {
                      if (r.type === "project" && onClickProject && r.id) {
                        onClickProject(r.id, r.title);
                      } else if (r.type === "folder" && onClickFolder && r.folderId) {
                        onClickFolder(r.folderId);
                      } else if (onClickFile && r.fileId) {
                        onClickFile(r.fileId, r.fileName || r.title);
                      }
                      setShowResults(false);
                    }}
                  >
                    <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                      <Icon className={`w-4 h-4 ${color}`} strokeWidth={1.6} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-medium text-[#2A302A] truncate">{r.title}</span>
                        <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-[#D8E0D8] text-[#8A9E8A] font-normal rounded-md flex-shrink-0">
                          {r.matchedField}
                        </Badge>
                      </div>
                      {r.subtitle && (
                        <p className="text-[11px] text-[#8A9E8A] mt-0.5">{r.subtitle}</p>
                      )}
                      {r.excerpt && (
                        <p className="text-[11px] text-[#A0B0A0] mt-0.5 line-clamp-2">{r.excerpt}</p>
                      )}
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-[#D0DDD0] flex-shrink-0 mt-1" strokeWidth={1.6} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

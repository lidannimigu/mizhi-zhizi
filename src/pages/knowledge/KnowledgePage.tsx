import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Upload, FileText, Image, FileSpreadsheet, Search,
  Shield, Lock, Database, Sparkles, Trash2,
  Leaf,
} from "lucide-react";

const mockFiles = [
  { id: 1, name: "XX产业园可研报告2023.docx", type: "word", size: "2.4MB", status: "processed", date: "2024-05-15" },
  { id: 2, name: "江苏省产业政策汇编.pdf", type: "pdf", size: "8.6MB", status: "processed", date: "2024-05-10" },
  { id: 3, name: "财务测算模板.xlsx", type: "excel", size: "156KB", status: "processing", date: "2024-05-18" },
  { id: 4, name: "项目现场照片.jpg", type: "image", size: "3.2MB", status: "processed", date: "2024-05-12" },
];

const fileTypeConfig: Record<string, { icon: typeof FileText; color: string; bg: string; label: string }> = {
  word:  { icon: FileText, color: "text-[#5A7D5A]", bg: "bg-[#E8F0E8]", label: "Word" },
  pdf:   { icon: FileText, color: "text-[#C47D7D]", bg: "bg-[#FCF5F5]", label: "PDF" },
  excel: { icon: FileSpreadsheet, color: "text-[#5A7D6A]", bg: "bg-[#E8F0EC]", label: "Excel" },
  image: { icon: Image, color: "text-[#7A8E9A]", bg: "bg-[#E4EBF0]", label: "图片" },
};

const stats = [
  { label: "已使用存储", value: "1.2 GB / 5 GB", icon: Database, color: "text-[#5A7D5A]", bg: "bg-[#E8F0E8]" },
  { label: "文件数量", value: "24 个", icon: FileText, color: "text-[#7A8E9A]", bg: "bg-[#E4EBF0]" },
  { label: "已训练", value: "18 个", icon: Sparkles, color: "text-[#8A8A6E]", bg: "bg-[#EDEDE0]" },
];

export default function KnowledgePage() {
  const [search, setSearch] = useState("");

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
            <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Knowledge</span>
          </div>
          <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u77E5\u8BC6\u7BA1\u7406"}</h2>
          <p className="text-[12px] text-[#8A9E8A] mt-1 tracking-wide">{"\u6587\u4EF6\u7BA1\u7406\u3001\u79C1\u6709\u8BAD\u7EC3\u3001\u6848\u4F8B\u590D\u7528"}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className="bg-[#F0EDE0] text-[#8A8A6E] border-0 text-[10px] px-2 py-0.5 font-normal rounded-md">
            <Lock className="w-3 h-3 mr-1" strokeWidth={1.6} />{"\u4E13\u4E1A\u7248"}
          </Badge>
          <Button className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-9 text-[11px] px-4">
            <Upload className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />{"\u4E0A\u4F20\u6587\u4EF6"}
          </Button>
        </div>
      </div>

      {/* 存储概览 */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
            <CardContent className="p-4 flex items-center gap-3">
              <div className={`w-10 h-10 rounded-[10px] ${s.bg} flex items-center justify-center`}>
                <s.icon className={`w-5 h-5 ${s.color}`} strokeWidth={1.6} />
              </div>
              <div>
                <p className="text-[11px] text-[#8A9E8A]">{s.label}</p>
                <p className="text-[15px] font-semibold text-[#2A302A]">{s.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 文件列表 */}
      <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
        <CardContent className="p-0">
          <div className="p-4 border-b border-[#F0F2F0]">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[#A0B0A0]" strokeWidth={1.6} />
              <Input placeholder="搜索文件..." value={search} onChange={(e) => setSearch(e.target.value)}
                className="pl-9 bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] h-9" />
            </div>
          </div>
          <div className="divide-y divide-[#F0F2F0]">
            {mockFiles.map((file) => {
              const cfg = fileTypeConfig[file.type] || fileTypeConfig.word;
              const Icon = cfg.icon;
              return (
                <div key={file.id} className="flex items-center gap-4 px-5 py-3.5 hover:bg-[#FAFBFA] transition-colors group">
                  <div className={`w-10 h-10 rounded-[10px] ${cfg.bg} flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-5 h-5 ${cfg.color}`} strokeWidth={1.6} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[12px] font-medium text-[#2A302A] truncate">{file.name}</p>
                    <div className="flex items-center gap-3 text-[10px] text-[#A0B0A0] mt-0.5">
                      <span>{file.size}</span>
                      <span>{file.date}</span>
                      {file.status === "processing" ? (
                        <Badge className="text-[9px] bg-[#EDEDE0] text-[#8A8A6E] border-0 px-1.5 py-0 font-normal rounded">{"\u5904\u7406\u4E2D..."}</Badge>
                      ) : (
                        <span className="flex items-center gap-1 text-[#5A7D5A]">
                          <Shield className="w-3 h-3" strokeWidth={1.8} />{"\u5DF2\u8131\u654F"}
                        </span>
                      )}
                    </div>
                  </div>
                  <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 w-7 h-7 p-0 text-[#C0A0A0] hover:text-[#C47D7D] hover:bg-[#FCF5F5] rounded-lg transition-all">
                    <Trash2 className="w-3.5 h-3.5" strokeWidth={1.6} />
                  </Button>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

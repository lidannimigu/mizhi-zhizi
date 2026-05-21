import { useState, useRef } from "react";
import { trpc } from "@/providers/trpc";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import {
  Folder, FolderOpen, FileText, Upload, ArrowLeft, Plus,
  Trash2, File, Loader2, ChevronRight,
} from "lucide-react";
import SearchPanel from "@/components/cloud/SearchPanel";
import FileViewer from "@/components/cloud/FileViewer";

const fileTypeIcons: Record<string, { color: string; bg: string }> = {
  pdf: { color: "text-[#C47D7D]", bg: "bg-[#FCF5F5]" },
  doc: { color: "text-[#5A7D9A]", bg: "bg-[#E4EBF0]" },
  docx: { color: "text-[#5A7D9A]", bg: "bg-[#E4EBF0]" },
  xls: { color: "text-[#5A9A7D]", bg: "bg-[#E4F0E8]" },
  xlsx: { color: "text-[#5A9A7D]", bg: "bg-[#E4F0E8]" },
  ppt: { color: "text-[#C4A07D]", bg: "bg-[#FDF5E8]" },
  pptx: { color: "text-[#C4A07D]", bg: "bg-[#FDF5E8]" },
  png: { color: "text-[#8A7D9A]", bg: "bg-[#EDE8F0]" },
  jpg: { color: "text-[#8A7D9A]", bg: "bg-[#EDE8F0]" },
  txt: { color: "text-[#7A8E9A]", bg: "bg-[#E8F0F0]" },
};

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function ProjectsPage() {
  const [view, setView] = useState<"list" | "detail">("list");
  const [activeProjectId, setActiveProjectId] = useState<number | null>(null);
  const [activeProjectName, setActiveProjectName] = useState("");
  const [activeFolderId, setActiveFolderId] = useState<number | undefined>(undefined);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [showNewProject, setShowNewProject] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");

  // 文件查看
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerFileId, setViewerFileId] = useState<number | null>(null);

  const { data: projectsList, refetch: refetchProjects } = trpc.project.list.useQuery();
  const { data: folderData, refetch: refetchFolders } = trpc.folder.listByProject.useQuery(
    { projectId: activeProjectId ?? 0, parentId: activeFolderId },
    { enabled: view === "detail" && activeProjectId !== null }
  );
  const { data: filesData, refetch: refetchFiles } = trpc.file.listByProject.useQuery(
    { projectId: activeProjectId ?? 0, folderId: activeFolderId },
    { enabled: view === "detail" && activeProjectId !== null }
  );

  const createFolder = trpc.folder.create.useMutation({
    onSuccess: () => { refetchFolders(); setShowNewFolder(false); setNewFolderName(""); }
  });
  const deleteFolder = trpc.folder.delete.useMutation({ onSuccess: () => refetchFolders() });
  const deleteFile = trpc.file.delete.useMutation({ onSuccess: () => refetchFiles() });
  const createProjectMutation = trpc.project.create.useMutation({
    onSuccess: () => { refetchProjects(); setShowNewProject(false); setNewProjectName(""); }
  });

  const enterProject = (id: number, name: string) => {
    setActiveProjectId(id);
    setActiveProjectName(name);
    setActiveFolderId(undefined);
    setView("detail");
  };

  const backToList = () => {
    setView("list");
    setActiveProjectId(null);
    setActiveFolderId(undefined);
  };

  const enterFolder = (id: number) => setActiveFolderId(id);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("ownerType", "project");
        if (activeProjectId) formData.append("projectId", String(activeProjectId));
        if (activeFolderId) formData.append("folderId", String(activeFolderId));
        formData.append("userId", "1");
        await fetch("/api/upload", { method: "POST", body: formData });
      }
      refetchFiles?.();
    } catch (err) { console.error("Upload failed:", err); }
    setIsUploading(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const openFile = (fileId: number) => {
    setViewerFileId(fileId);
    setViewerOpen(true);
  };

  // ========== 项目列表视图 ==========
  if (view === "list") {
    return (
      <div className="space-y-5">
        {/* 搜索栏 */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <SearchPanel
              scope="project"
              placeholder="搜索项目名称、文件夹、文件名或文件内容..."
              onClickProject={enterProject}
              onClickFile={openFile}
            />
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleUpload}
              accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.pdf,.png,.jpg,.jpeg,.txt"
            />
            <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}
              variant="outline" className="h-10 px-3 text-[12px] border-[#D8E0D8] rounded-xl">
              {isUploading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Upload className="w-4 h-4 mr-1.5" strokeWidth={1.6} />}
              {isUploading ? "上传中" : "上传文件"}
            </Button>
            <Button onClick={() => setShowNewProject(true)}
              className="h-10 px-3 text-[12px] bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-xl">
              <Plus className="w-4 h-4 mr-1.5" strokeWidth={1.6} />新建项目
            </Button>
          </div>
        </div>

        {/* 项目卡片网格 */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.isArray(projectsList) && projectsList.map((project: { id: number; name: string; category: string; aiStatus: string; progress: number }) => (
            <Card key={project.id} onClick={() => enterProject(project.id, project.name)}
              className="bg-white border-[#E0E6E0] hover:shadow-[0_4px_24px_rgba(42,58,42,0.06)] transition-all cursor-pointer group rounded-xl overflow-hidden">
              <CardContent className="p-5">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#E8F0E8] flex items-center justify-center flex-shrink-0 group-hover:bg-[#5A7D5A] transition-colors">
                    <Folder className="w-5 h-5 text-[#5A7D5A] group-hover:text-white transition-colors" strokeWidth={1.6} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-[14px] font-semibold text-[#2A302A] truncate">{project.name}</h3>
                    <p className="text-[11px] text-[#8A9E8A] mt-0.5">{project.category}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#F0F2F0]">
                  <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-[#D8E0D8] text-[#5A6D5A] font-normal rounded-md">{project.aiStatus}</Badge>
                  <span className="text-[11px] text-[#8A9E8A]">{project.progress}%</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {(!Array.isArray(projectsList) || projectsList.length === 0) && (
          <div className="text-center py-16">
            <FolderOpen className="w-12 h-12 text-[#D0DDD0] mx-auto mb-3" strokeWidth={1.5} />
            <p className="text-[14px] text-[#8A9E8A]">暂无项目</p>
            <p className="text-[12px] text-[#C0D0C0] mt-1">点击"新建项目"创建您的第一个项目</p>
          </div>
        )}

        {/* 新建项目弹窗 */}
        <Dialog open={showNewProject} onOpenChange={setShowNewProject}>
          <DialogContent className="rounded-xl border-[#E0E6E0] max-w-sm">
            <DialogHeader><DialogTitle className="text-[15px] font-semibold text-[#2A302A]">新建项目</DialogTitle></DialogHeader>
            <div className="space-y-3 pt-2">
              <Input placeholder="输入项目名称" value={newProjectName} onChange={(e) => setNewProjectName(e.target.value)}
                className="rounded-lg border-[#D8E0D8] text-[13px] h-10" />
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={() => setShowNewProject(false)} className="h-8 text-[12px] rounded-lg border-[#D8E0D8]">取消</Button>
                <Button onClick={() => { if (!newProjectName.trim()) return; createProjectMutation.mutate({ name: newProjectName, category: "feasibility", industryType: "综合" }); }}
                  className="h-8 text-[12px] bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg">创建</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* 文件查看器 */}
        <FileViewer fileId={viewerFileId} open={viewerOpen} onClose={() => setViewerOpen(false)} />
      </div>
    );
  }

  // ========== 项目详情视图 ==========
  return (
    <div className="space-y-4">
      {/* 面包屑 */}
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={backToList}
          className="h-8 px-2 text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg">
          <ArrowLeft className="w-3.5 h-3.5 mr-1" strokeWidth={1.6} />项目列表
        </Button>
        <ChevronRight className="w-3.5 h-3.5 text-[#C0D0C0]" strokeWidth={1.6} />
        <span className="text-[12px] text-[#5A7D5A] font-medium">{activeProjectName}</span>
      </div>

      {/* 搜索栏 */}
      <SearchPanel
        scope="project"
        placeholder={`在"${activeProjectName}"中搜索文件夹、文件或文件内容...`}
        onClickFolder={enterFolder}
        onClickFile={openFile}
      />

      {/* 操作栏 */}
      <div className="flex items-center justify-between">
        <h2 className="text-[16px] font-semibold text-[#2A302A]">{activeProjectName}</h2>
        <div className="flex items-center gap-2">
          <input ref={fileInputRef} type="file" multiple className="hidden"
            onChange={handleUpload}
            accept=".doc,.docx,.xls,.xlsx,.ppt,.pptx,.pdf,.png,.jpg,.jpeg,.txt" />
          <Button onClick={() => setShowNewFolder(true)} variant="outline"
            className="h-8 px-3 text-[11px] border-[#D8E0D8] rounded-lg">
            <Plus className="w-3.5 h-3.5 mr-1" strokeWidth={1.6} />新建文件夹
          </Button>
          <Button onClick={() => fileInputRef.current?.click()} disabled={isUploading}
            variant="outline" className="h-8 px-3 text-[11px] border-[#D8E0D8] rounded-lg">
            {isUploading ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" /> : <Upload className="w-3.5 h-3.5 mr-1" strokeWidth={1.6} />}
            上传
          </Button>
        </div>
      </div>

      {/* 文件夹列表 */}
      {folderData && folderData.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {folderData.map((folder: { id: number; name: string }) => (
            <div key={folder.id} onClick={() => enterFolder(folder.id)}
              className="flex items-center gap-2.5 p-3 bg-white border border-[#E0E6E0] rounded-xl cursor-pointer hover:shadow-[0_2px_12px_rgba(42,58,42,0.04)] hover:border-[#C0D8C0] transition-all group">
              <FolderOpen className="w-5 h-5 text-[#A8C4A8] flex-shrink-0" strokeWidth={1.6} />
              <span className="text-[12px] text-[#2A302A] truncate flex-1">{folder.name}</span>
              <button onClick={(e) => { e.stopPropagation(); deleteFolder.mutate({ id: folder.id }); }}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-[#FCF5F5] rounded">
                <Trash2 className="w-3 h-3 text-[#C47D7D]" strokeWidth={1.6} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* 文件列表 */}
      <div className="bg-white border border-[#E0E6E0] rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-[#F0F2F0] flex items-center gap-2 text-[11px] text-[#8A9E8A]">
          <span className="flex-1">文件名</span><span className="w-20 text-center">大小</span>
          <span className="w-24 text-center">类型</span><span className="w-20 text-center">状态</span><span className="w-10"></span>
        </div>
        {filesData?.files?.map((file: { id: number; fileName: string; fileType: string; fileSize: number; parseStatus: string }) => {
          const iconStyle = fileTypeIcons[file.fileType] || { color: "text-[#8A9E8A]", bg: "bg-[#F0F2F0]" };
          return (
            <div key={file.id}
              onClick={() => openFile(file.id)}
              className="px-4 py-2.5 flex items-center gap-2 border-b border-[#F8F9F8] hover:bg-[#FAFBFA] transition-colors group cursor-pointer">
              <div className={`w-8 h-8 rounded-lg ${iconStyle.bg} flex items-center justify-center flex-shrink-0`}>
                <FileText className={`w-4 h-4 ${iconStyle.color}`} strokeWidth={1.6} />
              </div>
              <span className="flex-1 text-[12px] text-[#2A302A] truncate">{file.fileName}</span>
              <span className="w-20 text-center text-[11px] text-[#8A9E8A]">{formatFileSize(file.fileSize)}</span>
              <span className="w-24 text-center">
                <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-[#D8E0D8] text-[#5A6D5A] font-normal rounded-md">{file.fileType.toUpperCase()}</Badge>
              </span>
              <span className="w-20 text-center">
                <Badge className={`text-[10px] px-2 py-0.5 border-0 font-normal rounded-md ${
                  file.parseStatus === "completed" ? "bg-[#E8F0E8] text-[#5A7D5A]" :
                  file.parseStatus === "parsing" ? "bg-[#FDF5E8] text-[#C4A07D]" :
                  file.parseStatus === "failed" ? "bg-[#FCF5F5] text-[#C47D7D]" : "bg-[#F0F2F0] text-[#8A9E8A]"
                }`}>
                  {file.parseStatus === "completed" ? "已解析" : file.parseStatus === "parsing" ? "解析中" : file.parseStatus === "failed" ? "失败" : "待解析"}
                </Badge>
              </span>
              <button onClick={(e) => { e.stopPropagation(); deleteFile.mutate({ fileId: file.id }); }}
                className="w-10 text-center opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-[#FCF5F5] rounded">
                <Trash2 className="w-3.5 h-3.5 text-[#C47D7D] mx-auto" strokeWidth={1.6} />
              </button>
            </div>
          );
        })}
        {(!filesData?.files || filesData.files.length === 0) && (
          <div className="py-12 text-center">
            <File className="w-10 h-10 text-[#D0DDD0] mx-auto mb-2" strokeWidth={1.5} />
            <p className="text-[12px] text-[#8A9E8A]">暂无文件</p>
          </div>
        )}
      </div>

      {/* 新建文件夹弹窗 */}
      <Dialog open={showNewFolder} onOpenChange={setShowNewFolder}>
        <DialogContent className="rounded-xl border-[#E0E6E0] max-w-sm">
          <DialogHeader><DialogTitle className="text-[15px] font-semibold text-[#2A302A]">新建文件夹</DialogTitle></DialogHeader>
          <div className="space-y-3 pt-2">
            <Input placeholder="文件夹名称" value={newFolderName} onChange={(e) => setNewFolderName(e.target.value)}
              className="rounded-lg border-[#D8E0D8] text-[13px] h-10" />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowNewFolder(false)} className="h-8 text-[12px] rounded-lg border-[#D8E0D8]">取消</Button>
              <Button onClick={() => { if (!newFolderName.trim() || !activeProjectId) return; createFolder.mutate({ name: newFolderName, projectId: activeProjectId, parentId: activeFolderId }); }}
                className="h-8 text-[12px] bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg">创建</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 文件查看器 */}
      <FileViewer fileId={viewerFileId} open={viewerOpen} onClose={() => { setViewerOpen(false); setViewerFileId(null); }} />
    </div>
  );
}

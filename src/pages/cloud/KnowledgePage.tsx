import { useState, useRef, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  FolderOpen, FileText, Upload, Plus, ChevronRight, ChevronDown,
  Trash2, BookOpen, Edit3, Search, X, Loader2, StickyNote,
} from "lucide-react";

// ==================== 硬编码数据 ====================

interface Category {
  id: number;
  name: string;
  parentId: number | null;
  children?: Category[];
}

interface KFile {
  id: number;
  fileName: string;
  fileType: string;
  fileSize: string;
  categoryId: number;
  content: string;
}

const CATEGORIES: Category[] = [
  { id: 1, name: "产业", parentId: null },
  { id: 2, name: "城市", parentId: null },
  { id: 3, name: "生态", parentId: null },
  { id: 4, name: "创新", parentId: null },
  { id: 5, name: "社会", parentId: null },
  { id: 6, name: "民生", parentId: null },
  { id: 7, name: "交通", parentId: null },
  { id: 8, name: "水利", parentId: null },
  { id: 9, name: "能源", parentId: null },
  { id: 10, name: "教育", parentId: null },
  { id: 11, name: "文化", parentId: null },
  { id: 12, name: "健康", parentId: null },
  { id: 13, name: "体育", parentId: null },
  { id: 14, name: "城乡融合", parentId: null },
  { id: 15, name: "新型城镇化", parentId: null },
  { id: 16, name: "体制机制改革", parentId: null },
  { id: 17, name: "安全", parentId: null },
  { id: 18, name: "工程项目", parentId: null },
  { id: 19, name: "片区开发项目", parentId: null },
  { id: 20, name: "资金申请项目", parentId: null },
  // 二级分类示例
  { id: 101, name: "先进制造业", parentId: 1 },
  { id: 102, name: "现代服务业", parentId: 1 },
  { id: 103, name: "数字经济", parentId: 1 },
  { id: 104, name: "绿色产业", parentId: 1 },
  { id: 201, name: "城市道路", parentId: 2 },
  { id: 202, name: "城市更新", parentId: 2 },
  { id: 301, name: "水污染防治", parentId: 3 },
  { id: 302, name: "大气污染防治", parentId: 3 },
  { id: 303, name: "土壤修复", parentId: 3 },
  { id: 901, name: "光伏发电", parentId: 9 },
  { id: 902, name: "风力发电", parentId: 9 },
  { id: 903, name: "储能项目", parentId: 9 },
];

const TEST_FILES: KFile[] = [
  {
    id: 1,
    fileName: "江苏省产业高质量发展指导意见.txt",
    fileType: "txt",
    fileSize: "1.8 KB",
    categoryId: 1,
    content: `关于推进江苏省产业高质量发展的指导意见

一、总体要求
以习近平新时代中国特色社会主义思想为指导，深入贯彻党的二十大精神，坚持创新、协调、绿色、开放、共享的新发展理念，推动江苏省产业高质量发展。

二、重点产业方向
1. 先进制造业：高端装备、新材料、生物医药、新能源汽车
2. 现代服务业：金融服务、科技服务、信息服务
3. 数字经济：人工智能、大数据、云计算、物联网
4. 绿色产业：节能环保、清洁能源、循环经济

三、支持政策
1. 财税支持：对符合条件的产业项目给予税收优惠
2. 金融支持：设立产业发展基金，提供低息贷款
3. 用地保障：优先安排产业用地指标
4. 人才支持：引进高层次人才，提供安家补贴

四、组织实施
各级政府要高度重视产业高质量发展工作，加强组织领导，完善工作机制，确保各项政策措施落到实处。

江苏省发展和改革委员会
2025年3月15日`,
  },
  {
    id: 2,
    fileName: "智慧交通项目财务测算报告.txt",
    fileType: "txt",
    fileSize: "2.2 KB",
    categoryId: 7,
    content: `项目财务测算报告

项目名称：某市智慧交通基础设施建设项目
编制单位：XX工程咨询有限公司
编制日期：2025年4月

一、项目概况
项目总投资：12,580万元
建设期：2年（2025-2027年）
运营期：20年

二、投资估算
1. 工程费用：9,850万元（占78.3%）
   - 智能交通信号系统：3,200万元
   - 电子警察系统：2,150万元
   - 交通监控中心：1,800万元
   - 通信网络设施：2,700万元

2. 工程建设其他费用：1,580万元
3. 预备费：650万元
4. 建设期利息：500万元

三、资金筹措
1. 资本金：3,800万元（30.2%）
2. 银行贷款：8,780万元（69.8%）

四、财务测算结果
- 内部收益率（IRR）：8.52%
- 净现值（NPV，i=6%）：2,156万元
- 投资回收期：9.8年
- 偿债备付率：1.35

五、结论
项目财务指标良好，具有较好的经济效益和抗风险能力，建议实施。`,
  },
  {
    id: 3,
    fileName: "生态环境保护规划2025-2030.txt",
    fileType: "txt",
    fileSize: "2.6 KB",
    categoryId: 3,
    content: `某县生态环境保护规划（2025-2030年）

第一章 现状分析

一、生态环境现状
1. 空气质量：2024年PM2.5年均浓度35微克/立方米，优良天数比例85%
2. 水环境质量：3个国控断面水质达标率100%，其中II类水质比例66.7%
3. 土壤环境：农用地土壤环境质量总体良好

二、存在问题
1. 产业结构偏重，高耗能行业占比高
2. 农村生活污水处理设施不完善
3. 生态修复任务繁重

第二章 规划目标

一、总体目标
到2030年，生态环境质量持续改善，生态系统服务功能显著增强，绿色发展水平明显提升。

二、具体指标
1. PM2.5年均浓度降至30微克/立方米以下
2. 地表水国控断面优良比例达到80%
3. 农村生活污水治理率达到60%
4. 森林覆盖率达到45%

第三章 重点任务

一、产业结构调整
淘汰落后产能，发展循环经济，推进清洁生产审核。

二、水污染防治
实施长江流域水环境治理，推进农村生活污水治理设施建设。

三、大气污染防治
开展工业废气深度治理，推进移动源污染防控。

四、土壤污染防治
加强农用地土壤环境保护，开展污染地块风险管控。

第四章 投资估算

项目总投资约8.5亿元，其中：
- 水污染防治工程：3.2亿元
- 大气污染防治工程：2.1亿元
- 土壤修复工程：1.5亿元
- 生态保护修复工程：1.7亿元`,
  },
  {
    id: 4,
    fileName: "100MW储能电站可研报告.txt",
    fileType: "txt",
    fileSize: "2.4 KB",
    categoryId: 9,
    content: `新能源储能电站可行性研究报告

第一章 项目概述

项目名称：100MW/200MWh电化学储能电站
建设单位：XX新能源科技有限公司
建设地点：XX市XX区

第二章 建设必要性

一、政策背景
国家"十四五"规划明确提出加快储能设施建设，到2025年新型储能装机规模达到3000万千瓦以上。

二、电网需求
随着新能源装机规模快速增长，电网调峰调频压力增大，急需建设储能设施保障电网安全稳定运行。

第三章 技术方案

一、储能技术选择
采用磷酸铁锂电池储能技术，具有安全性高、循环寿命长、成本较低等优势。

二、系统配置
- 储能容量：100MW/200MWh
- 电池系统：磷酸铁锂电池
- 能量转换系统：PCS变流器
- 能量管理系统：EMS

第四章 投资估算

项目总投资：4.2亿元
- 设备购置费：3.15亿元
- 建筑工程费：0.42亿元
- 安装工程费：0.21亿元

第五章 经济效益

一、收入来源
1. 容量租赁收入：3,500万元/年
2. 辅助服务收入：1,200万元/年
3. 峰谷价差收入：2,800万元/年

二、财务指标
- 内部收益率（IRR）：9.2%
- 投资回收期：8.5年
- 净现值（NPV）：3,860万元`,
  },
  {
    id: 5,
    fileName: "城市更新改造实施方案.txt",
    fileType: "txt",
    fileSize: "1.9 KB",
    categoryId: 2,
    content: `XX市城市更新改造实施方案

第一章 总则

为加快推进城市更新改造工作，改善城市人居环境，提升城市功能品质，根据国家和省有关法律法规，结合本市实际，制定本方案。

第二章 更新范围

一、老旧小区改造
涉及2000年以前建成的住宅小区，共计128个小区、约5.6万户居民。

二、老旧厂区改造
对市中心城区12处闲置工业厂房进行功能转型，发展文创产业和现代服务业。

三、城中村改造
对城区范围内8个城中村实施整体改造，改善居民居住条件。

第三章 主要任务

一、基础设施完善
- 道路改造：打通断头路15条，新建城市道路12公里
- 管网改造：雨污分流管网改造86公里
- 绿化提升：新增绿地面积35公顷

二、公共服务设施配套
- 新建社区服务中心8处
- 改扩建幼儿园12所、小学6所
- 新建养老服务中心4处

三、产业发展导入
- 打造文创产业园3个
- 引入社区商业品牌15个
- 培育特色街区2条

第四章 投资估算

项目总投资约28.5亿元，其中：
- 基础设施：12.3亿元
- 建筑改造：9.8亿元
- 公共服务设施：4.2亿元
- 产业导入：2.2亿元

实施周期：2025-2028年`,
  },
];

// ==================== 辅助函数 ====================

const fileTypeIcons: Record<string, { color: string; bg: string }> = {
  pdf: { color: "text-[#C47D7D]", bg: "bg-[#FCF5F5]" },
  doc: { color: "text-[#5A7D9A]", bg: "bg-[#E4EBF0]" },
  docx: { color: "text-[#5A7D9A]", bg: "bg-[#E4EBF0]" },
  txt: { color: "text-[#7A8E9A]", bg: "bg-[#E8F0F0]" },
};

function buildTree(cats: Category[], parentId: number | null = null): Category[] {
  return cats
    .filter((c) => c.parentId === parentId)
    .map((c) => ({ ...c, children: buildTree(cats, c.id) }));
}

function findCategoryName(cats: Category[], id: number): string {
  const cat = cats.find((c) => c.id === id);
  return cat?.name || "未分类";
}

// ==================== 组件 ====================

export default function KnowledgePage() {
  const tree = useMemo(() => buildTree(CATEGORIES), []);
  const [activeCatId, setActiveCatId] = useState<number | null>(null);
  const [activeCatName, setActiveCatName] = useState("全部文件");
  const [expandedIds, setExpandedIds] = useState<Set<number>>(new Set());
  const [searchKeyword, setSearchKeyword] = useState("");

  // 弹窗状态
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [showEditCat, setShowEditCat] = useState(false);
  const [editCatName, setEditCatName] = useState("");
  const [viewerOpen, setViewerOpen] = useState(false);
  const [viewerFile, setViewerFile] = useState<KFile | null>(null);
  const [showComingSoon, setShowComingSoon] = useState<string | null>(null);

  // 构建用户可编辑的分类列表（包含二级）
  const [customCats, setCustomCats] = useState<Category[]>(CATEGORIES);
  const customTree = useMemo(() => buildTree(customCats), [customCats]);

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const selectCat = (id: number | null, name: string) => {
    setActiveCatId(id);
    setActiveCatName(name);
  };

  // 过滤文件
  const filteredFiles = useMemo(() => {
    let files = TEST_FILES;
    if (activeCatId !== null) {
      // 包含子分类的文件
      const catIds = new Set<number>([activeCatId]);
      const collectChildren = (pid: number) => {
        customCats.filter((c) => c.parentId === pid).forEach((c) => {
          catIds.add(c.id);
          collectChildren(c.id);
        });
      };
      collectChildren(activeCatId);
      files = files.filter((f) => catIds.has(f.categoryId));
    }
    if (searchKeyword.trim()) {
      const kw = searchKeyword.toLowerCase();
      files = files.filter((f) =>
        f.fileName.toLowerCase().includes(kw) ||
        f.content.toLowerCase().includes(kw) ||
        findCategoryName(customCats, f.categoryId).toLowerCase().includes(kw)
      );
    }
    return files;
  }, [activeCatId, searchKeyword, customCats]);

  const handleDeleteFile = (fileId: number) => {
    if (window.confirm("确定要删除这个文件吗？")) {
      setShowComingSoon("文件删除功能将在全栈部署后启用");
    }
  };

  const handleCreateCat = () => {
    if (!newCatName.trim()) return;
    const newId = Math.max(...customCats.map((c) => c.id)) + 1;
    setCustomCats((prev) => [...prev, { id: newId, name: newCatName.trim(), parentId: activeCatId }]);
    setNewCatName("");
    setShowNewCat(false);
  };

  const handleDeleteCat = (id: number, name: string) => {
    if (window.confirm(`确定删除分类"${name}"吗？`)) {
      setCustomCats((prev) => prev.filter((c) => c.id !== id && c.parentId !== id));
      if (activeCatId === id) selectCat(null, "全部文件");
    }
  };

  // 渲染分类树
  const renderTree = (nodes: Category[], depth = 0) => {
    return nodes.map((node) => {
      const isExpanded = expandedIds.has(node.id);
      const isActive = activeCatId === node.id;
      const hasChildren = node.children && node.children.length > 0;
      return (
        <div key={node.id}>
          <div
            className={`flex items-center gap-1 py-1.5 px-2 rounded-lg transition-all ${
              isActive ? "bg-[#E8F0E8] text-[#5A7D5A]" : "text-[#6A7E6A] hover:bg-[#F0F4F0]"
            }`}
            style={{ paddingLeft: `${12 + depth * 16}px` }}
            onClick={() => selectCat(node.id, node.name)}
          >
            {hasChildren ? (
              <button onClick={(e) => { e.stopPropagation(); toggleExpand(node.id); }} className="p-0.5 hover:bg-[#D8E8D8] rounded">
                {isExpanded ? <ChevronDown className="w-3 h-3" strokeWidth={1.8} /> : <ChevronRight className="w-3 h-3" strokeWidth={1.8} />}
              </button>
            ) : <span className="w-4" />}
            <FolderOpen className="w-3.5 h-3.5 flex-shrink-0" strokeWidth={1.6} />
            <span className="text-[12px] flex-1 truncate">{node.name}</span>
            <button onClick={(e) => { e.stopPropagation(); setEditCatName(node.name); setShowEditCat(true); }}
              className="opacity-0 hover:opacity-100 p-0.5 hover:bg-[#E8F0E8] rounded transition-opacity">
              <Edit3 className="w-3 h-3 text-[#7A8E9A]" strokeWidth={1.6} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); handleDeleteCat(node.id, node.name); }}
              className="opacity-0 hover:opacity-100 p-0.5 hover:bg-[#FCF5F5] rounded transition-opacity">
              <Trash2 className="w-3 h-3 text-[#C47D7D]" strokeWidth={1.6} />
            </button>
          </div>
          {isExpanded && hasChildren && renderTree(node.children!, depth + 1)}
        </div>
      );
    });
  };

  return (
    <div className="flex gap-5 h-[calc(100vh-140px)]">
      {/* 左侧分类树 */}
      <div className="w-[260px] flex-shrink-0 bg-white border border-[#E0E6E0] rounded-xl overflow-hidden flex flex-col">
        <div className="p-3 border-b border-[#F0F2F0] flex items-center justify-between">
          <h3 className="text-[12px] font-semibold text-[#2A302A] tracking-wide">知识分类</h3>
          <button onClick={() => setShowNewCat(true)} className="p-1 hover:bg-[#E8F0E8] rounded transition-colors" title="新建分类">
            <Plus className="w-3.5 h-3.5 text-[#8A9E8A]" strokeWidth={1.6} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5">
          <div onClick={() => selectCat(null, "全部文件")}
            className={`flex items-center gap-2 py-1.5 px-2 rounded-lg cursor-pointer transition-all ${activeCatId === null ? "bg-[#E8F0E8] text-[#5A7D5A]" : "text-[#6A7E6A] hover:bg-[#F0F4F0]"}`}>
            <FolderOpen className="w-4 h-4" strokeWidth={1.6} />
            <span className="text-[12px] flex-1">全部文件</span>
            <span className="text-[10px] text-[#A0B0A0]">{TEST_FILES.length}个</span>
          </div>
          <Separator className="my-1 bg-[#F0F2F0]" />
          {customTree.length > 0 ? renderTree(customTree) : (
            <div className="py-8 text-center">
              <p className="text-[11px] text-[#C0D0C0]">暂无分类</p>
            </div>
          )}
        </div>
      </div>

      {/* 右侧文件列表 */}
      <div className="flex-1 flex flex-col min-w-0 space-y-4">
        {/* 搜索栏 */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A0B0A0]" strokeWidth={1.6} />
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索文件名或文件内容..."
              className="pl-10 pr-10 rounded-xl border-[#D8E0D8] text-[13px] h-10" />
            {searchKeyword && (
              <button onClick={() => setSearchKeyword("")} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-3.5 h-3.5 text-[#A0B0A0]" strokeWidth={1.6} />
              </button>
            )}
          </div>
          <Button onClick={() => setShowComingSoon("文件上传功能将在全栈部署后启用")} variant="outline" className="h-10 px-3 text-[12px] border-[#D8E0D8] rounded-xl flex-shrink-0">
            <Upload className="w-4 h-4 mr-1.5" strokeWidth={1.6} />上传文件
          </Button>
        </div>

        {/* 标题 */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-[16px] font-semibold text-[#2A302A]">{activeCatName}</h2>
            <p className="text-[11px] text-[#8A9E8A] mt-0.5">{filteredFiles.length} 个文件</p>
          </div>
          {activeCatId && (
            <Button onClick={() => setShowNewCat(true)} variant="outline" size="sm" className="h-7 px-2 text-[11px] border-[#D8E0D8] rounded-lg">
              <Plus className="w-3 h-3 mr-1" strokeWidth={1.6} />添加子分类
            </Button>
          )}
        </div>

        {/* 文件列表 */}
        <div className="flex-1 bg-white border border-[#E0E6E0] rounded-xl overflow-hidden min-h-0">
          <div className="px-4 py-3 border-b border-[#F0F2F0] flex items-center gap-2 text-[11px] text-[#8A9E8A]">
            <span className="flex-[2]">文件名</span>
            <span className="flex-1 text-center">归属分类</span>
            <span className="w-20 text-center">大小</span>
            <span className="w-16 text-center">类型</span>
            <span className="w-8"></span>
          </div>
          <div className="overflow-y-auto" style={{ maxHeight: "calc(100% - 44px)" }}>
            {filteredFiles.map((file) => {
              const iconStyle = fileTypeIcons[file.fileType] || { color: "text-[#8A9E8A]", bg: "bg-[#F0F2F0]" };
              const catName = findCategoryName(customCats, file.categoryId);
              return (
                <div key={file.id} className="px-4 py-2.5 flex items-center gap-2 border-b border-[#F8F9F8] hover:bg-[#FAFBFA] transition-colors group">
                  <div className={`w-8 h-8 rounded-lg ${iconStyle.bg} flex items-center justify-center flex-shrink-0 cursor-pointer`}
                    onClick={() => { setViewerFile(file); setViewerOpen(true); }}>
                    <FileText className={`w-4 h-4 ${iconStyle.color}`} strokeWidth={1.6} />
                  </div>
                  <span className="flex-[2] text-[12px] text-[#2A302A] truncate cursor-pointer hover:text-[#5A7D5A] hover:underline"
                    onClick={() => { setViewerFile(file); setViewerOpen(true); }} title="点击查看内容">
                    {file.fileName}
                  </span>
                  <span className="flex-1 text-center">
                    <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-[#D8E0D8] text-[#7A8E9A] font-normal rounded-md">{catName}</Badge>
                  </span>
                  <span className="w-20 text-center text-[11px] text-[#8A9E8A]">{file.fileSize}</span>
                  <span className="w-16 text-center">
                    <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-[#D8E0D8] text-[#5A6D5A] font-normal rounded-md">{file.fileType.toUpperCase()}</Badge>
                  </span>
                  <button onClick={() => handleDeleteFile(file.id)}
                    className="w-8 text-center opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-[#FCF5F5] rounded" title="删除">
                    <Trash2 className="w-3.5 h-3.5 text-[#C47D7D] mx-auto" strokeWidth={1.6} />
                  </button>
                </div>
              );
            })}
            {filteredFiles.length === 0 && (
              <div className="py-16 text-center">
                <BookOpen className="w-10 h-10 text-[#D0DDD0] mx-auto mb-2" strokeWidth={1.5} />
                <p className="text-[12px] text-[#8A9E8A]">{searchKeyword ? "未找到匹配的文件" : "暂无文件"}</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 新建分类弹窗 */}
      <Dialog open={showNewCat} onOpenChange={setShowNewCat}>
        <DialogContent className="rounded-xl border-[#E0E6E0] max-w-sm">
          <DialogHeader><DialogTitle className="text-[15px] font-semibold text-[#2A302A]">{activeCatId ? `在"${activeCatName}"下新建子分类` : "新建一级分类"}</DialogTitle></DialogHeader>
          <div className="space-y-3 pt-2">
            <Input placeholder="分类名称" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} className="rounded-lg border-[#D8E0D8] text-[13px] h-10" />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowNewCat(false)} className="h-8 text-[12px] rounded-lg border-[#D8E0D8]">取消</Button>
              <Button onClick={handleCreateCat} className="h-8 text-[12px] bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg">创建</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 编辑分类弹窗 */}
      <Dialog open={showEditCat} onOpenChange={setShowEditCat}>
        <DialogContent className="rounded-xl border-[#E0E6E0] max-w-sm">
          <DialogHeader><DialogTitle className="text-[15px] font-semibold text-[#2A302A]">修改分类名称</DialogTitle></DialogHeader>
          <div className="space-y-3 pt-2">
            <Input placeholder="分类名称" value={editCatName} onChange={(e) => setEditCatName(e.target.value)} className="rounded-lg border-[#D8E0D8] text-[13px] h-10" />
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowEditCat(false)} className="h-8 text-[12px] rounded-lg border-[#D8E0D8]">取消</Button>
              <Button onClick={() => setShowEditCat(false)} className="h-8 text-[12px] bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg">保存</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 文件查看器 */}
      <Dialog open={viewerOpen} onOpenChange={(v) => !v && setViewerOpen(false)}>
        <DialogContent className="rounded-xl border-[#E0E6E0] max-w-3xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader className="flex-shrink-0">
            <DialogTitle className="text-[15px] font-semibold text-[#2A302A] flex items-center gap-2">
              <div className="w-7 h-7 rounded-md bg-[#E8F0E8] flex items-center justify-center">
                <FileText className="w-4 h-4 text-[#5A7D5A]" strokeWidth={1.6} />
              </div>
              <span className="truncate">{viewerFile?.fileName}</span>
            </DialogTitle>
            {viewerFile && (
              <div className="flex items-center gap-3 mt-1">
                <Badge variant="outline" className="text-[10px] px-2 py-0.5 border-[#D8E0D8] text-[#5A6D5A] font-normal rounded-md">{viewerFile.fileType.toUpperCase()}</Badge>
                <span className="text-[11px] text-[#8A9E8A]">{viewerFile.fileSize}</span>
                <Badge className="text-[10px] bg-[#E8F0E8] text-[#5A7D5A] border-0 rounded-md">已解析</Badge>
              </div>
            )}
          </DialogHeader>
          <div className="flex-1 overflow-y-auto min-h-0 mt-2 -mx-6 px-6">
            {viewerFile && (
              <div className="bg-[#FAFBFA] rounded-xl p-4 border border-[#F0F2F0]">
                <pre className="text-[13px] text-[#3A403A] leading-relaxed whitespace-pre-wrap font-sans">{viewerFile.content}</pre>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* 即将上线提示 */}
      <Dialog open={!!showComingSoon} onOpenChange={() => setShowComingSoon(null)}>
        <DialogContent className="rounded-xl border-[#E0E6E0] max-w-sm">
          <DialogHeader><DialogTitle className="text-[15px] font-semibold text-[#2A302A]">功能提示</DialogTitle></DialogHeader>
          <p className="text-[13px] text-[#6A7A6A] pt-2">{showComingSoon}</p>
          <div className="flex justify-end pt-2">
            <Button onClick={() => setShowComingSoon(null)} className="h-8 text-[12px] bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg">知道了</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

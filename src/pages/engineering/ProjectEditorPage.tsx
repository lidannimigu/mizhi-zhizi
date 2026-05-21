import { useState } from "react";
import { useParams, Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft, Sparkles, RefreshCw, Save, Send,
  CheckCircle2, Loader2, Download, Leaf,
} from "lucide-react";

const chapters = [
  { id: 1, number: "1", title: "总论", status: "completed", wordCount: 1200 },
  { id: 2, number: "2", title: "项目建设背景及必要性", status: "completed", wordCount: 2500 },
  { id: 3, number: "3", title: "市场分析与预测", status: "completed", wordCount: 1800 },
  { id: 4, number: "4", title: "建设方案", status: "generating", wordCount: 0 },
  { id: 5, number: "5", title: "选址与土地利用", status: "pending", wordCount: 0 },
  { id: 6, number: "6", title: "节能与环保", status: "pending", wordCount: 0 },
  { id: 7, number: "7", title: "劳动安全与消防", status: "pending", wordCount: 0 },
  { id: 8, number: "8", title: "组织机构与人力资源", status: "pending", wordCount: 0 },
  { id: 9, number: "9", title: "项目实施计划", status: "pending", wordCount: 0 },
  { id: 10, number: "10", title: "投资估算与资金筹措", status: "pending", wordCount: 0 },
  { id: 11, number: "11", title: "财务评价", status: "pending", wordCount: 0 },
  { id: 12, number: "12", title: "风险分析", status: "pending", wordCount: 0 },
  { id: 13, number: "13", title: "结论与建议", status: "pending", wordCount: 0 },
];

const statusCfg: Record<string, { label: string; color: string; bg: string }> = {
  completed:  { label: "已完成", color: "text-[#5A7D5A]", bg: "bg-[#E8F0E8]" },
  generating: { label: "生成中", color: "text-[#8A8A6E]", bg: "bg-[#EDEDE0]" },
  pending:    { label: "待生成", color: "text-[#8A9E8A]", bg: "bg-[#F0F2F0]" },
};

const sampleContent = `## 第一章 总论

### 1.1 项目概况

**项目名称**：智能制造产业园建设项目

**建设单位**：XX科技有限公司

**建设地点**：江苏省南京市江宁经济技术开发区

**建设性质**：新建

**建设规模**：项目总用地面积50亩，总建筑面积30000平方米，主要建设内容包括智能制造车间、研发中心、仓储物流中心及配套附属设施。

**建设周期**：18个月

**总投资及资金来源**：项目总投资估算为5000万元，其中建设投资4200万元，流动资金800万元。资金来源为企业自筹2000万元，申请银行贷款3000万元。

### 1.2 编制依据

1. 《国务院关于促进开发区改革和创新发展的若干意见》（国办发〔2017〕7号）
2. 《江苏省国民经济和社会发展第十四个五年规划和2035年远景目标纲要》
3. 《产业结构调整指导目录（2024年本）》
4. 《建设项目经济评价方法与参数》（第三版）

### 1.3 主要结论

项目建设符合国家产业政策导向和地方经济发展规划，选址合理，技术方案可行，经济效益良好，具有较强的抗风险能力。项目建成后，预计年新增产值8000万元，年利润1200万元，投资回收期5.2年，内部收益率18.5%，财务净现值（ic=10%）为2856万元。建议尽快组织实施。
`;

export default function ProjectEditorPage() {
  const { id } = useParams<{ id: string }>();
  const [activeChapter, setActiveChapter] = useState(1);
  const [generating, setGenerating] = useState(false);
  const [content, setContent] = useState(sampleContent);

  const ch = chapters.find(c => c.id === activeChapter);
  const totalWords = chapters.filter(c => c.wordCount > 0).reduce((s, c) => s + c.wordCount, 0);
  const completed = chapters.filter(c => c.status === "completed").length;
  const progress = Math.round((completed / chapters.length) * 100);

  return (
    <div className="space-y-4">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to="/engineering">
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0 text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg">
              <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
              <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Editor</span>
            </div>
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] font-semibold text-[#2A302A] tracking-wide">智能制造产业园建设项目</h2>
              <Badge variant="outline" className="text-[9px] px-1.5 py-0 border-[#D8E0D8] text-[#7A8A7A] font-normal rounded">可研报告</Badge>
            </div>
            <p className="text-[10px] text-[#8A9E8A] mt-0.5">
              {"\u5DF2\u5B8C\u6210 "}{completed}/{chapters.length}{"\u7AE0 \u00B7 \u603B\u5B57\u6570 "}{totalWords.toLocaleString()}{"\u5B57 \u00B7 \u8FDB\u5EA6 "}{progress}%
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link to={`/engineering/${id}/finance`}>
            <Button variant="outline" size="sm" className="rounded-lg h-8 text-[11px] border-[#D8E0D8] text-[#5A7D5A] hover:bg-[#E8F0E8]">{"\u8D22\u52A1\u6D4B\u7B97"}</Button>
          </Link>
          <Button variant="outline" size="sm" className="rounded-lg h-8 text-[11px] border-[#D8E0D8] text-[#5A7D5A] hover:bg-[#E8F0E8]">
            <Download className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />{"\u5BFC\u51FA"}
          </Button>
          <Button size="sm" className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-8 text-[11px] px-4">
            <Send className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />{"\u63D0\u4EA4\u5BA1\u6838"}
          </Button>
        </div>
      </div>

      {/* 进度条 */}
      <div className="w-full h-1 bg-[#EDF2ED] rounded-full overflow-hidden">
        <div className="h-full bg-[#5A7D5A] rounded-full transition-all duration-700" style={{ width: `${progress}%` }} />
      </div>

      {/* 主体 */}
      <div className="grid grid-cols-1 lg:grid-cols-[260px_1fr] gap-4">
        {/* 章节列表 */}
        <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden h-fit">
          <CardHeader className="pb-2 pt-4 px-4"><CardTitle className="text-[12px] font-semibold text-[#2A302A] tracking-wide">{"\u7AE0\u8282\u5217\u8868"}</CardTitle></CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-[#F0F2F0]">
              {chapters.map((chapter) => {
                const s = statusCfg[chapter.status];
                return (
                  <button key={chapter.id} onClick={() => setActiveChapter(chapter.id)}
                    className={`w-full flex items-center gap-2.5 px-4 py-2.5 text-left transition-all ${
                      activeChapter === chapter.id ? "bg-[#F5F8F5] border-l-2 border-l-[#5A7D5A]" : "hover:bg-[#FAFBFA] border-l-2 border-l-transparent"
                    }`}>
                    <span className="text-[11px] text-[#A0B0A0] w-5">{chapter.number}</span>
                    <span className="text-[11px] text-[#2A302A] flex-1 truncate">{chapter.title}</span>
                    <span className={`text-[9px] px-1.5 py-0.5 rounded font-medium ${s.bg} ${s.color}`}>{s.label}</span>
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* 编辑器 */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="text-[13px] font-semibold text-[#2A302A]">{ch?.number}. {ch?.title}</h3>
              {ch?.wordCount ? <span className="text-[10px] text-[#8A9E8A]">({ch.wordCount}字)</span> : null}
            </div>
            <div className="flex items-center gap-1.5">
              {ch?.status === "pending" && (
                <Button size="sm" className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-8 text-[11px] px-3" onClick={() => setGenerating(true)} disabled={generating}>
                  {generating ? <><Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" strokeWidth={1.6} />{"\u751F\u6210\u4E2D..."}</> : <><Sparkles className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />AI生成</>}
                </Button>
              )}
              {ch?.status === "completed" && (
                <>
                  <Button size="sm" variant="outline" className="rounded-lg h-8 text-[11px] border-[#D8E0D8] text-[#5A7D5A] hover:bg-[#E8F0E8]" onClick={() => setGenerating(true)} disabled={generating}>
                    <RefreshCw className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />{"\u91CD\u65B0\u751F\u6210"}
                  </Button>
                  <Button size="sm" variant="outline" className="rounded-lg h-8 text-[11px] border-[#D8E0D8] text-[#5A7D5A] hover:bg-[#E8F0E8]">
                    <Save className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} />{"\u4FDD\u5B58"}
                  </Button>
                </>
              )}
            </div>
          </div>

          <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
            <CardContent className="p-0">
              <textarea className="w-full h-[calc(100vh-360px)] min-h-[400px] p-6 text-[13px] leading-[1.8] text-[#3A403A] resize-none focus:outline-none font-mono bg-white"
                value={content} onChange={e => setContent(e.target.value)} spellCheck={false} />
            </CardContent>
          </Card>

          <Card className="bg-[#F5F8F5] border-[#D8E4D8] rounded-xl overflow-hidden">
            <CardContent className="p-3.5">
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#7A9E7A] flex-shrink-0 mt-0.5" strokeWidth={1.8} />
                <div>
                  <p className="text-[11px] font-medium text-[#3D5A3D]">AI内容提示</p>
                  <p className="text-[10px] text-[#6E8E6E] mt-1 leading-relaxed">
                    {"\u6240\u6709AI\u751F\u6210\u5185\u5BB9\u5747\u5EFA\u8BAE\u4E13\u5BB6\u5BA1\u6838\u540E\u5BF9\u5916\u62A5\u9001\u3002\u5F53\u524D\u7AE0\u8282\u5DF2\u901A\u8FC7\u5408\u89C4\u6821\u9A8C\uFF0c\u672A\u53D1\u73B0\u653F\u7B56\u51B2\u7A81\u3002"}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

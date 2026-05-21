import { useState } from "react";
import { useParams, Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft, Calculator, TrendingUp, Download,
  RefreshCw, DollarSign, Percent, Leaf,
} from "lucide-react";

interface FinanceParams {
  totalInvestment: number; constructionInvestment: number;
  equipmentInvestment: number; otherInvestment: number;
  workingCapital: number; selfFundRatio: number;
  loanRatio: number; loanInterestRate: number;
  loanTerm: number; annualRevenue: number;
  annualCost: number; annualTax: number;
  depreciationPeriod: number; residualRate: number;
}

const defaultParams: FinanceParams = {
  totalInvestment: 5000, constructionInvestment: 2500,
  equipmentInvestment: 1500, otherInvestment: 500,
  workingCapital: 500, selfFundRatio: 20,
  loanRatio: 80, loanInterestRate: 4.35,
  loanTerm: 10, annualRevenue: 8000,
  annualCost: 5600, annualTax: 480,
  depreciationPeriod: 20, residualRate: 5,
};

function calculateIRR(cfs: number[]): number {
  let g = 0.1;
  for (let i = 0; i < 100; i++) {
    let npv = 0, dnpv = 0;
    for (let t = 0; t < cfs.length; t++) {
      const f = Math.pow(1 + g, t);
      npv += cfs[t] / f; dnpv -= t * cfs[t] / (f * (1 + g));
    }
    if (Math.abs(npv) < 0.0001) return g;
    g -= npv / dnpv;
  }
  return g;
}
function calculateNPV(cfs: number[], r: number) {
  return cfs.reduce((s, c, t) => s + c / Math.pow(1 + r, t), 0);
}

export default function FinancePage() {
  const { id } = useParams<{ id: string }>();
  const [params, setParams] = useState<FinanceParams>(defaultParams);
  const [calculated, setCalculated] = useState(false);

  const u = (f: keyof FinanceParams, v: number) => setParams(p => ({ ...p, [f]: v }));

  const calc = () => {
    const { totalInvestment, selfFundRatio, loanInterestRate, loanTerm, annualRevenue, annualCost, annualTax, depreciationPeriod, residualRate } = params;
    const selfFund = totalInvestment * (selfFundRatio / 100);
    const loanAmt = totalInvestment * ((100 - selfFundRatio) / 100);
    const depBase = (params.constructionInvestment + params.equipmentInvestment + params.otherInvestment) * (1 - residualRate / 100);
    const annDep = depBase / depreciationPeriod;
    const annPrin = loanAmt / loanTerm;

    const cfs: number[] = [-selfFund];
    const yearly = []; let cum = -selfFund;
    for (let y = 1; y <= 20; y++) {
      const rev = y <= 2 ? annualRevenue * 0.7 : y <= 3 ? annualRevenue * 0.85 : annualRevenue;
      const cost = y <= 2 ? annualCost * 0.7 : y <= 3 ? annualCost * 0.85 : annualCost;
      const tax = y <= 2 ? annualTax * 0.5 : y <= 5 ? annualTax * 0.7 : annualTax;
      const int = y <= loanTerm ? loanAmt * (1 - (y - 1) / loanTerm) * (loanInterestRate / 100) : 0;
      const prin = y <= loanTerm ? annPrin : 0;
      const prof = rev - cost - tax - annDep - int;
      const nf = prof + annDep - prin; cum += nf;
      yearly.push({ year: y, revenue: rev, cost, tax, depreciation: annDep, interest: int, profit: prof, netFlow: nf, cumulativeFlow: cum });
      cfs.push(nf);
    }
    const irr = calculateIRR(cfs);
    const npv = calculateNPV(cfs, 0.10);
    let pp = 0; let c2 = -selfFund;
    for (let y = 1; y <= yearly.length; y++) { c2 += yearly[y - 1].netFlow; if (c2 >= 0) { const p = c2 - yearly[y - 1].netFlow; pp = y - 1 + Math.abs(p) / yearly[y - 1].netFlow; break; } }
    const roi = (yearly.slice(5, 10).reduce((s, d) => s + d.profit, 0) / 5) / totalInvestment * 100;
    return { irr, npv, paybackPeriod: pp, roi, yearly };
  };

  const results = calculated ? calc() : null;

  const indCards = results ? [
    { label: "内部收益率(IRR)", value: `${(results.irr * 100).toFixed(2)}%`, icon: TrendingUp, ok: results.irr > 0.1 },
    { label: "净现值(NPV)", value: `${(results.npv / 10000).toFixed(2)}万元`, icon: DollarSign, ok: results.npv > 0 },
    { label: "投资回收期", value: `${results.paybackPeriod.toFixed(1)}年`, icon: Calculator, ok: results.paybackPeriod < 8 },
    { label: "总投资收益率", value: `${results.roi.toFixed(2)}%`, icon: Percent, ok: results.roi > 8 },
  ] : [];

  return (
    <div className="space-y-6">
      {/* 头部 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link to={`/engineering/${id}`}>
            <Button variant="ghost" size="sm" className="w-8 h-8 p-0 text-[#8A9E8A] hover:text-[#5A7D5A] hover:bg-[#E8F0E8] rounded-lg">
              <ArrowLeft className="w-4 h-4" strokeWidth={1.6} />
            </Button>
          </Link>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <Leaf className="w-3.5 h-3.5 text-[#7A9E7A]" strokeWidth={1.8} />
              <span className="text-[11px] text-[#8A9E8A] tracking-[0.15em] uppercase">Financial</span>
            </div>
            <h2 className="text-[18px] font-semibold text-[#2A302A] tracking-wide">{"\u8D22\u52A1\u6D4B\u7B97"}</h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setCalculated(false)} className="rounded-lg h-8 text-[11px] border-[#D8E0D8] text-[#5A7D5A] hover:bg-[#E8F0E8]">
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} /> 重新计算
          </Button>
          {results && (
            <Button size="sm" className="bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-8 text-[11px]">
              <Download className="w-3.5 h-3.5 mr-1.5" strokeWidth={1.6} /> 导出报表
            </Button>
          )}
        </div>
      </div>

      {/* 核心指标 */}
      {results && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {indCards.map((c) => (
            <Card key={c.label} className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-2">
                  <div className={`w-8 h-8 rounded-lg ${c.ok ? "bg-[#E8F0E8]" : "bg-[#FCF5F5]"} flex items-center justify-center`}>
                    <c.icon className={`w-4 h-4 ${c.ok ? "text-[#5A7D5A]" : "text-[#C47D7D]"}`} strokeWidth={1.6} />
                  </div>
                </div>
                <p className="text-[20px] font-semibold text-[#2A302A] tracking-tight">{c.value}</p>
                <p className="text-[11px] text-[#8A9E8A] mt-0.5">{c.label}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_1fr] gap-6">
        {/* 参数输入 */}
        <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u6295\u8D44\u53C2\u6570"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 px-5 pb-5">
            <div className="grid grid-cols-2 gap-4">
              {[
                ["总投资(万元)", "totalInvestment"], ["建设投资(万元)", "constructionInvestment"],
                ["设备投资(万元)", "equipmentInvestment"], ["其他投资(万元)", "otherInvestment"],
                ["流动资金(万元)", "workingCapital"], ["自有资金比例(%)", "selfFundRatio"],
              ].map(([label, field]) => (
                <div key={field} className="space-y-1.5">
                  <Label className="text-[11px] text-[#6A7A6A] font-medium">{label}</Label>
                  <Input type="number" value={params[field as keyof FinanceParams]} onChange={(e) => u(field as keyof FinanceParams, Number(e.target.value))}
                    className="h-8 bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] focus:ring-[#7A9E7A]/20 focus:border-[#7A9E7A]" />
                </div>
              ))}
            </div>
            <div className="border-t border-[#E8EDE8] pt-4">
              <p className="text-[11px] font-medium text-[#6A7A6A] mb-3">{"\u8D44\u91D1\u7B79\u63AA"}</p>
              <div className="grid grid-cols-2 gap-4">
                {[["贷款利率(%)", "loanInterestRate"], ["贷款期限(年)", "loanTerm"]].map(([label, field]) => (
                  <div key={field} className="space-y-1.5">
                    <Label className="text-[11px] text-[#6A7A6A] font-medium">{label}</Label>
                    <Input type="number" step={field === "loanInterestRate" ? 0.01 : 1} value={params[field as keyof FinanceParams]} onChange={(e) => u(field as keyof FinanceParams, Number(e.target.value))}
                      className="h-8 bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] focus:ring-[#7A9E7A]/20 focus:border-[#7A9E7A]" />
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-[#E8EDE8] pt-4">
              <p className="text-[11px] font-medium text-[#6A7A6A] mb-3">{"\u6536\u5165\u6210\u672C\u53C2\u6570"}</p>
              <div className="grid grid-cols-3 gap-4">
                {[["年收入(万元)", "annualRevenue"], ["年成本(万元)", "annualCost"], ["年税金(万元)", "annualTax"]].map(([label, field]) => (
                  <div key={field} className="space-y-1.5">
                    <Label className="text-[11px] text-[#6A7A6A] font-medium">{label}</Label>
                    <Input type="number" value={params[field as keyof FinanceParams]} onChange={(e) => u(field as keyof FinanceParams, Number(e.target.value))}
                      className="h-8 bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] focus:ring-[#7A9E7A]/20 focus:border-[#7A9E7A]" />
                  </div>
                ))}
              </div>
            </div>
            <div className="border-t border-[#E8EDE8] pt-4">
              <p className="text-[11px] font-medium text-[#6A7A6A] mb-3">{"\u6298\u65E7\u53C2\u6570"}</p>
              <div className="grid grid-cols-2 gap-4">
                {[["折旧年限(年)", "depreciationPeriod"], ["残值率(%)", "residualRate"]].map(([label, field]) => (
                  <div key={field} className="space-y-1.5">
                    <Label className="text-[11px] text-[#6A7A6A] font-medium">{label}</Label>
                    <Input type="number" value={params[field as keyof FinanceParams]} onChange={(e) => u(field as keyof FinanceParams, Number(e.target.value))}
                      className="h-8 bg-[#F8FAF8] border-[#D8E0D8] rounded-lg text-[12px] focus:ring-[#7A9E7A]/20 focus:border-[#7A9E7A]" />
                  </div>
                ))}
              </div>
            </div>
            <Button onClick={() => setCalculated(true)} className="w-full bg-[#5A7D5A] hover:bg-[#4A6D4A] rounded-lg h-9 text-[12px] tracking-wide">
              <Calculator className="w-3.5 h-3.5 mr-2" strokeWidth={1.6} /> 开始测算
            </Button>
          </CardContent>
        </Card>

        {/* 现金流量表 */}
        <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u73B0\u91D1\u6D41\u91CF\u8868"}</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-[#F5F7F5] border-b border-[#E8EDE8]">
                    {["年份", "收入", "成本", "税金", "折旧", "利息", "利润", "净现金流"].map(h => (
                      <th key={h} className="px-3 py-2 text-right text-[10px] font-medium text-[#7A8A7A] first:text-left">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2F0]">
                  {results?.yearly.slice(0, 12).map(row => (
                    <tr key={row.year} className="hover:bg-[#FAFBFA] transition-colors">
                      <td className="px-3 py-2 font-medium text-[#2A302A]">{row.year}</td>
                      <td className="px-3 py-2 text-right text-[#4A504A]">{(row.revenue / 10000).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right text-[#4A504A]">{(row.cost / 10000).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right text-[#4A504A]">{(row.tax / 10000).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right text-[#4A504A]">{(row.depreciation / 10000).toFixed(2)}</td>
                      <td className="px-3 py-2 text-right text-[#4A504A]">{(row.interest / 10000).toFixed(2)}</td>
                      <td className={`px-3 py-2 text-right font-medium ${row.profit >= 0 ? "text-[#5A7D5A]" : "text-[#C47D7D]"}`}>{(row.profit / 10000).toFixed(2)}</td>
                      <td className={`px-3 py-2 text-right font-semibold ${row.netFlow >= 0 ? "text-[#5A7D5A]" : "text-[#C47D7D]"}`}>{(row.netFlow / 10000).toFixed(2)}</td>
                    </tr>
                  )) || (
                    <tr><td colSpan={8} className="px-3 py-10 text-center text-[#B0C0B0]">{"\u70B9\u51FB\u5F00\u59CB\u6D4B\u7B97\u67E5\u770B\u7ED3\u679C"}</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 敏感性分析 */}
      {results && (
        <Card className="bg-white border-[#E0E6E0] rounded-xl overflow-hidden">
          <CardHeader className="pb-3 pt-5 px-5">
            <CardTitle className="text-[13px] font-semibold text-[#2A302A] tracking-wide">{"\u654F\u611F\u6027\u5206\u6790"}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-[11px]">
                <thead>
                  <tr className="bg-[#F5F7F5] border-b border-[#E8EDE8]">
                    {["变动因素", "-20%", "-10%", "0%", "+10%", "+20%"].map(h => (
                      <th key={h} className={`px-3 py-2 text-right text-[10px] font-medium text-[#7A8A7A] ${h === "变动因素" ? "text-left" : ""}`}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F2F0]">
                  {[
                    { name: "投资额", m: 1.15 },
                    { name: "年收入", m: 0.82 },
                    { name: "经营成本", m: 1.12 },
                  ].map((row) => {
                    const irr0 = results.irr * 100;
                    const vals = [
                      (irr0 * row.m).toFixed(2),
                      (irr0 * (1 + (row.m - 1) * 0.5)).toFixed(2),
                      irr0.toFixed(2),
                      (irr0 * (1 - (row.m - 1) * 0.5)).toFixed(2),
                      (irr0 * (2 - row.m)).toFixed(2),
                    ];
                    return (
                      <tr key={row.name} className="hover:bg-[#FAFBFA]">
                        <td className="px-3 py-2 font-medium text-[#2A302A]">{row.name}</td>
                        {vals.map((v, i) => (
                          <td key={i} className={`px-3 py-2 text-right font-medium ${Number(v) >= 10 ? "text-[#5A7D5A]" : Number(v) >= 8 ? "text-[#8A8A6E]" : "text-[#C47D7D]"}`}>{v}%</td>
                        ))}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex items-center gap-5 text-[10px] text-[#8A9E8A]">
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#5A7D5A]" /> IRR≥10% 可行</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#8A8A6E]" /> 8%≤IRR{"<"}10% 临界</span>
              <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#C47D7D]" /> IRR{"<"}8% 不可行</span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

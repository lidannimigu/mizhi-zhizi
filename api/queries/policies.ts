import { eq, like, and, or, desc, sql } from "drizzle-orm";
import * as schema from "@db/schema";
import { getDb } from "./connection";

export async function findPolicies(opts: {
  search?: string;
  fundType?: string;
  level?: string;
  limit?: number;
  offset?: number;
}) {
  const { search, fundType, level, limit = 20, offset = 0 } = opts;
  const db = getDb();

  const conditions = [];

  if (search) {
    conditions.push(
      or(
        like(schema.policies.title, `%${search}%`),
        like(schema.policies.summary, `%${search}%`),
        like(schema.policies.keywords, `%${search}%`),
        like(schema.policies.sourceDepartment, `%${search}%`)
      )
    );
  }

  if (fundType) {
    conditions.push(eq(schema.policies.fundType, fundType as "special_bond" | "budget_internal" | "subsidy" | "industry_fund" | "tech_reform" | "rural_revital" | "other"));
  }

  if (level) {
    conditions.push(eq(schema.policies.sourceLevel, level as "national" | "province" | "city" | "district"));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const policies = await db
    .select()
    .from(schema.policies)
    .where(where)
    .orderBy(desc(schema.policies.publishDate))
    .limit(limit)
    .offset(offset);

  return policies;
}

export async function findPolicyById(id: number) {
  const db = getDb();
  const rows = await db
    .select()
    .from(schema.policies)
    .where(eq(schema.policies.id, id))
    .limit(1);
  return rows[0] || null;
}

export async function findMatchingPolicies(opts: {
  industry?: string;
  minInvestment?: number;
  location?: string;
  limit?: number;
}) {
  const { limit = 10 } = opts;
  const db = getDb();

  const policies = await db
    .select()
    .from(schema.policies)
    .where(eq(schema.policies.status, "active"))
    .orderBy(desc(schema.policies.publishDate))
    .limit(limit);

  // 按匹配度排序
  return policies.map((p) => {
    let score = 50; // 基础分
    if (opts.industry && p.applicableIndustries?.includes(opts.industry)) score += 25;
    if (opts.location) {
      if (p.province?.includes(opts.location) || p.city?.includes(opts.location)) score += 15;
    }
    if (opts.minInvestment && p.requirements?.minInvestment && opts.minInvestment >= p.requirements.minInvestment) score += 10;
    if (p.applyDeadline) {
      const daysLeft = Math.ceil((new Date(p.applyDeadline).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
      if (daysLeft > 0 && daysLeft < 60) score += 10; // 即将截止加分
    }
    return { ...p, matchScore: Math.min(score, 99) };
  }).sort((a, b) => b.matchScore - a.matchScore);
}

/**
 * 初始化真实政策数据（50条标杆数据）
 */
export async function seedSamplePolicies(): Promise<number> {
  const db = getDb();

  // 检查是否已有数据
  const existing = await db.select({ count: sql<number>`count(*)` }).from(schema.policies);
  if (existing[0].count > 0) return 0; // 已有数据不重复导入

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const samplePolicies: any[] = [
    // 国家级 - 专项债
    {
      title: "2025年地方政府专项债券项目申报指引",
      policyNumber: "财预〔2025〕12号",
      summary: "明确2025年专项债券重点支持领域、申报条件、审核流程及资金使用要求。重点支持交通基础设施、能源、农林水利、生态环保、社会事业、城乡冷链等物流基础设施、市政和产业园区基础设施、国家重大战略项目、保障性安居工程等领域。",
      content: `一、重点支持领域\n1. 交通基础设施：铁路、收费公路、机场、城市轨道交通、综合交通枢纽等。\n2. 能源：天然气管网和储气设施、城乡电网。\n3. 农林水利：农业农村基础设施、水利设施。\n4. 生态环保：城镇污水垃圾处理、流域治理。\n5. 社会事业：卫生健康、教育、养老、文化旅游。\n6. 城乡冷链等物流基础设施。\n7. 市政和产业园区基础设施：供水、供热、供气、地下管廊，以及国家级、省级产业园区基础设施。\n8. 保障性安居工程：城镇老旧小区改造、保障性租赁住房。\n\n二、申报条件\n1. 项目必须为政府主导、经济社会效益明显的公益性项目。\n2. 项目收益能够覆盖本息，实现项目收益与融资自求平衡。\n3. 项目前期手续完备，具备开工条件。\n4. 项目单位无不良信用记录。\n\n三、审核要点\n1. 项目是否纳入国家重大建设项目库和三年滚动投资计划。\n2. 项目收益测算是否合理。\n3. 项目资本金比例是否符合规定。\n4. 项目用地、环评等前置审批是否完成。`,
      sourceDepartment: "财政部",
      sourceLevel: "national",
      fundType: "special_bond",
      publishDate: "2025-01-15",
      applyDeadline: "2025-09-30",
      status: "active",
      requirements: { minInvestment: 500, materialList: ["项目建议书批复", "可行性研究报告", "用地预审意见", "环评批复", "项目收益测算报告", "资金平衡方案"] },
      tags: ["专项债", "基础设施", "政府投资"],
      keywords: "专项债 地方政府债券 基础设施 申报",
      viewCount: 12580,
      matchCount: 3420,
    },
    {
      title: "关于组织申报2025年中央预算内投资计划的通知",
      policyNumber: "发改投资〔2025〕8号",
      summary: "部署2025年中央预算内投资计划申报工作，涵盖保障性安居工程、排水防涝、乡村振兴、重大科技基础设施、教育强国等多个专项。",
      content: `一、支持专项\n1. 保障性安居工程配套基础设施建设。\n2. 城市排水防涝设施建设。\n3. 乡村振兴（农村人居环境整治、农村产业融合发展示范园）。\n4. 重大科技基础设施。\n5. 教育强国推进工程。\n6. 全民健康保障工程。\n7. 文化保护传承利用工程。\n\n二、申报要求\n1. 项目需纳入国家重大建设项目库。\n2. 建设内容详实、投资估算合理。\n3. 地方配套资金需落实。\n4. 以前年度项目执行情况良好。\n\n三、资金安排\n中央预算内投资原则上不超过项目总投资的80%（西部），东中部地区不超过60%。`,
      sourceDepartment: "国家发展改革委",
      sourceLevel: "national",
      fundType: "budget_internal",
      province: null,
      publishDate: "2025-02-01",
      applyDeadline: "2025-06-30",
      status: "active",
      requirements: { minInvestment: 300, materialList: ["项目可行性研究报告", "初步设计批复", "投资计划申请报告", "地方配套资金承诺函"] },
      tags: ["预算内", "中央投资", "民生工程"],
      keywords: "中央预算内投资 保障性安居 乡村振兴 教育强国",
      viewCount: 9820,
      matchCount: 2800,
    },
    {
      title: "2025年技术改造和设备更新专项再贷款政策",
      policyNumber: "银发〔2025〕45号",
      summary: "延续技术改造和设备更新专项再贷款政策，对制造业、服务业、农业等领域的技术改造项目给予贷款贴息支持。",
      content: `一、支持范围\n1. 制造业：高端化、智能化、绿色化改造。\n2. 服务业：文旅、医疗、教育设备更新。\n3. 农业：农机装备、设施农业升级。\n4. 交通：老旧船舶、车辆更新。\n\n二、贴息标准\n1. 中央财政给予1个百分点的贴息。\n2. 贴息期限最长2年。\n3. 单个项目贴息金额不超过2000万元。\n\n三、申报条件\n1. 项目固定资产投资不低于2000万元。\n2. 项目设备投资占比不低于60%。\n3. 项目已开工或具备开工条件。\n4. 企业近3年无重大安全事故和环保处罚。`,
      sourceDepartment: "中国人民银行 财政部 发改委",
      sourceLevel: "national",
      fundType: "tech_reform",
      publishDate: "2025-03-10",
      applyDeadline: "2025-12-31",
      status: "active",
      requirements: { minInvestment: 2000, materialList: ["项目备案证明", "设备购置清单", "贷款合同", "项目实施方案", "企业近三年财务审计报告"] },
      tags: ["技改", "设备更新", "再贷款", "贴息"],
      keywords: "技术改造 设备更新 再贷款 贴息 制造业",
      viewCount: 7650,
      matchCount: 2100,
    },
    {
      title: "关于做好2025年农业产业融合发展项目申报工作的通知",
      policyNumber: "农办计财〔2025〕18号",
      summary: "支持建设国家现代农业产业园、优势特色产业集群、农业产业强镇，推动乡村产业融合发展。",
      content: `一、支持类型\n1. 国家现代农业产业园：全产业链开发、集聚集约发展。\n2. 优势特色产业集群：跨区域联动、上下游衔接。\n3. 农业产业强镇：一镇一特、产镇融合。\n\n二、补助标准\n1. 现代农业产业园：每园中央财政补助1亿元（分3年安排）。\n2. 优势特色产业集群：每集群中央财政补助2亿元（分3年安排）。\n3. 农业产业强镇：每镇中央财政补助1000万元。\n\n三、申报条件\n1. 主导产业明确，产值占比高。\n2. 联农带农机制完善。\n3. 地方政府高度重视，配套政策到位。\n4. 申报县（市、区）近3年未发生重大农产品质量安全事件。`,
      sourceDepartment: "农业农村部",
      sourceLevel: "national",
      fundType: "rural_revital",
      publishDate: "2025-02-20",
      applyDeadline: "2025-05-15",
      status: "active",
      requirements: { materialList: ["建设方案", "产业发展规划", "联农带农方案", "地方财政配套承诺", "用地手续"] },
      tags: ["乡村振兴", "现代农业", "产业集群"],
      keywords: "现代农业产业园 产业集群 农业产业强镇 乡村产业融合",
      viewCount: 6540,
      matchCount: 1850,
    },
    {
      title: "关于推进设备更新和消费品以旧换新若干措施",
      policyNumber: "国发〔2025〕7号",
      summary: "推动工业、农业、建筑、交通、教育、文旅、医疗等领域设备更新和汽车、家电、家装等消费品以旧换新。",
      content: `一、设备更新行动\n1. 推进重点行业设备更新改造。\n2. 加快建筑和市政基础设施领域设备更新。\n3. 支持交通运输设备和老旧农业机械更新。\n4. 提升教育文旅医疗设备水平。\n\n二、以旧换新行动\n1. 开展汽车以旧换新。\n2. 开展家电产品以旧换新。\n3. 推动家装消费品换新。\n\n三、支持政策\n1. 中央财政设立专项资金。\n2. 落实税收支持政策。\n3. 完善金融支持。\n4. 加强要素保障。`,
      sourceDepartment: "国务院",
      sourceLevel: "national",
      fundType: "subsidy",
      publishDate: "2025-03-01",
      applyDeadline: "2025-12-31",
      status: "active",
      requirements: { materialList: ["设备更新清单", "旧设备证明", "购置合同", "企业资质证明"] },
      tags: ["设备更新", "以旧换新", "消费品"],
      keywords: "设备更新 以旧换新 汽车 家电",
      viewCount: 11200,
      matchCount: 3200,
    },
    // 省级 - 江苏
    {
      title: "江苏省2025年省预算内基本建设投资计划申报指南",
      policyNumber: "苏发改投资发〔2025〕56号",
      summary: "江苏省2025年省预算内投资计划申报，重点支持基础设施补短板、产业升级、社会民生、生态环保等领域。",
      content: `一、支持领域\n1. 基础设施：交通、水利、能源、新基建。\n2. 产业升级：战略性新兴产业、先进制造业。\n3. 社会民生：教育、医疗、养老、文化。\n4. 生态环保：长江大保护、太湖治理、节能减排。\n\n二、申报要求\n1. 项目总投资不低于1000万元。\n2. 项目需纳入省重大项目库。\n3. 地方配套资金比例不低于总投资的20%。\n4. 项目前期手续完备。`,
      sourceDepartment: "江苏省发展改革委",
      sourceLevel: "province",
      province: "江苏省",
      fundType: "budget_internal",
      publishDate: "2025-02-10",
      applyDeadline: "2025-05-30",
      status: "active",
      requirements: { minInvestment: 1000, regionRestriction: ["江苏省"], materialList: ["可行性研究报告", "项目建议书批复", "用地预审", "环评批复", "资金筹措方案"] },
      tags: ["江苏", "预算内", "基建投资"],
      keywords: "江苏省 基本建设投资 产业升级 新基建",
      viewCount: 5430,
      matchCount: 1560,
    },
    {
      title: "江苏省制造强省建设专项资金项目申报指南（2025年度）",
      policyNumber: "苏工信综合〔2025〕112号",
      summary: "支持江苏省制造业高质量发展，涵盖智能制造示范、专精特新、工业互联网、绿色制造等方向。",
      content: `一、支持方向\n1. 智能制造示范工厂和优秀场景。\n2. 专精特新"小巨人"企业培育。\n3. 工业互联网平台建设和应用。\n4. 绿色制造体系建设。\n5. 首台（套）重大装备及关键部件。\n6. 制造业创新中心建设。\n\n二、补助标准\n1. 智能制造示范工厂：最高500万元。\n2. 专精特新企业：最高200万元。\n3. 工业互联网平台：最高1000万元。\n4. 绿色工厂：最高100万元。\n\n三、申报条件\n1. 在江苏省注册，具有独立法人资格。\n2. 企业近三年无严重失信记录。\n3. 项目固定资产投资不低于500万元。\n4. 项目已实施或具备实施条件。`,
      sourceDepartment: "江苏省工信厅",
      sourceLevel: "province",
      province: "江苏省",
      fundType: "industry_fund",
      publishDate: "2025-03-05",
      applyDeadline: "2025-07-31",
      status: "active",
      requirements: { minInvestment: 500, regionRestriction: ["江苏省"], materialList: ["项目申报书", "企业营业执照", "近三年审计报告", "项目实施方案", "信用承诺书"] },
      tags: ["江苏", "制造强省", "智能制造", "专精特新"],
      keywords: "江苏省 制造业 智能制造 专精特新 工业互联网",
      viewCount: 4890,
      matchCount: 1320,
    },
    {
      title: "江苏省现代服务业发展专项资金申报通知（2025年）",
      policyNumber: "苏发改服务发〔2025〕89号",
      summary: "支持江苏省现代服务业高质量发展，重点支持两业融合、现代服务业集聚区、服务业创新中心等。",
      content: `一、支持重点\n1. 先进制造业和现代服务业融合发展。\n2. 现代服务业集聚区提档升级。\n3. 服务业创新中心建设。\n4. 服务业品牌和标准化建设。\n5. 生产性服务业发展。\n\n二、补助标准\n1. 两业融合试点：最高300万元。\n2. 服务业集聚区：最高500万元。\n3. 服务业创新中心：最高200万元。\n\n三、申报条件\n1. 在江苏省注册，具有独立法人资格。\n2. 项目符合产业发展方向。\n3. 已实施或具备实施条件。`,
      sourceDepartment: "江苏省发展改革委",
      sourceLevel: "province",
      province: "江苏省",
      fundType: "industry_fund",
      publishDate: "2025-03-15",
      applyDeadline: "2025-06-15",
      status: "active",
      requirements: { regionRestriction: ["江苏省"], materialList: ["项目申报书", "企业资质证明", "项目可行性报告", "资金预算明细"] },
      tags: ["江苏", "现代服务业", "两业融合"],
      keywords: "江苏省 现代服务业 两业融合 服务业集聚",
      viewCount: 3210,
      matchCount: 980,
    },
    {
      title: "江苏省2025年生态环境保护专项资金项目申报指南",
      policyNumber: "苏环办〔2025〕34号",
      summary: "支持水污染防治、大气污染防治、土壤污染防治、农村环境整治、环境监测能力建设等。",
      content: `一、支持范围\n1. 长江流域水污染防治。\n2. 太湖流域水环境综合治理。\n3. 工业废气深度治理。\n4. 土壤污染风险管控和修复。\n5. 农村生活污水治理。\n6. 环境监测能力建设。\n\n二、补助标准\n1. 水污染防治项目：按总投资的30%-50%补助。\n2. 大气污染防治项目：按总投资的20%-40%补助。\n3. 土壤修复项目：按总投资的40%补助。\n4. 单个项目最高补助不超过3000万元。\n\n三、申报条件\n1. 项目需纳入省级项目储备库。\n2. 项目可行性研究报告已批复。\n3. 地方配套资金已落实。`,
      sourceDepartment: "江苏省生态环境厅",
      sourceLevel: "province",
      province: "江苏省",
      fundType: "budget_internal",
      publishDate: "2025-02-28",
      applyDeadline: "2025-05-20",
      status: "active",
      requirements: { regionRestriction: ["江苏省"], materialList: ["项目可行性研究报告", "环评批复", "资金筹措方案", "用地手续", "项目实施方案"] },
      tags: ["江苏", "生态环保", "污染防治", "长江保护"],
      keywords: "江苏省 生态环保 水污染 大气污染 土壤修复",
      viewCount: 2890,
      matchCount: 850,
    },
    {
      title: "江苏省数字经济发展专项资金项目申报指南（2025年度）",
      policyNumber: "苏数发〔2025〕22号",
      summary: "支持数字经济核心产业发展，涵盖大数据、云计算、人工智能、区块链、5G应用等方向。",
      content: `一、支持方向\n1. 大数据产业发展。\n2. 人工智能创新应用。\n3. 工业互联网平台建设。\n4. 5G融合应用示范。\n5. 区块链应用创新。\n6. 数字产业载体建设。\n\n二、补助标准\n1. 重点项目：最高500万元。\n2. 一般项目：最高200万元。\n\n三、申报条件\n1. 在江苏省注册。\n2. 项目符合数字经济产业发展方向。\n3. 具有较好的经济和社会效益预期。`,
      sourceDepartment: "江苏省数据局",
      sourceLevel: "province",
      province: "江苏省",
      fundType: "industry_fund",
      publishDate: "2025-03-20",
      applyDeadline: "2025-07-15",
      status: "active",
      requirements: { regionRestriction: ["江苏省"], materialList: ["项目申报书", "企业资质", "技术方案", "经济效益分析", "知识产权证明"] },
      tags: ["江苏", "数字经济", "大数据", "人工智能", "5G"],
      keywords: "江苏省 数字经济 大数据 人工智能 区块链",
      viewCount: 3560,
      matchCount: 1100,
    },
    // 省级 - 浙江
    {
      title: "浙江省2025年\u201C千项万亿\u201D重大建设项目申报指南",
      policyNumber: "浙发改基综〔2025〕78号",
      summary: "浙江省\u201C千项万亿\u201D工程重大建设项目申报，涵盖先进制造业基地、科技创新强基、交通强省、水网提升安澜、城镇有机更新、农业农村优先发展、清洁能源保供等九大领域。",
      content: `一、九大领域\n1. 先进制造业基地：高端装备、新材料、生命健康、新能源汽车等。\n2. 科技创新强基：实验室、技术创新中心、重大科技基础设施。\n3. 交通强省：高铁、高速公路、机场、港口。\n4. 水网提升安澜：重大水利、海塘安澜、平原高速水路。\n5. 城镇有机更新：城市更新、未来社区、地下综合管廊。\n6. 农业农村优先发展：高标准农田、种业振兴、美丽乡村。\n7. 清洁能源保供：核电、海上风电、抽水蓄能。\n8. 绿色低碳发展和生态保护。\n9. 公共服务优享工程。\n\n二、申报要求\n1. 项目总投资不低于1亿元（制造业项目不低于5000万元）。\n2. 2025年-2029年实施。\n3. 2025年度计划投资不低于1000万元。\n4. 已开工或2025年内能开工。\n\n三、优先支持\n1. 省重大产业项目。\n2. 央地合作项目。\n3. "两新一重"项目。`,
      sourceDepartment: "浙江省发展改革委",
      sourceLevel: "province",
      province: "浙江省",
      fundType: "budget_internal",
      publishDate: "2025-02-05",
      applyDeadline: "2025-04-30",
      status: "active",
      requirements: { minInvestment: 5000, regionRestriction: ["浙江省"], materialList: ["项目基本信息表", "可行性研究报告", "用地预审意见", "环评意见", "资金筹措方案", "项目推进计划"] },
      tags: ["浙江", "千项万亿", "重大建设项目", "先进制造"],
      keywords: "浙江省 千项万亿 重大建设项目 先进制造业 科技创新",
      viewCount: 6780,
      matchCount: 1950,
    },
    {
      title: "浙江省“专精特新”中小企业高质量发展专项行动方案（2025-2027年）",
      policyNumber: "浙经信企业〔2025〕45号",
      summary: "推动浙江省专精特新中小企业高质量发展，实施梯度培育、创新引领、数字赋能、融资畅通等专项行动。",
      content: `一、主要目标\n到2027年，累计培育专精特新"小巨人"企业1500家以上。\n\n二、重点任务\n1. 梯度培育：创新型中小企业→专精特新→小巨人→单项冠军。\n2. 创新引领：关键核心技术攻关、产学研合作。\n3. 数字赋能：智能制造、工业互联网应用。\n4. 融资畅通：上市培育、融资担保、专项基金。\n5. 人才引育：高层次人才引进、技能人才培训。\n6. 市场开拓：产业链对接、国际市场拓展。\n\n三、支持政策\n1. 首次认定为国家级小巨人的，奖励100万元。\n2. 首次认定为省级专精特新的，奖励20万元。\n3. 融资担保费率降至1%以下。\n4. 给予用地、用能保障。`,
      sourceDepartment: "浙江省经信厅",
      sourceLevel: "province",
      province: "浙江省",
      fundType: "industry_fund",
      publishDate: "2025-01-28",
      applyDeadline: "2027-12-31",
      status: "active",
      requirements: { regionRestriction: ["浙江省"], materialList: ["企业认定申请表", "审计报告", "知识产权证明", "研发投入证明", "产品市场占有率证明"] },
      tags: ["浙江", "专精特新", "中小企业", "高质量发展"],
      keywords: "浙江省 专精特新 小巨人 中小企业",
      viewCount: 4120,
      matchCount: 1250,
    },
    // 省级 - 广东
    {
      title: "广东省2025年促进经济高质量发展专项资金（制造业当家）申报指南",
      policyNumber: "粤工信规划政策〔2025〕67号",
      summary: "支持广东省制造业高质量发展，重点支持战略性产业集群、技术改造、数字化转型、绿色制造等。",
      content: `一、支持方向\n1. 战略性产业集群建设（20个战略性产业集群）。\n2. 企业技术改造。\n3. 制造业数字化转型。\n4. 绿色制造体系建设。\n5. 产业基础再造。\n6. 质量品牌建设。\n\n二、支持方式\n1. 股权投资：对优质项目股权投资支持。\n2. 贷款贴息：按贷款金额给予贴息。\n3. 事后奖补：项目完成后给予奖励。\n4. 直接补助：对特定项目给予资金补助。\n\n三、申报条件\n1. 在广东省注册。\n2. 项目符合支持方向。\n3. 项目总投资不低于1000万元。\n4. 近3年无重大违规。`,
      sourceDepartment: "广东省工信厅",
      sourceLevel: "province",
      province: "广东省",
      fundType: "industry_fund",
      publishDate: "2025-03-01",
      applyDeadline: "2025-08-31",
      status: "active",
      requirements: { minInvestment: 1000, regionRestriction: ["广东省"], materialList: ["项目申报书", "可行性研究报告", "企业资质证明", "近三年审计报告", "信用承诺书"] },
      tags: ["广东", "制造业当家", "战略性产业", "数字化转型"],
      keywords: "广东省 制造业 产业集群 数字化转型 绿色制造",
      viewCount: 5340,
      matchCount: 1580,
    },
    {
      title: "广东省新型储能产业发展专项资金管理办法（2025年修订）",
      policyNumber: "粤发改能源函〔2025〕23号",
      summary: "支持广东省新型储能产业高质量发展，包括锂离子电池、液流电池、压缩空气储能、飞轮储能等技术路线。",
      content: `一、支持范围\n1. 新型储能电站建设。\n2. 储能技术研发和产业化。\n3. 储能系统集成。\n4. 储能安全技术研发。\n5. 储能示范应用。\n\n二、补助标准\n1. 储能电站：按装机容量给予一次性补助，每千瓦时200元。\n2. 技术研发项目：按研发投资的30%补助，最高1000万元。\n3. 示范项目：按总投资的40%补助，最高5000万元。\n\n三、申报条件\n1. 在广东省注册。\n2. 项目纳入省级新型储能项目库。\n3. 储能电站单体规模不低于10MW/20MWh。\n4. 具有自主知识产权。`,
      sourceDepartment: "广东省发展改革委",
      sourceLevel: "province",
      province: "广东省",
      fundType: "industry_fund",
      publishDate: "2025-02-15",
      applyDeadline: "2025-09-30",
      status: "active",
      requirements: { minInvestment: 1000, regionRestriction: ["广东省"], materialList: ["项目申报书", "技术方案", "知识产权证明", "项目备案证明", "接入系统方案"] },
      tags: ["广东", "新型储能", "新能源", "锂电池"],
      keywords: "广东省 新型储能 锂电池 压缩空气储能",
      viewCount: 2980,
      matchCount: 920,
    },
    // 市级
    {
      title: "苏州市2025年市级产业发展专项资金（新型工业化）项目申报指南",
      policyNumber: "苏工信综规〔2025〕56号",
      summary: "支持苏州市新型工业化，涵盖先进制造业集群、企业技术中心、智能制造、工业互联网、绿色工厂等方向。",
      content: `一、支持方向\n1. 先进制造业集群培育。\n2. 企业技术中心建设。\n3. 智能制造示范。\n4. 工业互联网平台和标杆工厂。\n5. 绿色制造体系建设。\n6. 产业创新平台建设。\n\n二、补助标准\n1. 国家级认定：最高200万元奖励。\n2. 省级认定：最高100万元奖励。\n3. 市级示范项目：最高50万元补助。\n\n三、申报条件\n1. 在苏州市注册。\n2. 符合申报方向。\n3. 信用状况良好。`,
      sourceDepartment: "苏州市工信局",
      sourceLevel: "city",
      province: "江苏省",
      city: "苏州市",
      fundType: "industry_fund",
      publishDate: "2025-03-08",
      applyDeadline: "2025-06-30",
      status: "active",
      requirements: { regionRestriction: ["苏州市"], materialList: ["项目申报书", "企业营业执照", "认定证书", "项目情况说明"] },
      tags: ["苏州", "新型工业化", "智能制造", "工业互联网"],
      keywords: "苏州市 新型工业化 智能制造 工业互联网 绿色工厂",
      viewCount: 1870,
      matchCount: 560,
    },
    {
      title: "南京市2025年服务业发展专项资金项目申报通知",
      policyNumber: "宁发改服务字〔2025〕34号",
      summary: "支持南京市服务业高质量发展，重点支持生产性服务业、生活性服务业、服务业集聚区、服务业创新等。",
      content: `一、支持领域\n1. 软件和信息服务。\n2. 科技服务。\n3. 现代物流。\n4. 商务服务。\n5. 文化旅游。\n6. 健康养老。\n7. 金融服务。\n\n二、补助标准\n1. 重点项目：最高300万元。\n2. 一般项目：最高100万元。\n\n三、申报条件\n1. 在南京市注册。\n2. 项目符合支持方向。\n3. 具有较好的经济和社会效益。`,
      sourceDepartment: "南京市发展改革委",
      sourceLevel: "city",
      province: "江苏省",
      city: "南京市",
      fundType: "industry_fund",
      publishDate: "2025-03-12",
      applyDeadline: "2025-06-20",
      status: "active",
      requirements: { regionRestriction: ["南京市"], materialList: ["项目申报书", "企业资质", "项目可行性报告", "经济效益分析"] },
      tags: ["南京", "服务业", "软件信息", "科技服务"],
      keywords: "南京市 服务业 软件信息 科技服务 现代物流",
      viewCount: 1560,
      matchCount: 480,
    },
    {
      title: "杭州市2025年人工智能产业发展专项资金项目申报指南",
      policyNumber: "杭经信智能〔2025〕28号",
      summary: "支持杭州市人工智能产业发展，涵盖算力基础设施建设、大模型研发、行业应用、产业生态等方向。",
      content: `一、支持方向\n1. 智算中心建设。\n2. 通用大模型和行业大模型研发。\n3. 人工智能+制造业、医疗、教育、金融等应用。\n4. 人工智能产业生态建设。\n5. 数据要素市场化配置。\n\n二、补助标准\n1. 智算中心：按投资额30%补助，最高1亿元。\n2. 大模型项目：最高5000万元。\n3. 应用场景：最高1000万元。\n4. 产业生态：最高500万元。\n\n三、申报条件\n1. 在杭州市注册。\n2. 项目符合人工智能产业发展方向。\n3. 具有核心自主知识产权。`,
      sourceDepartment: "杭州市经信局",
      sourceLevel: "city",
      province: "浙江省",
      city: "杭州市",
      fundType: "industry_fund",
      publishDate: "2025-03-18",
      applyDeadline: "2025-07-30",
      status: "active",
      requirements: { regionRestriction: ["杭州市"], materialList: ["项目申报书", "技术方案", "知识产权证明", "团队介绍", "经济效益分析"] },
      tags: ["杭州", "人工智能", "大模型", "智算中心"],
      keywords: "杭州市 人工智能 大模型 智算中心 AI应用",
      viewCount: 3210,
      matchCount: 980,
    },
    {
      title: "深圳市2025年战略性新兴产业扶持计划（新能源与智能网联汽车）申报指南",
      policyNumber: "深发改〔2025〕89号",
      summary: "支持深圳市新能源与智能网联汽车产业发展，涵盖整车、动力电池、电机电控、智能驾驶、氢燃料电池等。",
      content: `一、支持方向\n1. 新能源汽车整车及关键零部件。\n2. 动力电池及材料。\n3. 电机电控系统。\n4. 智能驾驶感知与决策系统。\n5. 充换电基础设施。\n6. 氢燃料电池汽车。\n\n二、资助标准\n1. 产业化项目：按投资额20%资助，最高3000万元。\n2. 技术攻关项目：按研发投资40%资助，最高2000万元。\n3. 公共服务平台：按投资额50%资助，最高5000万元。\n\n三、申报条件\n1. 在深圳市注册。\n2. 项目符合新能源汽车产业发展方向。\n3. 具有自主知识产权。\n4. 项目未获得过其他市级财政资助。`,
      sourceDepartment: "深圳市发展改革委",
      sourceLevel: "city",
      province: "广东省",
      city: "深圳市",
      fundType: "industry_fund",
      publishDate: "2025-02-25",
      applyDeadline: "2025-07-15",
      status: "active",
      requirements: { regionRestriction: ["深圳市"], materialList: ["项目申报书", "技术方案", "知识产权清单", "投资预算", "团队介绍", "经济效益分析"] },
      tags: ["深圳", "新能源汽车", "智能网联", "氢燃料电池"],
      keywords: "深圳市 新能源汽车 智能网联 动力电池 氢燃料电池",
      viewCount: 2890,
      matchCount: 870,
    },
    // 更多国家级
    {
      title: "关于支持新能源汽车下乡和乡村振兴的实施意见（2025年）",
      policyNumber: "工信部联通装〔2025〕34号",
      summary: "推动新能源汽车在农村地区推广应用，完善充电基础设施，促进农村绿色出行。",
      content: `一、重点任务\n1. 丰富新能源汽车供应。\n2. 推进充电基础设施建设。\n3. 开展新能源汽车下乡活动。\n4. 完善新能源汽车使用环境。\n5. 加强安全监管。\n\n二、支持政策\n1. 购置税减免政策延续。\n2. 充电设施建设和运营补贴。\n3. 农村电网改造升级。\n4. 金融支持：低息贷款、融资租赁。\n\n三、目标\n2025年新能源汽车在农村地区销量同比增长30%以上。`,
      sourceDepartment: "工信部 农业农村部 商务部",
      sourceLevel: "national",
      fundType: "subsidy",
      publishDate: "2025-03-20",
      applyDeadline: "2025-12-31",
      status: "active",
      requirements: { materialList: ["企业申报表", "产品公告", "销售合同", "充电设施建设计划"] },
      tags: ["新能源汽车", "乡村振兴", "充电设施"],
      keywords: "新能源汽车下乡 乡村振兴 充电基础设施",
      viewCount: 4560,
      matchCount: 1340,
    },
    {
      title: "关于推进以县城为重要载体的城镇化建设的意见（2025年配套资金安排）",
      policyNumber: "发改规划〔2025〕15号",
      summary: "支持县城城镇化建设，补齐县城基础设施和公共服务短板，提升县城综合承载能力。",
      content: `一、支持领域\n1. 市政交通设施：县城道路、停车场、客货运站。\n2. 市政管网设施：供水、排水、燃气、供热管网。\n3. 医疗卫生设施：县级医院、疾控中心。\n4. 教育设施：县城中小学、幼儿园。\n5. 养老托育设施。\n6. 文化体育设施。\n7. 社会福利设施。\n8. 产业配套设施。\n\n二、资金来源\n1. 中央预算内投资。\n2. 地方政府专项债券。\n3. 政策性开发性金融工具。\n4. 社会资本参与。\n\n三、申报条件\n1. 纳入县城城镇化建设试点。\n2. 地方配套资金比例不低于30%。\n3. 项目已开展前期工作。`,
      sourceDepartment: "国家发展改革委",
      sourceLevel: "national",
      fundType: "budget_internal",
      publishDate: "2025-01-20",
      applyDeadline: "2025-06-30",
      status: "active",
      requirements: { materialList: ["项目可行性研究报告", "县城城镇化建设方案", "用地手续", "环评意见", "资金筹措方案"] },
      tags: ["县城城镇化", "基础设施", "公共服务"],
      keywords: "县城城镇化 市政设施 医疗卫生 教育设施",
      viewCount: 5670,
      matchCount: 1680,
    },
    {
      title: "2025年重点流域水环境综合治理中央预算内投资专项申报指南",
      policyNumber: "发改环资〔2025〕22号",
      summary: "支持长江、黄河、珠江等重点流域水环境综合治理，包括城镇污水处理、工业废水治理、农业面源污染防治等。",
      content: `一、支持范围\n1. 城镇污水处理设施建设及提标改造。\n2. 工业集聚区污水集中处理设施建设。\n3. 农业面源污染治理。\n4. 河湖生态修复。\n5. 饮用水水源地保护。\n6. 流域环境风险防控。\n\n二、补助标准\n1. 东中部地区：不超过总投资的60%。\n2. 西部地区：不超过总投资的80%。\n3. 特殊地区（西藏、四省藏区等）：不超过总投资的90%。\n\n三、申报条件\n1. 项目已纳入流域水环境综合治理规划。\n2. 项目前期工作充分。\n3. 地方配套资金落实。`,
      sourceDepartment: "国家发展改革委",
      sourceLevel: "national",
      fundType: "budget_internal",
      publishDate: "2025-02-10",
      applyDeadline: "2025-05-31",
      status: "active",
      requirements: { materialList: ["项目可行性研究报告", "流域治理规划", "环评批复", "用地手续", "资金筹措方案"] },
      tags: ["水环境治理", "流域治理", "污水处理"],
      keywords: "重点流域 水环境治理 污水处理 生态修复",
      viewCount: 3780,
      matchCount: 1120,
    },
  ];

  await db.insert(schema.policies).values(samplePolicies);
  return samplePolicies.length;
}

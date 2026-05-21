import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import * as schema from "./schema";

const DATABASE_URL = process.env.DATABASE_URL || "mysql://root:@localhost:3306/myapp";

async function getDb() {
  const connection = await mysql.createConnection(DATABASE_URL);
  return drizzle(connection, { schema, mode: "planetscale" });
}

async function seed() {
  const db = await getDb();
  console.log("Seeding database...");

  // 1. 初始化套餐配置
  const plans = [
    {
      planType: "free" as const,
      name: "个人免费版",
      priceYearly: "0",
      originalPrice: "0",
      dailyQuota: 5,
      memberLimit: 1,
      storageLimit: 104857600,
      features: {
        aiGenerate: true,
        advancedCalc: false,
        expertService: false,
        privateKb: false,
        teamCollaboration: false,
        exportWord: true,
        exportPdf: false,
        exportExcel: false,
        complianceCheck: false,
        watermark: true,
        apiAccess: false,
      },
      description: "每日5次AI生成，适合个人体验",
      sortOrder: 1,
    },
    {
      planType: "standard" as const,
      name: "标准版",
      priceYearly: "1980",
      originalPrice: "2980",
      dailyQuota: 50,
      memberLimit: 3,
      storageLimit: 1073741824,
      features: {
        aiGenerate: true,
        advancedCalc: true,
        expertService: false,
        privateKb: false,
        teamCollaboration: true,
        exportWord: true,
        exportPdf: true,
        exportExcel: true,
        complianceCheck: false,
        watermark: false,
        apiAccess: false,
      },
      description: "3人团队，基础测算，适合小型工作室",
      sortOrder: 2,
    },
    {
      planType: "professional" as const,
      name: "专业版",
      priceYearly: "3980",
      originalPrice: "5980",
      dailyQuota: 200,
      memberLimit: 10,
      storageLimit: 5368709120,
      features: {
        aiGenerate: true,
        advancedCalc: true,
        expertService: true,
        privateKb: true,
        teamCollaboration: true,
        exportWord: true,
        exportPdf: true,
        exportExcel: true,
        complianceCheck: true,
        watermark: false,
        apiAccess: false,
      },
      description: "高级测算+专家服务+私有库，适合中型公司",
      sortOrder: 3,
    },
    {
      planType: "enterprise" as const,
      name: "企业版",
      priceYearly: "9800",
      originalPrice: "16800",
      dailyQuota: 999999,
      memberLimit: 999,
      storageLimit: 107374182400,
      features: {
        aiGenerate: true,
        advancedCalc: true,
        expertService: true,
        privateKb: true,
        teamCollaboration: true,
        exportWord: true,
        exportPdf: true,
        exportExcel: true,
        complianceCheck: true,
        watermark: false,
        apiAccess: true,
      },
      description: "不限人数+API+私有化，适合大型设计院",
      sortOrder: 4,
    },
  ];

  for (const plan of plans) {
    await db.insert(schema.planConfigs).values(plan as any).onDuplicateKeyUpdate({
      set: plan as any,
    });
  }
  console.log("  Plan configs seeded");

  // 2. 初始化示例政策数据
  const samplePolicies = [
    {
      title: "地方政府专项债券项目资金绩效管理办法",
      policyNumber: "财预〔2021〕61号",
      summary: "为健全地方政府专项债券项目资金绩效管理体系，提高专项债券资金使用效益，防范地方政府债务风险。",
      content: "各省、自治区、直辖市、计划单列市财政厅（局），新疆生产建设兵团财政局：\n为健全地方政府专项债券项目资金绩效管理体系...",
      sourceUrl: "http://www.mof.gov.cn/",
      sourceDepartment: "财政部",
      sourceLevel: "national" as const,
      fundType: "special_bond" as const,
      applicableIndustries: ["基础设施", "公共服务", "生态环保"],
      publishDate: new Date("2021-06-10"),
      status: "active" as const,
      requirements: {
        minInvestment: 1000,
        materialList: ["项目可行性研究报告", "项目收益与融资自求平衡方案", "财务评价报告"],
      },
      tags: ["专项债", "绩效管理", "地方政府"],
      keywords: "专项债券 绩效 管理 资金",
    },
    {
      title: "关于申报2025年中央预算内投资计划的通知",
      policyNumber: "发改投资〔2024〕XXX号",
      summary: "做好2025年中央预算内投资计划申报工作，重点支持基础设施、社会事业、生态保护等领域。",
      content: "各有关单位：\n为做好2025年中央预算内投资计划申报工作...",
      sourceUrl: "https://www.ndrc.gov.cn/",
      sourceDepartment: "国家发展改革委",
      sourceLevel: "national" as const,
      fundType: "budget_internal" as const,
      applicableIndustries: ["基础设施", "社会事业", "生态保护", "产业升级"],
      publishDate: new Date("2024-08-15"),
      applyDeadline: new Date("2024-12-31"),
      status: "active" as const,
      requirements: {
        minInvestment: 500,
        maxInvestment: 50000,
        materialList: ["项目建议书", "可行性研究报告", "用地预审意见", "环评批复"],
      },
      tags: ["中央预算内", "基建投资", "2025"],
      keywords: "中央预算内 投资计划 申报 2025",
    },
    {
      title: "2024年产业基础再造和制造业高质量发展专项资金申报指南",
      policyNumber: "工信厅规函〔2024〕XX号",
      summary: "支持产业基础再造和制造业高质量发展，重点支持关键基础零部件、核心基础元器件、先进基础工艺等领域。",
      content: "各省、自治区、直辖市及计划单列市工业和信息化主管部门：\n为加快实施产业基础再造工程...",
      sourceUrl: "https://www.miit.gov.cn/",
      sourceDepartment: "工业和信息化部",
      sourceLevel: "national" as const,
      fundType: "subsidy" as const,
      applicableIndustries: ["制造业", "新材料", "高端装备", "电子信息"],
      publishDate: new Date("2024-03-20"),
      applyDeadline: new Date("2024-06-30"),
      status: "active" as const,
      requirements: {
        minInvestment: 2000,
        materialList: ["项目申报书", "营业执照", "审计报告", "知识产权证明"],
      },
      tags: ["产业基础再造", "制造业", "高质量发展", "技改"],
      keywords: "产业基础 制造业 高质量发展 专项资金",
    },
    {
      title: "关于推进乡村振兴补助资金项目建设的指导意见",
      policyNumber: "财农〔2024〕XX号",
      summary: "加强乡村振兴补助资金管理，提高资金使用效益，支持乡村产业发展、农村基础设施建设等。",
      content: "各省、自治区、直辖市财政厅（局）、农业农村（农牧）厅（局、委）：\n为深入贯彻乡村振兴战略...",
      sourceUrl: "http://www.mof.gov.cn/",
      sourceDepartment: "财政部 农业农村部",
      sourceLevel: "national" as const,
      fundType: "subsidy" as const,
      applicableIndustries: ["农业", "乡村旅游", "农村基础设施", "农产品加工"],
      publishDate: new Date("2024-02-15"),
      applyDeadline: new Date("2024-09-30"),
      status: "active" as const,
      requirements: {
        minInvestment: 100,
        maxInvestment: 10000,
        materialList: ["项目实施方案", "用地说明", "受益农户清单", "绩效目标表"],
      },
      tags: ["乡村振兴", "补助资金", "农业农村"],
      keywords: "乡村振兴 补助资金 农业农村 产业",
    },
    {
      title: "江苏省2024年现代服务业发展专项资金申报通知",
      policyNumber: "苏发改服务发〔2024〕XX号",
      summary: "支持江苏省现代服务业高质量发展，重点支持生产性服务业、科技服务业、数字服务业等领域。",
      content: "各设区市发展改革委、财政局：\n为推动我省现代服务业高质量发展...",
      sourceUrl: "https://fzggw.jiangsu.gov.cn/",
      sourceDepartment: "江苏省发改委",
      sourceLevel: "province" as const,
      province: "江苏省",
      fundType: "subsidy" as const,
      applicableIndustries: ["现代服务业", "科技服务", "数字服务", "物流服务"],
      publishDate: new Date("2024-04-10"),
      applyDeadline: new Date("2024-07-15"),
      status: "active" as const,
      requirements: {
        minInvestment: 500,
        maxInvestment: 20000,
        regionRestriction: ["江苏省"],
        materialList: ["资金申请报告", "项目备案证明", "财务报表", "纳税证明"],
      },
      tags: ["现代服务业", "江苏省", "专项资金"],
      keywords: "现代服务业 江苏 专项资金 服务业",
    },
  ];

  for (const policy of samplePolicies) {
    await db.insert(schema.policies).values(policy as any).onDuplicateKeyUpdate({
      set: policy as any,
    });
  }
  console.log("  Sample policies seeded");

  // 3. 初始化可研模板
  const sampleTemplates = [
    {
      name: "通用工业项目可行性研究报告",
      category: "feasibility" as const,
      industryType: "制造业",
      description: "适用于一般工业建设项目的可行性研究报告标准模板",
      structure: {
        chapters: [
          { title: "总论", required: true, aiGenerated: true, subChapters: [
            { title: "项目概况", prompt: "介绍项目名称、建设单位、建设地点、建设性质等基本情况" },
            { title: "编制依据", prompt: "列出项目可行性研究报告编制所依据的法律法规、政策文件、技术标准等" },
            { title: "主要结论", prompt: "概括项目建设的必要性、可行性、建设规模、投资估算和主要效益" },
          ]},
          { title: "项目建设背景及必要性", required: true, aiGenerated: true, subChapters: [
            { title: "项目建设背景", prompt: "阐述项目提出的背景，包括行业发展趋势、市场需求、技术进步等" },
            { title: "项目建设的必要性", prompt: "从经济社会发展、产业结构调整、市场需求等角度论证项目建设的必要性" },
            { title: "项目建设的可行性", prompt: "从政策环境、资源条件、技术基础、市场前景等角度论证可行性" },
          ]},
          { title: "市场分析与预测", required: true, aiGenerated: true, subChapters: [
            { title: "市场现状分析", prompt: "分析相关产品或服务的市场规模、供需状况、竞争格局" },
            { title: "市场前景预测", prompt: "预测未来市场发展趋势、需求增长、市场空间" },
          ]},
          { title: "建设方案", required: true, aiGenerated: true, subChapters: [
            { title: "产品方案", prompt: "明确项目生产的产品种类、规格、质量标准" },
            { title: "技术方案", prompt: "阐述生产工艺流程、技术路线、关键设备选型" },
            { title: "工程方案", prompt: "描述建设内容、建筑方案、总图布置" },
          ]},
          { title: "选址与土地利用", required: true, aiGenerated: true, subChapters: [
            { title: "选址方案", prompt: "分析项目选址的合理性，包括交通、原料供应、环境容量等因素" },
            { title: "土地利用", prompt: "说明用地规模、土地利用现状、用地规划符合性" },
          ]},
          { title: "节能与环保", required: true, aiGenerated: true, subChapters: [
            { title: "节能措施", prompt: "分析能源消耗情况，提出节能措施和节能效果" },
            { title: "环境保护", prompt: "分析环境影响，提出环保措施和环境影响评价结论" },
          ]},
          { title: "劳动安全与消防", required: true, aiGenerated: true },
          { title: "组织机构与人力资源", required: true, aiGenerated: true },
          { title: "项目实施计划", required: true, aiGenerated: true },
          { title: "投资估算与资金筹措", required: true, aiGenerated: false },
          { title: "财务评价", required: true, aiGenerated: false },
          { title: "风险分析", required: true, aiGenerated: true },
          { title: "结论与建议", required: true, aiGenerated: true },
        ],
      },
      reviewPoints: [
        "项目建设必要性和可行性论证是否充分",
        "市场分析和预测是否科学合理",
        "建设方案是否技术可行、经济合理",
        "投资估算是否完整准确",
        "财务评价指标是否满足要求",
        "节能和环保措施是否符合规范",
        "风险分析是否全面",
      ],
      commonMistakes: [
        "市场分析缺乏数据支撑",
        "技术方案描述过于简单",
        "投资估算漏项或偏低",
        "效益分析过于乐观",
        "环保措施不符合最新标准",
      ],
      isPublic: true,
    },
    {
      name: "基础设施项目资金申请报告",
      category: "fund_application" as const,
      industryType: "基础设施",
      description: "适用于申请中央预算内投资和专项资金的基础设施项目",
      structure: {
        chapters: [
          { title: "项目单位基本情况", required: true, aiGenerated: true },
          { title: "项目基本情况", required: true, aiGenerated: true },
          { title: "项目建设的必要性和依据", required: true, aiGenerated: true },
          { title: "项目建设条件", required: true, aiGenerated: true },
          { title: "项目建设方案", required: true, aiGenerated: true },
          { title: "投资估算及资金筹措", required: true, aiGenerated: false },
          { title: "项目效益分析", required: true, aiGenerated: true },
          { title: "附件清单", required: true, aiGenerated: false },
        ],
      },
      reviewPoints: [
        "是否符合资金支持方向",
        "前置手续是否齐全",
        "投资估算是否合理",
        "地方配套资金是否落实",
      ],
      commonMistakes: [
        "不符合资金支持方向",
        "前置手续不完整",
        "投资估算偏高",
        "配套资金未落实",
      ],
      isPublic: true,
    },
  ];

  for (const template of sampleTemplates) {
    await db.insert(schema.templates).values(template as any).onDuplicateKeyUpdate({
      set: template as any,
    });
  }
  console.log("  Sample templates seeded");

  console.log(" All seed data inserted successfully!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});

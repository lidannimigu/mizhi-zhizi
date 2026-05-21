import {
  mysqlTable,
  mysqlEnum,
  serial,
  varchar,
  text,
  timestamp,
  bigint,
  int,
  json,
  decimal,
  boolean,
  date,
  index,
} from "drizzle-orm/mysql-core";

// ============================================================
// 1. 用户体系（扩展OAuth基础表）
// ============================================================

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  unionId: varchar("unionId", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  email: varchar("email", { length: 320 }),
  avatar: text("avatar"),
  role: mysqlEnum("role", ["user", "admin", "expert"]).default("user").notNull(),
  // 会员体系
  planType: mysqlEnum("plan_type", ["free", "standard", "professional", "enterprise"])
    .default("free").notNull(),
  planExpireAt: timestamp("plan_expire_at"),
  // 算力配额管控
  dailyQuota: int("daily_quota").default(10).notNull(),
  usedQuota: int("used_quota").default(0).notNull(),
  storageQuota: bigint("storage_quota", { mode: "number", unsigned: true }).default(1073741824).notNull(), // 默认1GB
  usedStorage: bigint("used_storage", { mode: "number", unsigned: true }).default(0).notNull(),
  // 团队管理
  teamId: bigint("team_id", { mode: "number", unsigned: true }),
  // 时间戳
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt")
    .defaultNow()
    .notNull()
    .$onUpdate(() => new Date()),
  lastSignInAt: timestamp("lastSignInAt").defaultNow().notNull(),
}, (table) => [
  index("idx_users_team").on(table.teamId),
  index("idx_users_plan").on(table.planType),
]);

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

// ============================================================
// 2. 团队/企业表
// ============================================================

export const teams = mysqlTable("teams", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  ownerId: bigint("owner_id", { mode: "number", unsigned: true }).notNull(),
  logo: text("logo"),
  planType: mysqlEnum("plan_type", ["free", "standard", "professional", "enterprise"])
    .default("free").notNull(),
  memberLimit: int("member_limit").default(3).notNull(),
  storageLimit: bigint("storage_limit", { mode: "number", unsigned: true }).default(5368709120).notNull(), // 5GB
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type Team = typeof teams.$inferSelect;

// ============================================================
// 3. 政策库
// ============================================================

export const policies = mysqlTable("policies", {
  id: serial("id").primaryKey(),
  // 基础信息
  title: varchar("title", { length: 500 }).notNull(),
  policyNumber: varchar("policy_number", { length: 255 }), // 文号
  summary: text("summary"),
  content: text("content"), // 全文内容
  // 来源信息
  sourceUrl: text("source_url"),
  sourceDepartment: varchar("source_department", { length: 255 }).notNull(), // 发布部门
  sourceLevel: mysqlEnum("source_level", [
    "national",   // 国家级
    "province",   // 省级
    "city",       // 市级
    "district",   // 区县
  ]).notNull(),
  province: varchar("province", { length: 100 }),
  city: varchar("city", { length: 100 }),
  // 资金类型
  fundType: mysqlEnum("fund_type", [
    "special_bond",      // 专项债
    "budget_internal",   // 预算内
    "subsidy",           // 财政补贴
    "industry_fund",     // 产业基金
    "tech_reform",       // 技改
    "rural_revital",     // 乡村振兴
    "other",
  ]),
  // 适用行业（JSON数组）
  applicableIndustries: json("applicable_industries").$type<string[]>(),
  // 时间信息
  publishDate: date("publish_date").notNull(),
  expireDate: date("expire_date"),
  applyDeadline: date("apply_deadline"), // 申报截止日
  // 状态
  status: mysqlEnum("status", ["active", "expired", "draft", "archived"])
    .default("active").notNull(),
  // 关键申报条件（JSON）
  requirements: json("requirements").$type<{
    minInvestment?: number;
    maxInvestment?: number;
    industryRestriction?: string[];
    regionRestriction?: string[];
    materialList?: string[];
  }>(),
  // 标签
  tags: json("tags").$type<string[]>(),
  // 访问量统计
  viewCount: int("view_count").default(0).notNull(),
  matchCount: int("match_count").default(0).notNull(),
  // SEO/搜索
  keywords: text("keywords"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_policies_level").on(table.sourceLevel),
  index("idx_policies_dept").on(table.sourceDepartment),
  index("idx_policies_fund").on(table.fundType),
  index("idx_policies_status").on(table.status),
  index("idx_policies_date").on(table.publishDate),
  index("idx_policies_deadline").on(table.applyDeadline),
]);

export type Policy = typeof policies.$inferSelect;
export type InsertPolicy = typeof policies.$inferInsert;

// ============================================================
// 4. 可研模板库
// ============================================================

export const templates = mysqlTable("templates", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  category: mysqlEnum("category", [
    "feasibility",      // 可行性研究报告
    "proposal",         // 项目建议书
    "fund_application", // 资金申请报告
    "implementation",   // 实施方案
    "energy_saving",    // 节能报告
    "social_stability", // 社会稳定风险评估
    "planning",         // 规划文本
    "report",           // 汇报材料
  ]).notNull(),
  industryType: varchar("industry_type", { length: 100 }).notNull(), // 行业分类
  description: text("description"),
  // 模板结构（章节大纲JSON）
  structure: json("structure").$type<{
    chapters: Array<{
      title: string;
      required: boolean;
      aiGenerated: boolean;
      prompt?: string;
      subChapters?: Array<{
        title: string;
        prompt: string;
      }>;
    }>;
  }>(),
  // 模板内容（预填充文本）
  content: text("content"),
  // 评审要点
  reviewPoints: json("review_points").$type<string[]>(),
  // 常见错误清单
  commonMistakes: json("common_mistakes").$type<string[]>(),
  // 使用统计
  useCount: int("use_count").default(0).notNull(),
  isPublic: boolean("is_public").default(true).notNull(),
  createdBy: bigint("created_by", { mode: "number", unsigned: true }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_templates_category").on(table.category),
  index("idx_templates_industry").on(table.industryType),
]);

export type Template = typeof templates.$inferSelect;

// ============================================================
// 5. 工程项目表
// ============================================================

export const projects = mysqlTable("projects", {
  id: serial("id").primaryKey(),
  // 基础信息
  name: varchar("name", { length: 255 }).notNull(),
  code: varchar("code", { length: 100 }), // 项目编码
  // 项目类型
  category: mysqlEnum("category", [
    "feasibility",      // 可研
    "proposal",         // 建议书
    "fund_application", // 资金申请
    "implementation",   // 实施方案
    "energy_saving",    // 节能
    "stability",        // 稳评
    "planning",         // 规划
  ]).notNull(),
  industryType: varchar("industry_type", { length: 100 }).notNull(),
  // 关键参数（JSON存储）
  parameters: json("parameters").$type<{
    totalInvestment: number;      // 总投资（万元）
    constructionPeriod: number;   // 建设周期（月）
    landArea?: number;            // 用地面积（亩）
    buildingArea?: number;        // 建筑面积（平方米）
    location: { province: string; city: string; district?: string };
    productScheme?: string;       // 产品方案
    techProcess?: string;         // 工艺路线
    capacity?: string;            // 产能规模
  }>(),
  // 建设内容
  constructionContent: text("construction_content"),
  // AI生成状态
  aiStatus: mysqlEnum("ai_status", [
    "draft",        // 草稿
    "outline_ready",// 大纲就绪
    "generating",   // 生成中
    "completed",    // 已完成
    "reviewing",    // 审核中
    "finalized",    // 已定稿
  ]).default("draft").notNull(),
  // 当前进度百分比
  progress: int("progress").default(0).notNull(),
  // 版本控制
  version: int("version").default(1).notNull(),
  versionHistory: json("version_history").$type<Array<{
    version: number;
    updatedAt: string;
    changeSummary: string;
  }>>(),
  // 关联
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  teamId: bigint("team_id", { mode: "number", unsigned: true }),
  templateId: bigint("template_id", { mode: "number", unsigned: true }),
  // 关联匹配的政策
  matchedPolicyIds: json("matched_policy_ids").$type<number[]>(),
  // 水印/留痕
  watermark: varchar("watermark", { length: 255 }),
  // 导出限制
  exportCount: int("export_count").default(0).notNull(),
  lastExportedAt: timestamp("last_exported_at"),
  // 时间戳
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_projects_user").on(table.userId),
  index("idx_projects_team").on(table.teamId),
  index("idx_projects_category").on(table.category),
  index("idx_projects_status").on(table.aiStatus),
]);

export type Project = typeof projects.$inferSelect;
export type InsertProject = typeof projects.$inferInsert;

// ============================================================
// 6. 报告章节表（AI生成的内容分章节存储）
// ============================================================

export const reportChapters = mysqlTable("report_chapters", {
  id: serial("id").primaryKey(),
  projectId: bigint("project_id", { mode: "number", unsigned: true }).notNull(),
  chapterNumber: varchar("chapter_number", { length: 50 }).notNull(), // 1, 1.1, 2等
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"), // AI生成的Markdown内容
  aiPrompt: text("ai_prompt"), // 使用的提示词
  aiModel: varchar("ai_model", { length: 100 }), // 使用的模型
  wordCount: int("word_count").default(0).notNull(),
  // 审核状态
  reviewStatus: mysqlEnum("review_status", ["pending", "approved", "rejected", "modified"])
    .default("pending").notNull(),
  reviewerNotes: text("reviewer_notes"),
  // 合规校验结果
  complianceCheck: json("compliance_check").$type<{
    passed: boolean;
    issues: Array<{
      type: string;
      severity: "error" | "warning" | "info";
      message: string;
      suggestion: string;
    }>;
  }>(),
  // 排序
  sortOrder: int("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_chapters_project").on(table.projectId),
]);

export type ReportChapter = typeof reportChapters.$inferSelect;

// ============================================================
// 7. 财务测算表
// ============================================================

export const financialCalculations = mysqlTable("financial_calculations", {
  id: serial("id").primaryKey(),
  projectId: bigint("project_id", { mode: "number", unsigned: true }).notNull(),
  name: varchar("name", { length: 255 }).default("默认测算方案").notNull(),
  // 投资参数
  totalInvestment: decimal("total_investment", { precision: 18, scale: 2 }).notNull(),
  constructionInvestment: decimal("construction_investment", { precision: 18, scale: 2 }),
  equipmentInvestment: decimal("equipment_investment", { precision: 18, scale: 2 }),
  otherInvestment: decimal("other_investment", { precision: 18, scale: 2 }),
  workingCapital: decimal("working_capital", { precision: 18, scale: 2 }),
  // 资金筹措
  selfFundRatio: decimal("self_fund_ratio", { precision: 5, scale: 2 }).default("20.00"), // 自有资金比例%
  loanRatio: decimal("loan_ratio", { precision: 5, scale: 2 }).default("80.00"),           // 贷款比例%
  loanInterestRate: decimal("loan_interest_rate", { precision: 5, scale: 2 }).default("4.35"), // 贷款利率%
  loanTerm: int("loan_term").default(10), // 贷款期限（年）
  // 收入参数
  annualRevenue: decimal("annual_revenue", { precision: 18, scale: 2 }),
  annualCost: decimal("annual_cost", { precision: 18, scale: 2 }),
  annualTax: decimal("annual_tax", { precision: 18, scale: 2 }),
  // 折旧摊销参数
  depreciationPeriod: int("depreciation_period").default(20), // 折旧年限
  amortizationPeriod: int("amortization_period").default(10), // 摊销年限
  residualRate: decimal("residual_rate", { precision: 5, scale: 2 }).default("5.00"), // 残值率%
  // 核心指标（计算结果）
  results: json("results").$type<{
    irr: number;           // 内部收益率
    npv: number;           // 净现值
    paybackPeriod: number; // 投资回收期
    roi: number;           // 总投资收益率
    annualProfit: number;  // 年均净利润
    breakEvenPoint: number;// 盈亏平衡点
    debtServiceRatio: number; // 偿债备付率
  }>(),
  // 详细报表数据（JSON存储各年现金流）
  cashFlowData: json("cash_flow_data").$type<Array<{
    year: number;
    inflow: number;
    outflow: number;
    netFlow: number;
    cumulativeFlow: number;
    depreciation: number;
    amortization: number;
    interest: number;
    profit: number;
    tax: number;
  }>>(),
  // 敏感性分析
  sensitivityAnalysis: json("sensitivity_analysis").$type<{
    investmentChange: Array<{ rate: number; irr: number; npv: number }>;
    revenueChange: Array<{ rate: number; irr: number; npv: number }>;
    costChange: Array<{ rate: number; irr: number; npv: number }>;
  }>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_finance_project").on(table.projectId),
]);

export type FinancialCalculation = typeof financialCalculations.$inferSelect;

// ============================================================
// 8. 企业知识库
// ============================================================

export const knowledgeBase = mysqlTable("knowledge_base", {
  id: serial("id").primaryKey(),
  // 文件信息
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileType: mysqlEnum("file_type", ["pdf", "word", "excel", "ppt", "image", "txt", "other"]).notNull(),
  fileSize: bigint("file_size", { mode: "number", unsigned: true }).notNull(),
  fileUrl: text("file_url").notNull(),
  // 脱敏状态
  isDesensitized: boolean("is_desensitized").default(false).notNull(),
  // AI解析后的内容摘要
  extractedContent: text("extracted_content"),
  // 向量嵌入状态
  isEmbedded: boolean("is_embedded").default(false).notNull(),
  // 标签
  tags: json("tags").$type<string[]>(),
  // 权限
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  teamId: bigint("team_id", { mode: "number", unsigned: true }),
  isPrivate: boolean("is_private").default(true).notNull(),
  // 使用统计
  useCount: int("use_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_kb_user").on(table.userId),
  index("idx_kb_team").on(table.teamId),
  index("idx_kb_type").on(table.fileType),
]);

export type KnowledgeBase = typeof knowledgeBase.$inferSelect;

// ============================================================
// 9. 专家审核表
// ============================================================

export const expertReviews = mysqlTable("expert_reviews", {
  id: serial("id").primaryKey(),
  projectId: bigint("project_id", { mode: "number", unsigned: true }).notNull(),
  expertId: bigint("expert_id", { mode: "number", unsigned: true }).notNull(),
  // 审核状态
  status: mysqlEnum("status", ["pending", "in_progress", "completed", "cancelled"])
    .default("pending").notNull(),
  // 专家评价
  overallRating: int("overall_rating"), // 1-5星
  technicalReview: text("technical_review"),
  complianceReview: text("compliance_review"),
  suggestionReview: text("suggestion_review"),
  // 修改意见（JSON存储批注位置+内容）
  annotations: json("annotations").$type<Array<{
    chapterId: number;
    position: string;
    originalText: string;
    suggestion: string;
    severity: "must_fix" | "suggest_fix" | "note";
  }>>(),
  // 费用
  fee: decimal("fee", { precision: 10, scale: 2 }),
  isPaid: boolean("is_paid").default(false).notNull(),
  // 时间
  submittedAt: timestamp("submitted_at"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_reviews_project").on(table.projectId),
  index("idx_reviews_expert").on(table.expertId),
  index("idx_reviews_status").on(table.status),
]);

// ============================================================
// 10. 使用记录/算力消耗日志
// ============================================================

export const usageLogs = mysqlTable("usage_logs", {
  id: serial("id").primaryKey(),
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  // 使用类型
  actionType: mysqlEnum("action_type", [
    "ai_generate",    // AI生成文字
    "report_export",  // 报告导出
    "policy_search",  // 政策搜索
    "financial_calc", // 财务测算
    "expert_request", // 专家请求
    "file_upload",    // 文件上传
    "file_parse",     // 文件解析
  ]).notNull(),
  // 消耗量
  tokensUsed: int("tokens_used").default(0),
  charCount: int("char_count").default(0),
  storageUsed: bigint("storage_used", { mode: "number", unsigned: true }).default(0),
  // 关联对象
  projectId: bigint("project_id", { mode: "number", unsigned: true }),
  // 元数据
  metadata: json("metadata").$type<Record<string, unknown>>(),
  // IP和设备信息
  ipAddress: varchar("ip_address", { length: 100 }),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_usage_user").on(table.userId),
  index("idx_usage_type").on(table.actionType),
  index("idx_usage_date").on(table.createdAt),
]);

// ============================================================
// 11. 系统配置/套餐定价表
// ============================================================

export const planConfigs = mysqlTable("plan_configs", {
  id: serial("id").primaryKey(),
  planType: mysqlEnum("plan_type", ["free", "standard", "professional", "enterprise"]).notNull(),
  name: varchar("name", { length: 100 }).notNull(),
  priceYearly: decimal("price_yearly", { precision: 10, scale: 2 }).notNull(),
  originalPrice: decimal("original_price", { precision: 10, scale: 2 }),
  // 配额配置
  dailyQuota: int("daily_quota").notNull(),
  memberLimit: int("member_limit").notNull(),
  storageLimit: bigint("storage_limit", { mode: "number", unsigned: true }).notNull(),
  // 功能开关
  features: json("features").$type<{
    aiGenerate: boolean;
    advancedCalc: boolean;
    expertService: boolean;
    privateKb: boolean;
    teamCollaboration: boolean;
    exportWord: boolean;
    exportPdf: boolean;
    exportExcel: boolean;
    complianceCheck: boolean;
    watermark: boolean;
    apiAccess: boolean;
  }>(),
  description: text("description"),
  isActive: boolean("is_active").default(true).notNull(),
  sortOrder: int("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
});

export type PlanConfig = typeof planConfigs.$inferSelect;

// ============================================================
// 12. 文件表（我的项目 + 知识管理共用）
// ============================================================

export const files = mysqlTable("files", {
  id: serial("id").primaryKey(),
  // 文件基本信息
  fileName: varchar("file_name", { length: 255 }).notNull(),
  fileType: mysqlEnum("file_type", [
    "doc", "docx",           // Word
    "xls", "xlsx",           // Excel
    "ppt", "pptx",           // PPT
    "pdf",                   // PDF
    "png", "jpg", "jpeg", "gif", // 图片
    "txt", "other",
  ]).notNull(),
  fileSize: bigint("file_size", { mode: "number", unsigned: true }).notNull(),
  filePath: text("file_path").notNull(), // 服务器存储路径
  // 归属类型
  ownerType: mysqlEnum("owner_type", ["project", "knowledge"]).notNull(),
  // 归属ID
  projectId: bigint("project_id", { mode: "number", unsigned: true }),
  folderId: bigint("folder_id", { mode: "number", unsigned: true }), // 项目内文件夹
  knowledgeCategoryId: bigint("knowledge_category_id", { mode: "number", unsigned: true }),
  // 解析状态
  parseStatus: mysqlEnum("parse_status", [
    "pending",     // 待解析
    "parsing",     // 解析中
    "completed",   // 已完成
    "failed",      // 失败
  ]).default("pending").notNull(),
  // 权限
  userId: bigint("user_id", { mode: "number", unsigned: true }).notNull(),
  teamId: bigint("team_id", { mode: "number", unsigned: true }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_files_project").on(table.projectId),
  index("idx_files_folder").on(table.folderId),
  index("idx_files_knowledge").on(table.knowledgeCategoryId),
  index("idx_files_user").on(table.userId),
]);

export type File = typeof files.$inferSelect;
export type InsertFile = typeof files.$inferInsert;

// ============================================================
// 13. 文件解析内容表
// ============================================================

export const fileContents = mysqlTable("file_contents", {
  id: serial("id").primaryKey(),
  fileId: bigint("file_id", { mode: "number", unsigned: true }).notNull(),
  // 提取的文本内容
  extractedText: text("extracted_text"),
  // 提取的表格数据（JSON）
  extractedTables: json("extracted_tables").$type<Array<{
    sheetName?: string;
    headers: string[];
    rows: string[][];
  }>>(),
  // 页数
  pageCount: int("page_count"),
  // 解析错误信息
  parseError: text("parse_error"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_fc_file").on(table.fileId),
]);

export type FileContent = typeof fileContents.$inferSelect;

// ============================================================
// 14. 项目文件夹表（树形结构）
// ============================================================

export const projectFolders = mysqlTable("project_folders", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  projectId: bigint("project_id", { mode: "number", unsigned: true }).notNull(),
  parentId: bigint("parent_id", { mode: "number", unsigned: true }), // null = 根目录
  sortOrder: int("sort_order").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_pf_project").on(table.projectId),
  index("idx_pf_parent").on(table.parentId),
]);

export type ProjectFolder = typeof projectFolders.$inferSelect;

// ============================================================
// 15. 知识管理分类表（树形结构）
// ============================================================

export const knowledgeCategories = mysqlTable("knowledge_categories", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  parentId: bigint("parent_id", { mode: "number", unsigned: true }), // null = 一级分类
  // 别名（用于智能匹配，如 "工信部/经信委"）
  aliases: json("aliases").$type<string[]>(),
  // 智能匹配关键词
  matchKeywords: json("match_keywords").$type<string[]>(),
  sortOrder: int("sort_order").default(0).notNull(),
  userId: bigint("user_id", { mode: "number", unsigned: true }), // null = 系统预设
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull().$onUpdate(() => new Date()),
}, (table) => [
  index("idx_kc_parent").on(table.parentId),
  index("idx_kc_user").on(table.userId),
]);

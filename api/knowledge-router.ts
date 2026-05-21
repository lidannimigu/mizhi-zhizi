import { z } from "zod";
import { createRouter, publicQuery } from "./middleware";
import { getDb } from "./queries/connection";
import * as schema from "@db/schema";
import { eq } from "drizzle-orm";

export const knowledgeRouter = createRouter({
  // 获取分类树
  getCategoryTree: publicQuery
    .query(async () => {
      const db = getDb();
      const categories = await db.select().from(schema.knowledgeCategories).orderBy(schema.knowledgeCategories.sortOrder);

      // 构建树形结构
      type CatNode = typeof schema.knowledgeCategories.$inferSelect & { children: CatNode[] };
      const buildTree = (parentId: number | null): CatNode[] => {
        return categories
          .filter((c) => (parentId === null ? c.parentId === null : c.parentId === parentId))
          .map((c) => ({
            ...c,
            children: buildTree(c.id),
          }));
      };

      return buildTree(null);
    }),

  // 创建分类
  createCategory: publicQuery
    .input(z.object({
      name: z.string().min(1).max(255),
      parentId: z.number().optional(),
      aliases: z.array(z.string()).optional(),
      matchKeywords: z.array(z.string()).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const [result] = await db.insert(schema.knowledgeCategories).values({
        name: input.name,
        parentId: input.parentId || null,
        aliases: input.aliases || null,
        matchKeywords: input.matchKeywords || null,
      }).$returningId();
      return { id: result.id };
    }),

  // 更新分类
  updateCategory: publicQuery
    .input(z.object({
      id: z.number(),
      name: z.string().optional(),
      aliases: z.array(z.string()).optional(),
      matchKeywords: z.array(z.string()).optional(),
    }))
    .mutation(async ({ input }) => {
      const db = getDb();
      const update: Record<string, unknown> = {};
      if (input.name) update.name = input.name;
      if (input.aliases !== undefined) update.aliases = input.aliases;
      if (input.matchKeywords !== undefined) update.matchKeywords = input.matchKeywords;
      await db.update(schema.knowledgeCategories).set(update).where(eq(schema.knowledgeCategories.id, input.id));
      return { success: true };
    }),

  // 删除分类
  deleteCategory: publicQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();

      // 递归删除子分类
      const deleteRecursive = async (catId: number) => {
        const children = await db.select().from(schema.knowledgeCategories).where(eq(schema.knowledgeCategories.parentId, catId));
        for (const child of children) {
          await deleteRecursive(child.id);
        }
        await db.delete(schema.knowledgeCategories).where(eq(schema.knowledgeCategories.id, catId));
      };
      await deleteRecursive(input.id);
      return { success: true };
    }),

  // 初始化预设分类
  seedCategories: publicQuery
    .mutation(async () => {
      const db = getDb();

      // 检查是否已有数据
      const existing = await db.select({ count: schema.knowledgeCategories.id }).from(schema.knowledgeCategories);
      if (existing.length > 0 && existing[0].count > 0) {
        return { message: "分类已存在" };
      }

      // 17个一级分类
      const categories = [
        { name: "产业", keywords: ["产业", "产业链", "产业集群", "产业园区", "产业布局", "产业发展"] },
        { name: "城市", keywords: ["城市", "城市建设", "城市规划", "城市更新", "城市管理"] },
        { name: "生态", keywords: ["生态", "环保", "环境保护", "绿色发展", "生态修复", "节能减排", "碳达峰", "碳中和"] },
        { name: "创新", keywords: ["创新", "科技创新", "技术创新", "研发", "R&D", "科创", "技术攻关"] },
        { name: "社会", keywords: ["社会", "社会治理", "社会保障", "社会服务", "社区", "民政"] },
        { name: "民生", keywords: ["民生", "民生保障", "民生工程", "惠民", "公共服务", "社会保障"] },
        { name: "交通", keywords: ["交通", "交通运输", "公路", "铁路", "航空", "水运", "物流", "港口", "枢纽"] },
        { name: "水利", keywords: ["水利", "水资源", "防洪", "排涝", "灌溉", "水库", "河道", "水治理"] },
        { name: "能源", keywords: ["能源", "电力", "新能源", "光伏", "风电", "储能", "电网", "清洁能源", "核能"] },
        { name: "教育", keywords: ["教育", "学校", "教学", "培训", "人才培养", "职业教育", "高等教育", "基础教育"] },
        { name: "文化", keywords: ["文化", "文旅", "旅游", "文化遗产", "文化产业", "文物保护", "非物质文化遗产"] },
        { name: "健康", keywords: ["健康", "医疗", "卫生", "医院", "公共卫生", "康养", "养老", "医保", "疾控"] },
        { name: "体育", keywords: ["体育", "运动", "健身", "体育设施", "体育赛事", "全民健身", "竞技体育"] },
        { name: "城乡融合", keywords: ["城乡融合", "城乡统筹", "以城带乡", "城乡一体化", "特色小镇"] },
        { name: "新型城镇化", keywords: ["城镇化", "新型城镇化", "城镇建设", "县城", "小城镇", "城市更新", "旧城改造"] },
        { name: "体制机制改革", keywords: ["改革", "体制", "机制", "体制改革", "放管服", "营商环境", "行政审批", "制度改革"] },
        { name: "安全", keywords: ["安全", "应急", "防灾减灾", "消防", "安全生产", "应急管理", "救援", "防洪抗旱", "防震"] },
        { name: "工程项目", keywords: ["工程", "工程项目", "建设工程", "施工", "监理", "招投标", "造价", "工程管理"] },
        { name: "片区开发项目", keywords: ["片区", "片区开发", "区域开发", "开发区", "新区", "经开区", "高新区", "综合体"] },
        { name: "资金申请项目", keywords: ["资金", "资金申请", "专项资金", "补贴", "拨款", "预算", "投资", "融资", "贷款", "贴息"] },
      ];

      const ids: number[] = [];
      for (let i = 0; i < categories.length; i++) {
        const cat = categories[i];
        const [result] = await db.insert(schema.knowledgeCategories).values({
          name: cat.name,
          parentId: null,
          aliases: null,
          matchKeywords: cat.keywords,
          sortOrder: i,
        }).$returningId();
        ids.push(result.id);
      }

      return { seeded: categories.length, ids };
    }),
});

/**
 * 文件内容解析服务
 * 支持: PDF, DOCX, XLSX, PPTX, DOC, XLS, PPT
 */

import * as fs from "fs";

export interface ParsedContent {
  text: string;
  tables: Array<{
    sheetName?: string;
    headers: string[];
    rows: string[][];
  }>;
  pageCount?: number;
  error?: string;
}

/**
 * 根据文件扩展名选择解析器
 */
export async function parseFile(filePath: string, fileType: string): Promise<ParsedContent> {
  try {
    switch (fileType.toLowerCase()) {
      case "pdf":
        return await parsePDF(filePath);
      case "docx":
        return await parseDocx(filePath);
      case "doc":
        return { text: "", tables: [], error: "DOC格式暂不支持解析，请转换为DOCX后上传" };
      case "xlsx":
      case "xls":
        return await parseExcel(filePath);
      case "pptx":
        return await parsePptx(filePath);
      case "ppt":
        return { text: "", tables: [], error: "PPT格式暂不支持解析，请转换为PPTX后上传" };
      case "txt":
        return await parseTxt(filePath);
      case "png":
      case "jpg":
      case "jpeg":
      case "gif":
        return { text: "[图片文件，暂不支持OCR识别]", tables: [] };
      default:
        return { text: "", tables: [], error: `不支持的文件类型: ${fileType}` };
    }
  } catch (err) {
    return {
      text: "",
      tables: [],
      error: `解析失败: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}

/**
 * 提取文件标题（优先从内容中提取，回退到文件名）
 */
export function extractTitle(parsed: ParsedContent, fileName: string): string {
  // 从内容第一行提取标题
  if (parsed.text) {
    const lines = parsed.text.split("\n").filter((l) => l.trim());
    for (const line of lines.slice(0, 10)) {
      const trimmed = line.trim();
      // 标题特征：较短、不含表格数据特征
      if (trimmed.length >= 5 && trimmed.length <= 100 && !trimmed.includes("|") && !trimmed.includes("\t")) {
        return trimmed;
      }
    }
  }
  // 回退到文件名（去掉扩展名）
  return fileName.replace(/\.[^.]+$/, "");
}

/**
 * 提取用于智能匹配的关键文本（前3000字符）
 */
export function extractMatchText(parsed: ParsedContent, fileName: string): string {
  const parts: string[] = [];
  parts.push(`文件名: ${fileName}`);
  if (parsed.text) {
    parts.push(`内容: ${parsed.text.substring(0, 3000)}`);
  }
  // 提取表格标题
  if (parsed.tables && parsed.tables.length > 0) {
    for (const table of parsed.tables.slice(0, 3)) {
      if (table.sheetName) parts.push(`表格: ${table.sheetName}`);
    }
  }
  return parts.join("\n");
}

// ====== 各格式解析器 ======

async function parsePDF(filePath: string): Promise<ParsedContent> {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfParseModule: any = await import("pdf-parse");
  const pdfParse = pdfParseModule.default || pdfParseModule;
  const buffer = fs.readFileSync(filePath);
  const data = await pdfParse(buffer);
  return {
    text: data.text || "",
    tables: [],
    pageCount: data.numpages,
  };
}

async function parseDocx(filePath: string): Promise<ParsedContent> {
  const mammoth = await import("mammoth");
  const result = await mammoth.extractRawText({ path: filePath });
  return {
    text: result.value || "",
    tables: [],
  };
}

async function parseExcel(filePath: string): Promise<ParsedContent> {
  const xlsx = await import("xlsx");
  const workbook = xlsx.readFile(filePath);
  const tables: ParsedContent["tables"] = [];
  let allText = "";

  for (const sheetName of workbook.SheetNames) {
    const sheet = workbook.Sheets[sheetName];
    const jsonData = xlsx.utils.sheet_to_json(sheet, { header: 1 }) as string[][];

    if (jsonData.length > 0) {
      const headers = jsonData[0] || [];
      const rows = jsonData.slice(1).filter((r) => r.some((c) => c && String(c).trim()));
      tables.push({
        sheetName,
        headers: headers.map(String),
        rows: rows.map((r) => r.map(String)),
      });
      // 汇总文本
      allText += `【${sheetName}】\n`;
      allText += jsonData.map((row) => row.join(" ")).join("\n") + "\n\n";
    }
  }

  return {
    text: allText,
    tables,
  };
}

async function parsePptx(filePath: string): Promise<ParsedContent> {
  try {
    // @ts-ignore - no types available
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const pptxParser: any = await import("pptx-parser");
    const result = await pptxParser.parse(filePath);
    let text = "";
    let pageCount = 0;

    if (result && typeof result === "object") {
      const slides = (result as Record<string, unknown>).slides;
      if (Array.isArray(slides)) {
        pageCount = slides.length;
        for (const slide of slides) {
          if (slide && typeof slide === "object") {
            const slideText = Object.values(slide as Record<string, unknown>)
              .filter((v) => typeof v === "string")
              .join("\n");
            if (slideText) text += slideText + "\n\n";
          }
        }
      }
    }

    return { text, tables: [], pageCount };
  } catch {
    return {
      text: "",
      tables: [],
      error: "PPTX解析需要特殊依赖，建议先上传PDF或Word版本",
    };
  }
}

async function parseTxt(filePath: string): Promise<ParsedContent> {
  const text = fs.readFileSync(filePath, "utf-8");
  return { text, tables: [] };
}

import { DOMParser, type Element, type Node } from "@xmldom/xmldom";
import { strFromU8, unzipSync } from "fflate";

const DOCX_TEXT_FILE =
  /^word\/(?:document\.xml|(?:header|footer)\d*\.xml|_rels\/document\.xml\.rels)$/;

function readXml(xml: string) {
  try {
    return new DOMParser({
      onError: () => {
        throw new Error("Invalid XML");
      },
    }).parseFromString(xml, "application/xml");
  } catch {
    throw new Error(
      "That DOCX contains damaged document information. Save a fresh copy in Word or LibreOffice and try again.",
    );
  }
}

function elements(root: Element, name: string): Element[] {
  return Array.from(root.getElementsByTagName("*")).filter((element) => element.localName === name);
}

export function isPageNumberLine(line: string): boolean {
  return (
    /^(?:page\s*)?\d+\s*(?:of|\/)\s*\d+$/i.test(line.trim()) ||
    /^page\s+\d+$/i.test(line.trim()) ||
    /^[\s–—-]*\d+[\s–—-]*$/.test(line.trim())
  );
}

/** Read only visible text, never field instructions or deleted text. */
function paragraphText(paragraph: Element): string {
  let text = "";
  const fields: string[] = [];
  function visit(node: Node) {
    if (node.nodeType !== 1) return;
    const element = node as Element;
    const name = element.localName;
    if (
      name === "del" ||
      name === "pPr" ||
      name === "rPr" ||
      (name === "p" && element !== paragraph)
    )
      return;
    if (
      name === "fldSimple" &&
      /\b(?:PAGE|NUMPAGES|SECTIONPAGES)\b/i.test(element.getAttribute("w:instr") ?? "")
    )
      return;
    if (name === "fldChar") {
      const type = element.getAttribute("w:fldCharType");
      if (type === "begin") fields.push("");
      if (type === "end") fields.pop();
      return;
    }
    if (name === "instrText") {
      const index = fields.length - 1;
      if (index >= 0) fields[index] = (fields[index] ?? "") + (element.textContent ?? "");
      return;
    }
    if (fields.some((field) => /\b(?:PAGE|NUMPAGES|SECTIONPAGES)\b/i.test(field))) return;
    if (name === "t") {
      text += element.textContent ?? "";
      return;
    }
    if (name === "tab") text += "\t";
    if (name === "br" || name === "cr") text += "\n";
    if (name === "noBreakHyphen") text += "-";
    for (const child of Array.from(element.childNodes)) visit(child);
  }
  visit(paragraph);
  return text
    .replace(/\u00a0/g, " ")
    .replace(/ {2,}/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .trim();
}

function xmlLines(root: Element, marginal = false): string[] {
  return elements(root, "p").flatMap((paragraph) => {
    let text = paragraphText(paragraph);
    if (marginal && /\b(?:PAGE|NUMPAGES|SECTIONPAGES)\b/.test(paragraph.toString())) {
      text = text.replace(/(?:\t|\s{2,})?\bPage\s*(?:\d+)?\s*(?:(?:of|\/)\s*\d*)?\s*$/i, "").trim();
    }
    if (!text || (marginal && (isPageNumberLine(text) || /^(?:page\s*)?(?:of|\/)$/i.test(text))))
      return [];
    return [elements(paragraph, "numPr").length ? `• ${text}` : text];
  });
}

/** Keep contacts once at the top, preserve non-pagination footer content, and follow section references. */
export function extractDocxText(bytes: Uint8Array): string {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, { filter: (file) => DOCX_TEXT_FILE.test(file.name) });
  } catch {
    throw new Error(
      "That DOCX file couldn't be opened. Try saving a fresh copy and uploading it again.",
    );
  }
  const bodyBytes = files["word/document.xml"];
  if (!bodyBytes) throw new Error("That DOCX file doesn't contain a readable Word document.");
  const bodyRoot = readXml(strFromU8(bodyBytes)).documentElement;
  if (!bodyRoot || bodyRoot.localName !== "document")
    throw new Error("That DOCX file doesn't contain a readable Word document.");
  const bodies = elements(bodyRoot, "body");
  const body = bodies[0];
  if (!body) throw new Error("That DOCX file doesn't contain a readable Word document.");
  const bodyLines = xmlLines(body);
  if (!bodyLines.length)
    throw new Error("That DOCX has no readable resume body. Try a PDF or paste the text instead.");

  const refs = [...elements(bodyRoot, "headerReference"), ...elements(bodyRoot, "footerReference")];
  const relBytes = files["word/_rels/document.xml.rels"];
  let names: string[];
  if (refs.length) {
    if (!relBytes)
      throw new Error(
        "That DOCX is missing its header or footer references. Save a fresh copy and try again.",
      );
    const relRoot = readXml(strFromU8(relBytes)).documentElement;
    const relationships = relRoot ? elements(relRoot, "Relationship") : [];
    names = refs.map((ref) => {
      const relation = relationships.find(
        (rel) => rel.getAttribute("Id") === ref.getAttribute("r:id"),
      );
      const target = relation?.getAttribute("Target") ?? "";
      const path = target.startsWith("/") ? target.slice(1) : `word/${target.replace(/^\.\//, "")}`;
      if (
        relation?.getAttribute("TargetMode") === "External" ||
        !/^word\/(?:header|footer)\d*\.xml$/.test(path) ||
        !files[path]
      ) {
        throw new Error(
          "That DOCX has an unreadable header or footer. Save a fresh copy and try again.",
        );
      }
      return path;
    });
  } else {
    // Old exports may omit relationships; only use this fallback when no relationships file exists.
    names = relBytes
      ? []
      : Object.keys(files).filter((name) => /\/(?:header|footer)\d*\.xml$/.test(name));
  }
  names = [...new Set(names)].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  const key = (line: string) => line.replace(/\s+/g, " ").trim().toLowerCase();
  const seen = new Set(bodyLines.map(key));
  const compact = (line: string) => line.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const bodyKeys = bodyLines.map(compact);
  const header: string[] = [];
  const footer: string[] = [];
  for (const name of names) {
    const content = files[name];
    if (!content) continue;
    const root = readXml(strFromU8(content)).documentElement;
    if (!root) continue;
    for (const line of xmlLines(root, true)) {
      const parts = line
        .split(/[|\t\n]+/)
        .map(compact)
        .filter(Boolean);
      if (
        seen.has(key(line)) ||
        (parts.length > 0 &&
          parts.every((part) => bodyKeys.some((bodyKey) => bodyKey.includes(part))))
      )
        continue;
      seen.add(key(line));
      // Contact information sometimes lives in a footer; don't lose it or leave it after experience.
      if (
        name.includes("/header") ||
        /@|https?:|www\.|linkedin\.com|\+?\d[\d ().-]{7,}\d/i.test(line)
      )
        header.push(line);
      else footer.push(line);
    }
  }
  const contactOnly =
    header.length > 0 &&
    header.every((line) => /@|https?:|www\.|linkedin\.com|\+?\d[\d ().-]{7,}\d/i.test(line));
  const firstBodyLine = bodyLines[0] ?? "";
  const startsWithName =
    /^[\p{L} .'-]{3,70}$/u.test(firstBodyLine) &&
    !/^(?:summary|profile|experience|professional experience|work experience|education|skills|technical skills|qualifications|objective)$/i.test(
      firstBodyLine,
    );
  if (contactOnly && startsWithName) {
    return [[firstBodyLine, ...header].join("\n"), bodyLines.slice(1).join("\n"), footer.join("\n")]
      .filter(Boolean)
      .join("\n\n")
      .trim();
  }
  return [header.join("\n"), bodyLines.join("\n"), footer.join("\n")]
    .filter(Boolean)
    .join("\n\n")
    .trim();
}

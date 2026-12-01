import { strToU8, zipSync } from "fflate";
import { describe, expect, it } from "vitest";

import { extractDocxText } from "./docx-text";

function makeDocx(documentXml: string, headerXml?: string): Uint8Array {
  return zipSync({
    "word/document.xml": strToU8(
      documentXml.replace(
        "<w:document>",
        '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
      ),
    ),
    ...(headerXml
      ? {
          "word/header1.xml": strToU8(
            headerXml.replace(
              "<w:hdr>",
              '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">',
            ),
          ),
        }
      : {}),
  });
}

describe("extractDocxText", () => {
  it("reads DOCX body text, lists, tabs, entities, and contact headers", () => {
    const bytes = makeDocx(
      `<w:document><w:body>
        <w:p><w:r><w:t>EXPERIENCE</w:t></w:r></w:p>
        <w:p><w:pPr><w:numPr/></w:pPr><w:r><w:t>Built APIs &amp; led migrations</w:t></w:r></w:p>
        <w:p><w:r><w:t>Senior Engineer</w:t></w:r><w:r><w:tab/></w:r><w:r><w:t>2020&#x2013;2026</w:t></w:r></w:p>
      </w:body></w:document>`,
      `<w:hdr><w:p><w:r><w:t>Michael Gilmore</w:t></w:r></w:p><w:p><w:r><w:t>mike@example.com</w:t></w:r></w:p></w:hdr>`,
    );

    expect(extractDocxText(bytes)).toBe(
      "Michael Gilmore\nmike@example.com\n\nEXPERIENCE\n• Built APIs & led migrations\nSenior Engineer\t2020–2026",
    );
  });

  it("rejects ZIP files without a Word document body", () => {
    const bytes = zipSync({ "word/header1.xml": strToU8("<w:hdr/>") });
    expect(() => extractDocxText(bytes)).toThrow("doesn't contain a readable Word document");
  });
});

const w = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
const r = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
function sections(body: string, header: string, footer = "", extra: Record<string, string> = {}) {
  return zipSync(
    Object.fromEntries(
      Object.entries({
        "word/document.xml": `<w:document ${w} ${r}><w:body>${body}<w:sectPr><w:headerReference r:id="h"/><w:footerReference r:id="f"/></w:sectPr></w:body></w:document>`,
        "word/_rels/document.xml.rels":
          '<Relationships><Relationship Id="h" Target="header2.xml"/><Relationship Id="f" Target="footer1.xml"/></Relationships>',
        "word/header2.xml": `<w:hdr ${w}>${header}</w:hdr>`,
        "word/footer1.xml": `<w:ftr ${w}>${footer}</w:ftr>`,
        ...extra,
      }).map(([name, xml]) => [name, strToU8(xml)]),
    ),
  );
}
const p = (text: string) => `<w:p><w:r><w:t>${text}</w:t></w:r></w:p>`;

describe("DOCX header/footer safeguards", () => {
  it("deduplicates a combined running contact header against separate body lines and removes the PAGE field", () => {
    const field =
      '<w:r><w:tab/><w:t>Page </w:t></w:r><w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText> PAGE </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>2</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>';
    const bytes = sections(
      p("Alex Candidate") + p("Boston | 555-123-4567 | alex@example.com") + p("EXPERIENCE"),
      `<w:p><w:r><w:t>Alex Candidate | alex@example.com | 555-123-4567</w:t></w:r>${field}</w:p>`,
      p("Version 1.1"),
    );
    expect(extractDocxText(bytes)).toBe(
      "Alex Candidate\nBoston | 555-123-4567 | alex@example.com\nEXPERIENCE\n\nVersion 1.1",
    );
  });
  it("preserves contact info found only in a footer, without standalone pagination", () => {
    expect(
      extractDocxText(
        sections(
          p("Alex Candidate") + p("EXPERIENCE"),
          "",
          p("alex@example.com") + p("Page 2 of 2"),
        ),
      ),
    ).toBe("Alex Candidate\nalex@example.com\n\nEXPERIENCE");
  });
  it("ignores orphan headers that are not referenced by a section", () => {
    expect(
      extractDocxText(
        sections(p("EXPERIENCE"), p("Alex Candidate"), "", {
          "word/header99.xml": `<w:hdr ${w}>${p("Wrong Candidate")}</w:hdr>`,
        }),
      ),
    ).toBe("Alex Candidate\n\nEXPERIENCE");
  });
  it("preserves hyperlink text, omits deleted text and simple page fields", () => {
    const header = `<w:p><w:fldSimple w:instr="PAGE"><w:r><w:t>4</w:t></w:r></w:fldSimple></w:p>`;
    const body = `<w:p><w:del><w:r><w:delText>Wrong Name</w:delText></w:r></w:del><w:hyperlink><w:r><w:t>alex@example.com</w:t></w:r></w:hyperlink></w:p>`;
    expect(extractDocxText(sections(body, header))).toBe("alex@example.com");
  });
  it("rejects damaged XML", () => {
    const bytes = zipSync({
      "word/document.xml": strToU8(`<w:document ${w}><w:body><w:p></w:body></w:document>`),
    });
    expect(() => extractDocxText(bytes)).toThrow("damaged document information");
  });
  it("rejects missing referenced headers rather than silently losing contacts", () => {
    const bytes = sections(p("EXPERIENCE"), "", "", {
      "word/_rels/document.xml.rels":
        '<Relationships><Relationship Id="f" Target="footer1.xml"/></Relationships>',
    });
    expect(() => extractDocxText(bytes)).toThrow("unreadable header or footer");
  });
  it("does not remove substantive footer text ending with a surname Page", () => {
    expect(
      extractDocxText(sections(p("EXPERIENCE"), p("Alex Candidate"), p("Reference: Jane Page"))),
    ).toContain("Reference: Jane Page");
  });
});

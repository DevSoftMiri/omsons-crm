// Minimal .xlsx (Office Open XML) writer.
//
// An .xlsx file is a ZIP archive of XML parts. Everything here is written with
// the ZIP "stored" (uncompressed) method, which Excel, LibreOffice and Google
// Sheets all accept, so the browser needs no compression library and the app
// needs no spreadsheet dependency. Export sizes in this CRM are small enough
// that skipping compression costs nothing noticeable.

export type XlsxValue = string | number | Date | null | undefined;
export type XlsxColumn = { header: string; width?: number };

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let index = 0; index < 256; index += 1) {
    let value = index;
    for (let bit = 0; bit < 8; bit += 1)
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    table[index] = value >>> 0;
  }
  return table;
})();

const crc32 = (bytes: Uint8Array) => {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
};

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    // Control characters are not legal in XML and make Excel refuse the file.
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");

const columnName = (index: number) => {
  let name = "";
  let remaining = index + 1;
  while (remaining > 0) {
    const part = (remaining - 1) % 26;
    name = String.fromCharCode(65 + part) + name;
    remaining = Math.floor((remaining - 1) / 26);
  }
  return name;
};

// Excel counts days from 1899-12-30 (its 1900 leap-year quirk included).
const EXCEL_EPOCH = Date.UTC(1899, 11, 30);
const toExcelSerial = (date: Date) =>
  (date.getTime() - date.getTimezoneOffset() * 60000 - EXCEL_EPOCH) / 86400000;

const cellXml = (reference: string, value: XlsxValue, headerRow: boolean) => {
  if (headerRow)
    return `<c r="${reference}" s="1" t="inlineStr"><is><t xml:space="preserve">${escapeXml(String(value ?? ""))}</t></is></c>`;
  if (value === null || value === undefined || value === "") return "";
  if (value instanceof Date)
    return Number.isNaN(value.getTime())
      ? ""
      : `<c r="${reference}" s="2"><v>${toExcelSerial(value)}</v></c>`;
  if (typeof value === "number")
    return Number.isFinite(value) ? `<c r="${reference}"><v>${value}</v></c>` : "";
  return `<c r="${reference}" t="inlineStr"><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
};

const sheetXml = (columns: XlsxColumn[], rows: XlsxValue[][]) => {
  const cols = columns.length
    ? `<cols>${columns
        .map(
          (column, index) =>
            `<col min="${index + 1}" max="${index + 1}" width="${column.width ?? 18}" customWidth="1"/>`,
        )
        .join("")}</cols>`
    : "";
  const allRows = [columns.map((column) => column.header), ...rows];
  const body = allRows
    .map(
      (row, rowIndex) =>
        `<row r="${rowIndex + 1}">${row
          .map((value, cellIndex) =>
            cellXml(
              `${columnName(cellIndex)}${rowIndex + 1}`,
              value,
              rowIndex === 0,
            ),
          )
          .join("")}</row>`,
    )
    .join("");
  const lastCell = `${columnName(Math.max(columns.length - 1, 0))}${allRows.length}`;
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><dimension ref="A1:${lastCell}"/><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>${cols}<sheetData>${body}</sheetData><autoFilter ref="A1:${lastCell}"/></worksheet>`;
};

// Excel rejects a sheet name over 31 characters or containing : \ / ? * [ ]
const safeSheetName = (name: string) =>
  (name.replace(/[:\\/?*[\]]/g, " ").trim() || "Sheet1").slice(0, 31);

const parts = (sheetName: string, sheet: string) => [
  {
    name: "[Content_Types].xml",
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`,
  },
  {
    name: "_rels/.rels",
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
  },
  {
    name: "xl/workbook.xml",
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${escapeXml(sheetName)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
  },
  {
    name: "xl/_rels/workbook.xml.rels",
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
  },
  {
    // Style 0: default. Style 1: bold header. Style 2: short date (numFmtId 14).
    name: "xl/styles.xml",
    content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="14" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs></styleSheet>`,
  },
  { name: "xl/worksheets/sheet1.xml", content: sheet },
];

const zip = (files: Array<{ name: string; content: string }>) => {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const central: Uint8Array[] = [];
  let offset = 0;

  const header = (size: number) => {
    const buffer = new ArrayBuffer(size);
    return { view: new DataView(buffer), bytes: new Uint8Array(buffer) };
  };

  for (const file of files) {
    const name = encoder.encode(file.name);
    const content = encoder.encode(file.content);
    const checksum = crc32(content);

    const local = header(30);
    local.view.setUint32(0, 0x04034b50, true);
    local.view.setUint16(4, 20, true); // version needed
    local.view.setUint16(6, 0x0800, true); // UTF-8 file names
    local.view.setUint16(8, 0, true); // stored, no compression
    local.view.setUint32(14, checksum, true);
    local.view.setUint32(18, content.length, true);
    local.view.setUint32(22, content.length, true);
    local.view.setUint16(26, name.length, true);
    chunks.push(local.bytes, name, content);

    const entry = header(46);
    entry.view.setUint32(0, 0x02014b50, true);
    entry.view.setUint16(4, 20, true);
    entry.view.setUint16(6, 20, true);
    entry.view.setUint16(8, 0x0800, true);
    entry.view.setUint16(10, 0, true);
    entry.view.setUint32(16, checksum, true);
    entry.view.setUint32(20, content.length, true);
    entry.view.setUint32(24, content.length, true);
    entry.view.setUint16(28, name.length, true);
    entry.view.setUint32(42, offset, true);
    central.push(entry.bytes, name);

    offset += local.bytes.length + name.length + content.length;
  }

  const centralSize = central.reduce((total, part) => total + part.length, 0);
  const end = header(22);
  end.view.setUint32(0, 0x06054b50, true);
  end.view.setUint16(8, files.length, true);
  end.view.setUint16(10, files.length, true);
  end.view.setUint32(12, centralSize, true);
  end.view.setUint32(16, offset, true);

  // Flatten into one buffer: Blob parts must each own a plain ArrayBuffer.
  const all = [...chunks, ...central, end.bytes];
  const archive = new Uint8Array(
    new ArrayBuffer(all.reduce((total, part) => total + part.length, 0)),
  );
  let cursor = 0;
  for (const part of all) {
    archive.set(part, cursor);
    cursor += part.length;
  }
  return new Blob([archive], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
};

/** Build an .xlsx workbook with one sheet and hand it to the browser. */
export function downloadXlsx({
  fileName,
  sheetName = "Sheet1",
  columns,
  rows,
}: {
  fileName: string;
  sheetName?: string;
  columns: XlsxColumn[];
  rows: XlsxValue[][];
}) {
  const name = safeSheetName(sheetName);
  const blob = zip(parts(name, sheetXml(columns, rows)));
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName.endsWith(".xlsx") ? fileName : `${fileName}.xlsx`;
  document.body.append(link);
  link.click();
  link.remove();
  // Revoke on the next tick so the download has certainly started.
  setTimeout(() => URL.revokeObjectURL(url), 0);
}

import fs from 'fs';
import path from 'path';
import puppeteer from 'puppeteer';
import { Document, Packer, Paragraph, TextRun, HeadingLevel } from 'docx';
import { PatentApplication } from 'patentforge-shared';

export class ExportService {
  private storagePath = process.env.EXPORT_STORAGE_PATH || '/tmp/patentforge-exports';

  constructor() {
    fs.mkdirSync(this.storagePath, { recursive: true });
  }

  async exportDocx(patent: PatentApplication): Promise<string> {
    const doc = new Document({
      sections: [{
        properties: {},
        children: [
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'TITLE OF THE INVENTION' }),
          new Paragraph(patent.sections.title),
          ...(patent.sections.crossReference ? [new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'CROSS-REFERENCE TO RELATED APPLICATIONS' }), new Paragraph(patent.sections.crossReference)] : []),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'FIELD OF THE INVENTION' }),
          new Paragraph(patent.sections.field),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'BACKGROUND OF THE INVENTION' }),
          ...patent.sections.background.split('\n\n').map(p => new Paragraph(p)),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'SUMMARY OF THE INVENTION' }),
          new Paragraph(patent.sections.summary),
          ...(patent.sections.briefDescription ? [new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'BRIEF DESCRIPTION OF THE DRAWINGS' }), new Paragraph(patent.sections.briefDescription)] : []),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'DETAILED DESCRIPTION OF PREFERRED EMBODIMENTS' }),
          new Paragraph(patent.sections.detailedDescription),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'CLAIMS' }),
          ...patent.sections.claims.map(c => new Paragraph({ children: [new TextRun({ text: `${c.number}. `, bold: true }), new TextRun(c.text)] })),
          new Paragraph({ heading: HeadingLevel.HEADING_1, text: 'ABSTRACT' }),
          new Paragraph(patent.sections.abstract),
        ],
      }],
    });

    const file = path.join(this.storagePath, `${patent.id}-v${patent.version}.docx`);
    const buffer = await Packer.toBuffer(doc);
    fs.writeFileSync(file, buffer);
    return file;
  }

  async exportPdf(patent: PatentApplication): Promise<string> {
    const html = `<html><body><h1>TITLE OF THE INVENTION</h1><p>${patent.sections.title}</p><h1>FIELD OF THE INVENTION</h1><p>${patent.sections.field}</p><h1>BACKGROUND OF THE INVENTION</h1><p>${patent.sections.background}</p><h1>SUMMARY OF THE INVENTION</h1><p>${patent.sections.summary}</p><h1>DETAILED DESCRIPTION OF PREFERRED EMBODIMENTS</h1><p>${patent.sections.detailedDescription}</p><h1>CLAIMS</h1><ol>${patent.sections.claims.map(c => `<li>${c.text}</li>`).join('')}</ol><h1>ABSTRACT</h1><p>${patent.sections.abstract}</p></body></html>`;
    const browser = await puppeteer.launch({ headless: 'new' });
    const page = await browser.newPage();
    await page.setContent(html, { waitUntil: 'networkidle0' });
    const file = path.join(this.storagePath, `${patent.id}-v${patent.version}.pdf`);
    await page.pdf({ path: file, format: 'Letter', margin: { top: '1in', right: '1in', bottom: '1in', left: '1in' } });
    await browser.close();
    return file;
  }
}

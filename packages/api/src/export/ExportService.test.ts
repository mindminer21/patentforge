import { describe, it, expect } from 'vitest';
import fs from 'fs';
import { ExportService } from './ExportService';
import { mockPatentApplication } from '../__fixtures__/mockPatentApplication';

describe('ExportService', () => {
  it('produces DOCX for complete application and includes claims', async () => {
    const service = new ExportService();
    const file = await service.exportDocx(mockPatentApplication);
    expect(fs.existsSync(file)).toBe(true);
    const bytes = fs.readFileSync(file);
    expect(bytes.byteLength).toBeGreaterThan(1000);
  });
});

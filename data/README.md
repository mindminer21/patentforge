# PatentForge RAG Data

Place extracted text files here for MPEP chapters, Slusky excerpts, and sample claims.

Suggested workflow:
1. Store source PDFs under `data/raw/`.
2. Convert PDFs to text with tools like `pdf-parse` or `pdfjs-dist`.
3. Write normalized text files under paths like:
   - `data/mpep/chapter-2100/section-2163.txt`
   - `data/slusky/chapter-3/section-claim-drafting.md`
4. Run ingestion:

```bash
tsx scripts/ingest-rag.ts --source ./data --collection patent_reference
```

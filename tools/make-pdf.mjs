// Renders the open cheat sheet page to shots/sopavo-cheat-sheet.pdf (committed to the repo root after review).
import { chromium } from 'playwright'; import fs from 'fs';
const SITE = (process.env.SITE || 'https://sopavo.com/').replace(/\/?$/, '/');
fs.mkdirSync('shots', { recursive: true });
const browser = await chromium.launch(); const page = await browser.newPage();
await page.goto(SITE + 'cheat-sheet.html', { waitUntil: 'networkidle' });
await page.emulateMedia({ media: 'print' });
await page.pdf({ path: 'shots/sopavo-cheat-sheet.pdf', format: 'A4', printBackground: true, margin: { top: '14mm', bottom: '14mm', left: '14mm', right: '14mm' } });
await browser.close(); console.log('pdf ok', fs.statSync('shots/sopavo-cheat-sheet.pdf').size);

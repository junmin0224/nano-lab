#!/usr/bin/env node
// Fetch live data from cs.kku.ac.kr (GLOCAL CS dept) and write JSON feeds for the prototype.
// Requires Node 18+ (global fetch). No external deps.

import { writeFile, mkdir } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, '..');
const outDir = join(root, 'prototype/kku-site/data');
const site = 'https://cs.kku.ac.kr';

const boards = [
  { key: 'notices', menu: 140, siteNo: 23, boardSeq: 3, limit: 9 },
  { key: 'student', menu: 170, siteNo: 23, boardSeq: 5, limit: 6 },
  { key: 'free',    menu: 160, siteNo: 23, boardSeq: 4, limit: 6 },
];

async function fetchBoard({ menu, siteNo, boardSeq, pageNo = 1 }) {
  const url = `${site}/ajax/FR_SVC/BBSViewList2.do`;
  const body = new URLSearchParams({ MENU_ID: String(menu), SITE_NO: String(siteNo), BOARD_SEQ: String(boardSeq), pageNo: String(pageNo) });
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-Requested-With': 'XMLHttpRequest' }, body });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function mapItems(json, { menu, siteNo, boardSeq }) {
  const list = json?.data?.list || [];
  return list.map(it => ({
    title: (it.SUBJECT || '').trim(),
    url: `${site}/cms/FR_CON/BoardView.do?MENU_ID=${menu}&SITE_NO=${siteNo}&BOARD_SEQ=${boardSeq}&BBS_SEQ=${it.BBS_SEQ}`,
    date: (it.WRITE_DT || '').slice(0, 10),
    date_kr: it.WRITE_DATE || '',
  }));
}

async function fetchAbout() {
  const url = `${site}/cms/FR_CON/index.do?MENU_ID=20`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const title = (html.match(/<title>([^<]+)<\/title>/i) || [])[1] || '학과안내';
  const p = (html.match(/<h4[^>]*>\s*학과안내\s*<\/h4>[\s\S]*?<p>([\s\S]*?)<\/p>/i) || [])[1] || '';
  const snippet = p.replace(/<br\s*\/?>(\r?\n)?/gi, ' ').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g,'&').replace(/\s+/g, ' ').trim();
  return { title, url, snippet };
}

async function fetchFaculty() {
  const url = `${site}/cms/FR_CON/index.do?MENU_ID=30`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const html = await res.text();
  const blocks = html.split(/<div\s+class=\"faculty_item\"/i).slice(1);
  const items = blocks.map(b => {
    const block = '<div class="faculty_item' + b;
    const img = (block.match(/<img[^>]+src=\"([^\"]+)\"[^>]*alt=\"([^\"]*)\"/i) || [])[1];
    const altName = (block.match(/<img[^>]+src=\"[^\"]+\"[^>]*alt=\"([^\"]*)\"/i) || [])[1];
    const name = (block.match(/<strong[^>]*class=\"st_span2\"[^>]*>([^<]+)<\/strong>/i) || [])[1] || altName || '';
    const enName = (block.match(/<span[^>]*class=\"st_span3\"[^>]*>([^<]+)<\/span>/i) || [])[1] || '';
    const email = (block.match(/href=\"mailto:([^\"]+)\"/i) || [])[1] || '';
    const phone = (block.match(/<span[^>]*class=\"ico_phone\"[^>]*>([^<]+)<\/span>/i) || [])[1] || '';
    const office = (block.match(/<span[^>]*class=\"ico_loc\"[^>]*>([^<]+)<\/span>/i) || [])[1] || '';
    const detail = (block.match(/<div\s+class=\"link_more\"[\s\S]*?<a[^>]+href=\"([^\"]+)\"/i) || [])[1] || '';
    return { name: name.trim(), enName: enName.trim(), photo: img ? (img.startsWith('http') ? img : site + img) : '', email: email.trim(), phone: phone.trim(), office: office.trim(), profileUrl: detail ? (detail.startsWith('http') ? detail : site + detail) : '' };
  }).filter(x => x.name);
  return items;
}

async function main() {
  await mkdir(outDir, { recursive: true });
  for (const b of boards) {
    const j = await fetchBoard(b);
    const items = mapItems(j, b).slice(0, b.limit || 10);
    await writeFile(join(outDir, `${b.key}.json`), JSON.stringify(items, null, 2));
    console.log(`Wrote ${b.key}.json (${items.length})`);
  }
  const about = await fetchAbout();
  await writeFile(join(outDir, 'about.json'), JSON.stringify(about, null, 2));
  console.log('Wrote about.json');

  const faculty = await fetchFaculty();
  await writeFile(join(outDir, 'faculty.json'), JSON.stringify(faculty, null, 2));
  console.log(`Wrote faculty.json (${faculty.length})`);

  // Build simple stats based on counts (no fabricated numbers)
  const stats = [];
  const read = key => import('node:fs/promises').then(m => m.readFile(join(outDir, key + '.json'), 'utf8')).then(JSON.parse).catch(() => []);
  const [n, s, f, prof] = await Promise.all(['notices','student','free','faculty'].map(read));
  stats.push({ label: '공지(최근)', value: String(n.length || 0) });
  stats.push({ label: '학생회 소식(최근)', value: String(s.length || 0) });
  stats.push({ label: '자유게시판(최근)', value: String(f.length || 0) });
  stats.push({ label: '교수진', value: String(prof.length || 0) });
  await writeFile(join(outDir, 'stats.json'), JSON.stringify(stats, null, 2));
  console.log('Wrote stats.json');
}

main().catch(e => { console.error(e); process.exit(1); });


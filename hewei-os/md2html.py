#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Minimal Markdown -> standalone HTML converter for the design doc."""
import re, sys, html, io

def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r'`([^`]+)`', r'<code>\1</code>', s)
    s = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', s)
    return s

def convert(md):
    lines = md.split('\n')
    out = []
    i = 0
    n = len(lines)
    toc = []

    def is_table_start(idx):
        if idx + 1 >= n: return False
        a, b = lines[idx], lines[idx+1]
        return a.strip().startswith('|') and re.match(r'^\s*\|[\s:\-|]+\|\s*$', b) is not None

    while i < n:
        line = lines[i]
        s = line.rstrip()

        # code fence
        if s.strip().startswith('```'):
            i += 1
            buf = []
            while i < n and not lines[i].strip().startswith('```'):
                buf.append(lines[i])
                i += 1
            i += 1
            out.append('<pre class="ascii"><code>' + html.escape('\n'.join(buf)) + '</code></pre>')
            continue

        # hr
        if re.match(r'^\s*---+\s*$', s):
            out.append('<hr>')
            i += 1
            continue

        # table
        if is_table_start(i):
            header = [c.strip() for c in s.strip().strip('|').split('|')]
            i += 2
            rows = []
            while i < n and lines[i].strip().startswith('|'):
                cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
                rows.append(cells)
                i += 1
            t = ['<div class="tw"><table>', '<thead><tr>']
            for h in header:
                t.append('<th>' + inline(h) + '</th>')
            t.append('</tr></thead><tbody>')
            for r in rows:
                t.append('<tr>')
                for c in r:
                    t.append('<td>' + inline(c) + '</td>')
                t.append('</tr>')
            t.append('</tbody></table></div>')
            out.append('\n'.join(t))
            continue

        # headings
        m = re.match(r'^(#{1,4})\s+(.*)$', s)
        if m:
            lvl = len(m.group(1))
            txt = m.group(2).strip()
            anchor = 'h%d-%d' % (lvl, len(out))
            if lvl == 1:
                out.append('<h1 id="%s">%s</h1>' % (anchor, inline(txt)))
            elif lvl == 2:
                toc.append((2, anchor, txt))
                out.append('<h2 id="%s">%s</h2>' % (anchor, inline(txt)))
            elif lvl == 3:
                toc.append((3, anchor, txt))
                out.append('<h3 id="%s">%s</h3>' % (anchor, inline(txt)))
            else:
                out.append('<h4 id="%s">%s</h4>' % (anchor, inline(txt)))
            i += 1
            continue

        # blockquote
        if s.strip().startswith('>'):
            buf = []
            while i < n and lines[i].strip().startswith('>'):
                buf.append(re.sub(r'^\s*>\s?', '', lines[i]))
                i += 1
            out.append('<blockquote>' + inline(' '.join(buf)) + '</blockquote>')
            continue

        # ordered list
        if re.match(r'^\s*\d+\.\s+', s):
            items = []
            while i < n and re.match(r'^\s*\d+\.\s+', lines[i]):
                items.append(re.sub(r'^\s*\d+\.\s+', '', lines[i]))
                i += 1
            out.append('<ol>' + ''.join('<li>' + inline(x) + '</li>' for x in items) + '</ol>')
            continue

        # unordered list
        if re.match(r'^\s*[-*]\s+', s):
            items = []
            while i < n and re.match(r'^\s*[-*]\s+', lines[i]):
                items.append(re.sub(r'^\s*[-*]\s+', '', lines[i]))
                i += 1
            out.append('<ul>' + ''.join('<li>' + inline(x) + '</li>' for x in items) + '</ul>')
            continue

        # blank
        if not s.strip():
            i += 1
            continue

        # paragraph (merge consecutive non-special lines)
        buf = [s]
        i += 1
        while i < n:
            nxt = lines[i].rstrip()
            if (not nxt.strip() or nxt.strip().startswith('#') or nxt.strip().startswith('|')
                or nxt.strip().startswith('```') or nxt.strip().startswith('>')
                or re.match(r'^\s*[-*]\s+', nxt) or re.match(r'^\s*\d+\.\s+', nxt)
                or re.match(r'^\s*---+\s*$', nxt)):
                break
            buf.append(nxt)
            i += 1
        out.append('<p>' + inline(' '.join(buf)) + '</p>')

    return '\n'.join(out), toc

def build_toc(toc):
    n2 = sum(1 for lvl, _, _ in toc if lvl == 2)
    n3 = sum(1 for lvl, _, _ in toc if lvl == 3)
    parts = ['<details class="toc"><summary>目录 · %d 章 / %d 小节（点击展开）</summary><ol>' % (n2, n3)]
    for lvl, anchor, txt in toc:
        if lvl == 2:
            parts.append('<li class="l2"><a href="#%s">%s</a></li>' % (anchor, html.escape(txt)))
        else:
            parts.append('<li class="l3"><a href="#%s">%s</a></li>' % (anchor, html.escape(txt)))
    parts.append('</ol></details>')
    return '\n'.join(parts)

CSS = """
:root{
  --bg:#f7f6f3; --paper:#fff; --ink:#1c1c1e; --muted:#6b6b70;
  --line:#e6e3dc; --accent:#b4442b; --accent-soft:#f6ece7; --head:#2a2a2e;
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);
  font-family:"PingFang SC","Hiragino Sans GB","Microsoft YaHei","Source Han Sans SC",system-ui,sans-serif;
  font-size:15.5px;line-height:1.85;letter-spacing:.01em}
.wrap{max-width:1180px;margin:0 auto;padding:48px 28px 96px}
.paper{background:var(--paper);border:1px solid var(--line);border-radius:16px;
  padding:56px 64px 72px;box-shadow:0 1px 2px rgba(0,0,0,.03),0 12px 40px -24px rgba(0,0,0,.18)}
h1{font-size:30px;line-height:1.35;margin:0 0 8px;color:var(--head);letter-spacing:-.01em;font-weight:700}
h1+p{margin:2px 0 30px;font-size:16.5px;color:var(--muted);letter-spacing:.02em}
h1+p strong{color:var(--muted);font-weight:500}
h2{font-size:22px;margin:52px 0 16px;padding-top:20px;border-top:1px solid var(--line);
  color:var(--head);font-weight:700;letter-spacing:-.01em}
h3{font-size:17.5px;margin:34px 0 12px;color:var(--head);font-weight:700}
h4{font-size:15.5px;margin:24px 0 8px;color:var(--head);font-weight:700}
p{margin:0 0 14px}
strong{color:var(--head);font-weight:600}
hr{border:0;border-top:1px dashed var(--line);margin:36px 0}
blockquote{margin:18px 0;padding:12px 18px;background:var(--accent-soft);
  border-left:3px solid var(--accent);border-radius:0 8px 8px 0;color:#5b3a30;font-size:14.5px}
code{font-family:"SF Mono",Menlo,Consolas,monospace;font-size:.88em;
  background:#f2f1ee;padding:1.5px 5px;border-radius:4px;color:#8a3b26}
pre.ascii{background:#1e1e22;color:#e8e6e1;padding:18px 20px;border-radius:10px;
  overflow-x:auto;line-height:1.55;font-size:12.8px;margin:18px 0}
pre.ascii code{background:none;color:inherit;padding:0;font-size:inherit}
ul,ol{margin:8px 0 16px;padding-left:1.5em}
li{margin:5px 0}
li::marker{color:var(--accent)}
.tw{overflow-x:auto;margin:16px 0 22px;border:1px solid var(--line);border-radius:10px}
table{border-collapse:collapse;width:100%;font-size:13.6px;line-height:1.65;background:#fff}
thead th{background:#faf9f6;color:var(--head);font-weight:600;text-align:left;
  padding:11px 13px;border-bottom:1px solid var(--line);white-space:nowrap}
tbody td{padding:10px 13px;border-bottom:1px solid #f0eee9;vertical-align:top}
tbody tr:last-child td{border-bottom:0}
tbody tr:nth-child(even){background:#fcfbf9}
tbody tr:hover{background:var(--accent-soft)}
.toc{background:#fff;border:1px solid var(--line);border-radius:12px;padding:14px 22px;
  margin:0 0 32px}
.toc[open]{padding:18px 26px 22px}
.toc summary{cursor:pointer;font-size:13px;letter-spacing:.06em;color:var(--muted);
  list-style:none;padding:4px 0;user-select:none}
.toc summary::-webkit-details-marker{display:none}
.toc summary::before{content:"▸ ";color:var(--accent)}
.toc[open] summary::before{content:"▾ "}
.toc summary:hover{color:var(--accent)}
.toc ol{list-style:none;margin:10px 0 0;padding:0;font-size:13.5px;
  columns:2;column-gap:40px}
.toc li{margin:3px 0;break-inside:avoid}
.toc li.l3{padding-left:14px;color:var(--muted)}
.toc a{color:#3a3a3e;text-decoration:none;border-bottom:1px solid transparent}
.toc a:hover{color:var(--accent);border-bottom-color:var(--accent)}
.toc li.l2>a{font-weight:600;color:var(--head)}
@media (max-width:760px){ .toc ol{columns:1} }
.meta{font-size:13px;color:var(--muted);margin-top:18px;padding-top:16px;border-top:1px solid var(--line)}
@media print{
  body{background:#fff;font-size:11pt}
  .wrap{max-width:none;padding:0}
  .paper{border:0;box-shadow:none;padding:0}
  .toc{display:none}
  h2{page-break-after:avoid}
  .tw,pre.ascii,table{page-break-inside:avoid}
  table{font-size:9pt}
}
@media (max-width:760px){
  .wrap{padding:16px 10px 60px}
  .paper{padding:28px 18px 48px;border-radius:10px}
  .toc{columns:1}
  h1{font-size:23px}
  h2{font-size:19px}
  body{font-size:15px}
}
"""

def main():
    src, dst = sys.argv[1], sys.argv[2]
    with io.open(src, encoding='utf-8') as f:
        md = f.read()
    body, toc = convert(md)
    import re as _re
    _m = _re.search(r'^#\s+(.+)$', md, _re.M)
    _title = html.escape(_m.group(1).strip()) if _m else '文档'
    doc = """<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>%s</title>
<style>%s</style>
</head>
<body>
<div class="wrap">
%s
<div class="paper">
%s
</div>
<div class="meta" style="max-width:1180px;margin:24px auto 0;color:#8a8a90;font-size:12.5px;text-align:center">
本文档由《核算表改版2026_11月数据.xlsx》、模块功能清单截图、餐饮场景手册与耕马系统功能综合整理，作为系统开发参考基线。
</div>
</div>
</body>
</html>""" % (_title, CSS, build_toc(toc), body)
    with io.open(dst, 'w', encoding='utf-8') as f:
        f.write(doc)
    print('written', dst, len(doc), 'chars')

if __name__ == '__main__':
    main()

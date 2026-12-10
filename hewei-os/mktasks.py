# -*- coding: utf-8 -*-
import csv, io, re
src = '餐饮连锁数字化平台_总体设计与功能清单.md'
lines = io.open(src, encoding='utf-8').read().split('\n')
rows = []
domain = ''
started = False
i = 0
while i < len(lines):
    s = lines[i].strip()
    if s.startswith('## 13.'):
        started = True
    elif s.startswith('## 14.'):
        break
    if started:
        m = re.match(r'^#{3,4}\s+13\.\d+\s*(.*)$', s)
        if m:
            domain = re.sub(r'（.*?）', '', m.group(1)).strip()
        if s.startswith('|') and i+1 < len(lines) and re.match(r'^\|[\s:\-|]+\|$', lines[i+1].strip()):
            i += 2
            while i < len(lines) and lines[i].strip().startswith('|'):
                cells = [c.strip() for c in lines[i].strip().strip('|').split('|')]
                if len(cells) >= 5:
                    rows.append([domain] + cells[1:5])
                i += 1
            continue
    i += 1

with io.open('功能清单_可导入Excel.csv', 'w', encoding='utf-8-sig', newline='') as f:
    w = csv.writer(f)
    w.writerow(['序号','业务域','子模块','功能点','端','优先级'])
    for idx, r in enumerate(rows, 1):
        w.writerow([idx] + r)
print('rows:', len(rows))
print('domains:', sorted(set(r[0] for r in rows)))

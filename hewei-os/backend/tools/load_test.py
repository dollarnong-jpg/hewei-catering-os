"""简单压测：混合读接口，输出 RPS 与分位延迟。

用法：python3 tools/load_test.py [并发] [每人请求数]
默认 20 并发 × 50 次 = 1000 请求。
"""
import json
import statistics
import sys
import threading
import time
import urllib.request

BASE = 'http://127.0.0.1:8080/api/v1'
CONCURRENCY = int(sys.argv[1]) if len(sys.argv) > 1 else 20
PER_WORKER = int(sys.argv[2]) if len(sys.argv) > 2 else 50

lat = []
errors = []
lock = threading.Lock()


def call(method, path, body=None, token=None):
    req = urllib.request.Request(BASE + path, method=method)
    req.add_header('Content-Type', 'application/json')
    if token:
        req.add_header('Authorization', 'Bearer ' + token)
    data = json.dumps(body).encode() if body is not None else None
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, data=data) as r:
            js = json.loads(r.read().decode())
        ms = (time.time() - t0) * 1000
        with lock:
            lat.append(ms)
            if js.get('code') != 0:
                errors.append(js.get('code'))
    except Exception as e:
        with lock:
            errors.append(str(e)[:40])


def login(phone):
    req = urllib.request.Request(BASE + '/auth/login', method='POST')
    req.add_header('Content-Type', 'application/json')
    body = json.dumps({'phone': phone, 'password': '123456'}).encode()
    with urllib.request.urlopen(req, data=body) as r:
        return json.loads(r.read().decode())['data']['accessToken']


def worker(token, paths):
    for i in range(PER_WORKER):
        call('GET', paths[i % len(paths)], token=token)


if __name__ == '__main__':
    call('POST', '/_dev/reset')
    store = login('13800000002')
    hq = login('13800000001')

    jobs = [
        (store, ['/store/home', '/store/todos', '/store/orders']),
        (hq, ['/hq/dashboard', '/hq/stores', '/hq/orders']),
    ]

    print('压测开始：%d 并发 × %d 次 = %d 请求' % (CONCURRENCY, PER_WORKER, CONCURRENCY * PER_WORKER))
    t0 = time.time()
    threads = []
    for i in range(CONCURRENCY):
        token, paths = jobs[i % len(jobs)]
        t = threading.Thread(target=worker, args=(token, paths))
        threads.append(t)
        t.start()
    for t in threads:
        t.join()
    elapsed = time.time() - t0

    total = len(lat)
    err = len(errors)
    if not total:
        print('全部失败：%s' % errors[:3])
        sys.exit(1)

    lat.sort()

    def pct(p):
        return lat[min(int(len(lat) * p / 100), len(lat) - 1)]

    print('=' * 56)
    print('总请求   %d' % (total + err))
    print('成功     %d' % total)
    print('失败     %d' % err)
    print('耗时     %.2f 秒' % elapsed)
    print('吞吐     %.0f req/s' % (total / elapsed))
    print('平均延迟 %.1f ms' % statistics.mean(lat))
    print('P50      %.1f ms' % pct(50))
    print('P95      %.1f ms' % pct(95))
    print('P99      %.1f ms' % pct(99))
    print('最大     %.1f ms' % lat[-1])
    print('=' * 56)
    if err:
        print('错误样例：%s' % errors[:3])

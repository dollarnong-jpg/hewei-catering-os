FROM python:3.12-slim

WORKDIR /app

# 无第三方依赖，直接拷源码即可
COPY . .

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1 \
    APP_ENV=prod \
    HOST=0.0.0.0 \
    PORT=8080 \
    DB_PATH=/data/app.db \
    LOG_JSON=1 \
    ALLOW_RESET=0

VOLUME ["/data"]
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD python3 -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8080/health', timeout=2).status==200 else 1)"

CMD ["python3", "app.py"]

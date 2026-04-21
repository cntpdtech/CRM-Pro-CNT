#!/bin/bash
# Script để cập nhật DB_HOST trong .env với IP động của container

CONTAINER_NAME="cnt-postgres"
ENV_FILE="/home/quantum/cnt-label-system/.env"

# Lấy IP của container
DB_IP=$(docker inspect $CONTAINER_NAME -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' 2>/dev/null)

if [ -z "$DB_IP" ]; then
  echo "❌ Container $CONTAINER_NAME không chạy hoặc không tồn tại"
  exit 1
fi

# Cập nhật .env
sed -i "s/^DB_HOST=.*/DB_HOST=$DB_IP/" $ENV_FILE

echo "✅ Đã cập nhật DB_HOST=$DB_IP trong $ENV_FILE"

# Используем официальный образ Playwright с браузерами
FROM mcr.microsoft.com/playwright:v1.40.0-focal

# Устанавливаем рабочую директорию
WORKDIR /app

# Устанавливаем системные зависимости
RUN apt-get update && apt-get install -y \
    curl \
    wget \
    git \
    && rm -rf /var/lib/apt/lists/*

# Копируем package.json и устанавливаем зависимости
COPY package*.json ./
RUN npm ci --only=production

# Копируем исходный код
COPY . .

# Собираем приложение
RUN npm run build

# Создаем пользователя для безопасности
RUN groupadd -r worker && useradd -r -g worker worker
RUN chown -R worker:worker /app
USER worker

# Создаем директории для логов и данных
RUN mkdir -p /app/logs /app/screenshots /app/videos /app/har

# Устанавливаем переменные окружения
ENV NODE_ENV=production
ENV DISPLAY=:99

# Экспонируем порт для health checks
EXPOSE 3004

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3004/health || exit 1

# Запускаем приложение
CMD ["npm", "run", "start:prod"]

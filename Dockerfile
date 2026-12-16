# Статическая посадочная страница мастерской «Паяльник».
# Сайт состоит из готовых файлов (HTML/CSS/JS), сборка и зависимости не нужны,
# поэтому образ — это легкий nginx, который просто раздаёт эти файлы.
FROM nginx:1.27-alpine

# Не буферизовать логи и писать их в stdout/stderr nginx-контейнера.
ENV NGINX_ENTRYPOINT_QUIET_LOGS=1

# Копируем только то, что нужно для показа страницы.
COPY index.html styles.css script.js demo_repairs.json /usr/share/nginx/html/
COPY Панда.png /usr/share/nginx/html/

# Порт веб-сервера внутри контейнера.
EXPOSE 80

# Запуск nginx в переднем плане (остановка контейнера = остановка сервера).
CMD ["nginx", "-g", "daemon off;"]

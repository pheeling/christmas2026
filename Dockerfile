FROM nginx:alpine

WORKDIR /usr/share/nginx/html
COPY index.html styles.css app.js audio.js ./

EXPOSE 80

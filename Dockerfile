# Old base image on purpose, so snyk container test has findings to report.
FROM node:14
WORKDIR /app
COPY package.json app.js ./
EXPOSE 3000
CMD ["node", "app.js"]

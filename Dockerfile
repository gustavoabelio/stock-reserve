FROM node:22-alpine AS frontend
WORKDIR /web
COPY frontend/package*.json ./
RUN npm ci
COPY frontend/ ./
RUN npm run build

FROM maven:3.9-eclipse-temurin-21 AS backend
WORKDIR /app
COPY pom.xml ./
RUN mvn -B dependency:go-offline
COPY src/ src/
COPY --from=frontend /web/dist/ src/main/resources/static/
RUN mvn -B package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN addgroup -S stockreserve && adduser -S stockreserve -G stockreserve
COPY --from=backend /app/target/stock-reserve-0.1.0.jar app.jar
USER stockreserve
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]

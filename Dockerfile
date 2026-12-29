# Multi-stage build for Java 21 Spring Boot (uses pre-installed Maven to avoid wrapper download rate limits)
FROM maven:3.9-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -B dependency:go-offline -DskipTests
COPY src ./src
RUN test -f src/main/resources/application.properties || cp src/main/resources/application.properties.example src/main/resources/application.properties
RUN mvn -B clean package -DskipTests

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]

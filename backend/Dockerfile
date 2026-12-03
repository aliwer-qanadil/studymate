# syntax=docker/dockerfile:1
# Step 1: build the Spring Boot jar with Maven
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
# Download the libraries first, so code changes don't download them again
RUN --mount=type=cache,target=/root/.m2 mvn -B -q dependency:go-offline
COPY src ./src
RUN --mount=type=cache,target=/root/.m2 mvn -B -q package -DskipTests

# Step 2: run the jar on a small Java runtime image
FROM eclipse-temurin:21-jre
WORKDIR /app
# Run as a non-root user
RUN useradd --system --uid 10001 studymate
# At most 75% of the container's memory, so it fits free 512 MB plans. The last two options make the
# API start faster on a small CPU: the free plan stops it when idle, and the next visitor waits for it.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError -XX:TieredStopAtLevel=1 -XX:+UseSerialGC"
COPY --from=build /app/target/*.jar app.jar
# Start the app once during the build (without a database) and save the classes it loaded in app.jsa,
# so the real start reads them from that file. Together with the options above: about 32 s -> 7 s on half a CPU.
RUN java -Djarmode=tools -jar app.jar extract --destination extracted && rm app.jar && mv extracted/* . && rmdir extracted \
 && java -XX:ArchiveClassesAtExit=app.jsa -Dspring.context.exit=onRefresh \
    -Dspring.jpa.hibernate.ddl-auto=none \
    -Dspring.jpa.properties.hibernate.boot.allow_jdbc_metadata_access=false \
    -Dspring.jpa.database-platform=org.hibernate.dialect.PostgreSQLDialect \
    -jar app.jar > /dev/null
USER studymate
EXPOSE 8080
ENTRYPOINT ["java", "-XX:SharedArchiveFile=app.jsa", "-jar", "app.jar"]

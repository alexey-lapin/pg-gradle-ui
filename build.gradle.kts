import com.github.gradle.node.npm.task.NpmInstallTask
import com.github.gradle.node.npm.task.NpmTask

plugins {
    id("java")
    id("com.github.node-gradle.node") version "7.1.0"
}

group = "com.github.alexeylapin.gradle"
version = "1.0-SNAPSHOT"

repositories {
    mavenCentral()
}

node {
    download = true
    npmCommand = project.findProperty("npmCommand") as String? ?: "npm"
}

dependencies {
    annotationProcessor("org.projectlombok:lombok:1.18.30")
    compileOnly("org.projectlombok:lombok:1.18.30")
    compileOnly("org.springframework:spring-webmvc:6.0.15")
    compileOnly("org.springframework.boot:spring-boot-autoconfigure:3.2.1")
    compileOnly("jakarta.servlet:jakarta.servlet-api:6.0.0")

    testImplementation(platform("org.junit:junit-bom:5.10.0"))
    testImplementation("org.junit.jupiter:junit-jupiter")
    testRuntimeOnly("org.junit.platform:junit-platform-launcher")
}

tasks.test {
    useJUnitPlatform()
}

val npmInstall by tasks.named<NpmInstallTask>("npmInstall") {
    inputs.file(file("package.json"))
    inputs.file(file("package-lock.json"))
    outputs.dir(file("node_modules"))
}

val npmBuild by tasks.registering(NpmTask::class) {
    dependsOn(npmInstall)
    environment.put("VITE_APP_BASE_PATH", "/@replace-base-path-ui@")
    environment.put("VITE_API_BASE_URL", "/@replace-base-path-api@")
    args.set(listOf("run", "build"))
    inputs.file(file("src/web/index.html"))
    inputs.dir(file("src/web/src"))
    inputs.dir(file("src/web/public"))
    inputs.files(
        file("package.json"),
        file("vite.config.ts")
    )
    outputs.dir(file("build/dist"))
}

tasks.processResources {
    dependsOn(npmBuild)
    from(file("build/dist")) {
        into("static/dbq/admin")
    }
}
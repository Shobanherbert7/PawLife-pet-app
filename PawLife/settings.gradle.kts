pluginManagement {
    repositories {
        google {
            content {
                includeGroupByRegex("com\\.android.*")
                includeGroupByRegex("com\\.google.*")
                includeGroupByRegex("androidx.*")
            }
        }
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        maven { url = uri("https://jitpack.io") }
    }
}

rootProject.name = "PawLife"
include(":app")

// Redirect build outputs to temp dir locally when under OneDrive to avoid file locking (keep standard app/build in CI)
if (System.getenv("CI") != "true" && rootDir.absolutePath.contains("OneDrive", ignoreCase = true)) {
    gradle.beforeProject {
        layout.buildDirectory.set(File(System.getProperty("java.io.tmpdir"), "PawLife_Build/${project.name}"))
    }
}

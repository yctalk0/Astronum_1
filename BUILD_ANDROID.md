Android APK build guide (Windows) — Prepare this repo to produce a release APK

Overview
This repository is a Next + Capacitor project wired for Android. I integrated the Capacitor AdMob plugin and updated native config for Android. To build a signed APK on your Windows machine (Android Studio installed), follow the steps below. This document tells you how to create a keystore, mark local files, and run the Gradle build locally. It also explains a few project-specific notes (AdMob test IDs and Firebase).

Prerequisites (on Windows)
- Android Studio installed with Android SDK, Platform Tools and build tools.
- JDK (recommended: Temurin/OpenJDK 11 or later). Ensure JAVA_HOME points to your JDK.
- Node.js and npm installed.
- Git installed (you will clone this repo on your Windows machine).
- Optional: Android device or emulator for testing.

Files I added/changed in the repo
- Updated: android/app/build.gradle — optional signing config made conditional on a keystore.properties file.
- Updated: src/components/admob-banner.tsx — shows AdMob banner on native platforms (uses test Ad Unit ID).
- Updated: ios/App/App/Info.plist — added GADApplicationIdentifier (test).
- Updated: android/AndroidManifest.xml — contains AdMob test App ID (already present).
- Updated: .gitignore — added rules to ignore local.properties and keystores.

Before you build on Windows (recommended quick checklist)
1. Clone the repository on your Windows machine:
   git clone <repo-url>
   cd <repo-dir>

2. Install node dependencies:
   npm install

3. Ensure Android SDK path:
   - Option A (recommended): Set ANDROID_HOME system environment variable to your SDK path (e.g. C:\Users\<You>\AppData\Local\Android\Sdk).
   - Option B: Create android/local.properties with the line:
       sdk.dir=C:\\Users\\<You>\\AppData\\Local\\Android\\Sdk
     (Use double backslashes in the property file.)

4. Create a release keystore (only once) using keytool (bundled with JDK):
   Open a terminal and run (example values — replace with your chosen names/passwords):
     keytool -genkeypair -v -keystore android/app/my-release-key.jks -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
   This will prompt you for passwords and metadata. Save the keystore file path (relative path recommended: android/app/my-release-key.jks).

5. Create a keystore properties file (project root) named keystore.properties (do NOT commit it).
   Example content (create this file on your Windows machine — never commit secret keys):
     storeFile=android/app/my-release-key.jks
     storePassword=your_store_password
     keyAlias=my-key-alias
     keyPassword=your_key_password

   Note: I added a conditional signingConfig in android/app/build.gradle, which will use this file automatically when present.

6. Optional: Add google-services.json (if using Firebase) to android/app/:
   - Place your Firebase Android config file at android/app/google-services.json (this repo checks and applies google-services plugin if present).

Sync Capacitor plugins (only needed if you modify web/native plugin set)
- Run:
    npx cap sync android
  This updates native project files. (I already ran npx cap sync in the repo earlier for plugin wiring; you may re-run after any plugin changes.)

Build methods (choose one)

A) Build with Android Studio (recommended for first-time / signing)
1. Open Android Studio.
2. Select "Open an existing project" -> choose the project's android/ folder (open the folder that contains build.gradle).
3. Let Android Studio sync and download required SDK components.
4. From menu: Build -> Generate Signed Bundle / APK.
   - Choose APK, then select your keystore (android/app/my-release-key.jks) and enter passwords.
   - Choose release build type. Finish and Android Studio will produce a signed APK.
5. Output APK location:
   android/app/build/outputs/apk/release/app-release.apk (or via Android Studio summary).

B) Build from command-line (Windows)
1. Ensure local.properties or ANDROID_HOME is set and keystore.properties exists in project root.
2. From repo root:
   cd android
   gradlew assembleRelease
   (If using PowerShell or Git Bash, prefix ./gradlew assembleRelease)
3. Signed release APK will be at:
   android\app\build\outputs\apk\release\app-release.apk

Important project-specific notes
- Replace test AdMob IDs before publishing:
  - App ID (AndroidManifest.xml): currently uses test app id ca-app-pub-3940256099942544~3347511713
  - Ad Unit ID (src/components/admob-banner.tsx): currently uses test banner ca-app-pub-3940256099942544/6300978111
  Replace these values with your production AdMob account IDs only after thoroughly testing with test IDs.

- iOS: I added Info.plist entry for AdMob, but CocoaPods installation could not complete in the execution environment here. For iOS, you must run `pod install` on macOS (cd ios/App && pod install).

- Keep secrets out of Git:
  - Do not commit keystore.properties, local.properties, or the actual keystore file (.jks). Those entries are in the .gitignore already.

If you want, I can also:
- Create helper files in the repo for you to download:
  - keystore.properties.example
  - android/local.properties.sample
  - build-apk.bat (Windows script)
  Create them now if you’d like, and I will add them to the repo (they will be non-secret templates). After you confirm, I will add those files.

Troubleshooting tips
- If Gradle complains about sdk.dir, re-check local.properties and ANDROID_HOME.
- If Gradle complains about Java SDK, ensure JAVA_HOME is set and that gradle uses a supported JDK.
- If plugin or resource errors occur after `npx cap sync`, open android project in Android Studio and allow it to resolve dependencies.

Next step
If you'd like I will add the helper template files (keystore.properties.example, local.properties.sample, build-apk.bat) to the repo so you can directly edit them after cloning on Windows. Should I add those now?

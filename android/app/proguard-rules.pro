# Add project specific ProGuard rules here.
# By default, the flags in this file are appended to flags specified
# in /usr/local/Cellar/android-sdk/24.3.3/tools/proguard/proguard-android.txt
# You can edit the include path and order by changing the proguardFiles
# directive in build.gradle.
#
# For more details, see
#   http://developer.android.com/guide/developing/tools/proguard.html

# Add any project specific keep options here:

# --- DailyBell ---
# Home-screen widget and other native code in the app package (small; some is
# reached only from the manifest, AppWidget broadcasts or React Native).
-keep class com.dreamcreators.dailybell.** { *; }

# react-native-sound ships no consumer rules; its module is created by React Native.
-keep class com.zmxv.RNSound.** { *; }

# Notifee core (inside react-native-notify-kit) restores serialized trigger and
# notification models after reboot; keep them intact.
-keep class app.notifee.core.** { *; }
-dontwarn app.notifee.core.**

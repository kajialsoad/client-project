# ──────────────────────────────────────────────────────────────────────────────
# LupLive — ProGuard / R8 rules
# ──────────────────────────────────────────────────────────────────────────────
# Keep line numbers in stack traces so Crashlytics reports are readable.
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# ── Gson / JSON models ────────────────────────────────────────────────────────
# Gson uses reflection on model fields; prevent R8 from renaming / removing them.
-keepattributes Signature
-keepattributes *Annotation*
-dontwarn sun.misc.**
-keep class com.google.gson.** { *; }
-keep class * implements com.google.gson.TypeAdapterFactory
-keep class * implements com.google.gson.JsonSerializer
-keep class * implements com.google.gson.JsonDeserializer
# Keep all model / data classes (they are serialised via Gson)
-keep class com.live.luplive.**.model.** { *; }
-keep class com.live.luplive.**.modelclass.** { *; }
-keep class com.live.luplive.**.model*.** { *; }

# ── Retrofit / OkHttp ─────────────────────────────────────────────────────────
-dontwarn retrofit2.**
-keep class retrofit2.** { *; }
-keepattributes Exceptions
-dontwarn okhttp3.**
-dontwarn okio.**

# ── Socket.IO ─────────────────────────────────────────────────────────────────
-keep class io.socket.** { *; }
-dontwarn io.socket.**

# ── Agora ─────────────────────────────────────────────────────────────────────
-keep class io.agora.** { *; }
-dontwarn io.agora.**

# ── DeepAR ────────────────────────────────────────────────────────────────────
-keepclassmembers class ai.deepar.ar.DeepAR { *; }
-keep class ai.deepar.** { *; }
-dontwarn ai.deepar.**

# ── Firebase / Crashlytics ────────────────────────────────────────────────────
-keep class com.google.firebase.** { *; }
-dontwarn com.google.firebase.**

# ── Branch SDK ────────────────────────────────────────────────────────────────
-keep class io.branch.** { *; }
-dontwarn io.branch.**

# ── ExoPlayer (legacy 2.x) ────────────────────────────────────────────────────
-keep class com.google.android.exoplayer2.** { *; }
-dontwarn com.google.android.exoplayer2.**

# ── SVGA Player ───────────────────────────────────────────────────────────────
-keep class com.opensource.svgaplayer.** { *; }
-dontwarn com.opensource.svgaplayer.**

# ── Lottie ────────────────────────────────────────────────────────────────────
-dontwarn com.airbnb.lottie.**

# ── AndroidViewAnimations (easing) ────────────────────────────────────────────
-dontwarn com.daimajia.easing.Glider
-dontwarn com.daimajia.easing.Skill

# ── Stripe ────────────────────────────────────────────────────────────────────
-keep class com.stripe.** { *; }
-dontwarn com.stripe.**

# ── Fresco ────────────────────────────────────────────────────────────────────
-keep class com.facebook.fresco.** { *; }
-dontwarn com.facebook.**

# ── Room ──────────────────────────────────────────────────────────────────────
-keep class androidx.room.** { *; }
-dontwarn androidx.room.**

# ── ViewBinding / DataBinding ─────────────────────────────────────────────────
-keep class com.live.luplive.databinding.** { *; }

# ── Glide ─────────────────────────────────────────────────────────────────────
-keep public class * implements com.bumptech.glide.module.GlideModule
-keep class * extends com.bumptech.glide.module.AppGlideModule { *; }
-keep public enum com.bumptech.glide.load.ImageHeaderParser$** {
  **[] $VALUES;
  public *;
}

# ── Google Play Billing ───────────────────────────────────────────────────────
-keep class com.android.billingclient.** { *; }
-dontwarn com.android.billingclient.**

# ── UCrop ─────────────────────────────────────────────────────────────────────
-dontwarn com.yalantis.**
-keep class com.yalantis.** { *; }

# ── MP4Parser / ISO Parser ────────────────────────────────────────────────────
-dontwarn com.googlecode.mp4parser.**

# ── Misc ──────────────────────────────────────────────────────────────────────
-dontwarn org.apache.commons.**
-dontwarn com.arthenica.**
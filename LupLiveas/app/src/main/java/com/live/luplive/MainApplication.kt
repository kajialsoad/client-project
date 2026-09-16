package com.live.luplive

import android.app.Application
import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.os.Build
import android.util.Log
import androidx.core.content.ContextCompat
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.ProcessLifecycleOwner
import com.bumptech.glide.request.RequestOptions
import com.google.android.exoplayer2.database.ExoDatabaseProvider
import com.google.android.exoplayer2.upstream.cache.LeastRecentlyUsedCacheEvictor
import com.google.android.exoplayer2.upstream.cache.SimpleCache
import com.live.luplive.agora.rtc.AgoraEventHandler
import com.live.luplive.agora.rtc.Constants
import com.live.luplive.agora.rtc.EngineConfig
import com.live.luplive.agora.rtc.EventHandler
import com.live.luplive.agora.stats.StatsManager
import com.live.luplive.provider.ExoPlayerProvider
import com.live.luplive.provider.JacksonProvider
import com.live.luplive.provider.RoomProvider
import com.live.luplive.socket.MySocketManager
import com.live.luplive.utils.AppLogCollector
import com.live.luplive.utils.CrashReporter
import com.live.luplive.utils.TempUtil
import com.vaibhavpandey.katora.Container
import com.vaibhavpandey.katora.contracts.ImmutableContainer
import com.live.luplive.BuildConfig
import io.agora.rtc2.RtcEngine
import io.branch.referral.Branch
import org.json.JSONException
import org.json.JSONObject
import java.io.File

class MainApplication : Application() {

    private val mHandler = AgoraEventHandler()
    private var mRtcEngine: RtcEngine? = null
    private val mStatsManager = StatsManager()
    private val mGlobalConfig = EngineConfig()
    private var sessionManager: SessionManager? = null
    private var mCurrentAgoraKey: String? = null

    override fun onCreate() {
        super.onCreate()

        // ✅ Install crash reporter FIRST so it catches any initialization crashes
        CrashReporter.install(this)

        // ✅ Start continuous log capture — captures ALL logcat from the app
        AppLogCollector.install(this)

        context = applicationContext

        // Branch initialization
        Branch.getAutoInstance(this)

        // Notification Channel setup
        setupNotificationChannels()

        sessionManager = SessionManager(this)

        // Dependency Injection Setup
        CONTAINER.install(ExoPlayerProvider(this))
        CONTAINER.install(JacksonProvider())
        CONTAINER.install(RoomProvider(this))

        // ExoPlayer Cache Initialization
        initExoCache()

        // Agora Initialization
        initAgora(this)

        // Lifecycle Observer
        ProcessLifecycleOwner.get().lifecycle.addObserver(AppLifecycleObserver())
    }

    private fun setupNotificationChannels() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            
            val channelId = getString(R.string.notification_channel_id)
            if (nm.getNotificationChannel(channelId) == null) {
                val channel = NotificationChannel(
                    channelId,
                    getString(R.string.notification_channel_name),
                    NotificationManager.IMPORTANCE_HIGH
                ).apply {
                    enableLights(true)
                    lightColor = ContextCompat.getColor(this@MainApplication, R.color.tintColor)
                    lockscreenVisibility = Notification.VISIBILITY_PUBLIC
                }
                nm.createNotificationChannel(channel)
            }
        }
    }

    private fun initExoCache() {
        try {
            if (leastRecentlyUsedCacheEvictor == null) {
                leastRecentlyUsedCacheEvictor = LeastRecentlyUsedCacheEvictor(exoPlayerCacheSize)
            }
            if (exoDatabaseProvider == null) {
                exoDatabaseProvider = ExoDatabaseProvider(this)
            }
            if (simpleCache == null) {
                val exoCacheDir = File(cacheDir, "exo_cache")
                simpleCache = SimpleCache(exoCacheDir, leastRecentlyUsedCacheEvictor!!, exoDatabaseProvider!!)
            }
        } catch (e: Exception) {
            Log.e(TAG, "ExoCache init failed", e)
        }
    }

    fun initAgora(context: Context) {
        try {
            val newKey = sessionManager?.setting?.agoraKey
            if (newKey.isNullOrEmpty()) {
                Log.w(TAG, "initAgora: agoraKey is empty, skipping")
                return
            }
            // ✅ If Agora key changed in admin, destroy old engine so new key takes effect.
            // RtcEngine.create() ignores a new App ID if an instance already exists.
            if (mRtcEngine != null && newKey != mCurrentAgoraKey) {
                Log.d(TAG, "initAgora: key changed ($mCurrentAgoraKey -> $newKey), rebuilding engine")
                try { RtcEngine.destroy() } catch (e: Exception) { Log.e(TAG, "destroy failed", e) }
                mRtcEngine = null
            }
            if (mRtcEngine != null && newKey == mCurrentAgoraKey) {
                Log.d(TAG, "initAgora: reusing existing engine for key $newKey")
                return
            }
            mRtcEngine = RtcEngine.create(applicationContext, newKey, mHandler)
            mCurrentAgoraKey = newKey
            mRtcEngine?.setLogFile(TempUtil.initializeLogFile(this))
            mRtcEngine?.setDefaultAudioRoutetoSpeakerphone(true)
        } catch (e: Exception) {
            Log.e(TAG, "initAgora failed", e)
        }
        
        val pref = getSharedPreferences(BuildConfig.APPLICATION_ID, MODE_PRIVATE)
        mGlobalConfig.videoDimenIndex = pref.getInt(Constants.PREF_RESOLUTION_IDX, Constants.DEFAULT_PROFILE_IDX)
        
        val showStats = pref.getBoolean(Constants.PREF_ENABLE_STATS, false)
        mGlobalConfig.setIfShowVideoStats(showStats)
        mStatsManager.enableStats(showStats)

        mGlobalConfig.mirrorLocalIndex = pref.getInt(Constants.PREF_MIRROR_LOCAL, 0)
        mGlobalConfig.mirrorRemoteIndex = pref.getInt(Constants.PREF_MIRROR_REMOTE, 0)
        mGlobalConfig.mirrorEncodeIndex = pref.getInt(Constants.PREF_MIRROR_ENCODE, 0)
    }

    fun statsManager(): StatsManager = mStatsManager
    fun rtcEngine(): RtcEngine? = mRtcEngine
    fun engineConfig(): EngineConfig = mGlobalConfig
    fun registerEventHandler(handler: EventHandler) { mHandler.addHandler(handler) }
    fun removeEventHandler(handler: EventHandler) { mHandler.removeHandler(handler) }
    
    fun initGlobalSocket() {
        Log.d(TAG, "initGlobalSocket: 106")
        if (MySocketManager.getInstance().globalConnecting) {
            Log.d(TAG, "initGlobalSocket: already connecting... global socket .........")
            return
        }
        MySocketManager.getInstance().createGlobal(applicationContext)
    }

    private inner class AppLifecycleObserver : DefaultLifecycleObserver {
        override fun onStart(owner: LifecycleOwner) {
            isAppOpen = true
            if (sessionManager?.user != null) {
                MySocketManager.getInstance().createGlobal(applicationContext)
            }
        }

        override fun onStop(owner: LifecycleOwner) {
            isAppOpen = false
        }

        override fun onDestroy(owner: LifecycleOwner) {
            MySocketManager.getInstance().socket?.let { s ->
                val userId = sessionManager?.user?.id ?: ""
                try {
                    val jsonObject = JSONObject().apply { put("userId", userId) }
                    s.emit("manualDisconnect", jsonObject)
                } catch (ignored: JSONException) {}
                s.disconnect()
            }
        }
    }

    companion object {
        private const val TAG = "MainApplication"
        private val CONTAINER = Container()
        
        @JvmField
        var isAppOpen = false
        
        @JvmStatic
        var context: Context? = null
            private set

        @JvmField
        val requestOptions = RequestOptions().placeholder(R.drawable.bg_placeholder_default).error(R.drawable.bg_placeholder_default)
        @JvmField
        val requestOptionsLive = RequestOptions().placeholder(R.drawable.placeholder_live).error(R.drawable.placeholder_live)
        @JvmField
        val requestOptionsFeed = RequestOptions().placeholder(R.drawable.bg_placeholder_feed).error(R.drawable.bg_placeholder_feed)

        @JvmField
        var leastRecentlyUsedCacheEvictor: LeastRecentlyUsedCacheEvictor? = null
        @JvmField
        var exoDatabaseProvider: ExoDatabaseProvider? = null
        @JvmField
        var simpleCache: SimpleCache? = null
        @JvmField
        var exoPlayerCacheSize = 900L * 1024 * 1024 // 900 MB (matches Clint's production setting)

        @JvmStatic
        @Synchronized
        fun ensureExoCache(): SimpleCache? {
            if (simpleCache != null) return simpleCache
            val ctx = context ?: return null
            if (leastRecentlyUsedCacheEvictor == null)
                leastRecentlyUsedCacheEvictor = LeastRecentlyUsedCacheEvictor(exoPlayerCacheSize)
            if (exoDatabaseProvider == null)
                exoDatabaseProvider = ExoDatabaseProvider(ctx)
            val exoCacheDir = java.io.File(ctx.cacheDir, "exo_cache")
            simpleCache = SimpleCache(exoCacheDir, leastRecentlyUsedCacheEvictor!!, exoDatabaseProvider!!)
            if ((simpleCache?.cacheSpace ?: 0L) >= 400_207_768L) clearExoCache()
            return simpleCache
        }

        @JvmStatic
        fun clearExoCache() {
            try {
                simpleCache?.release()
                simpleCache = null
                val cacheDir = java.io.File(context?.cacheDir, "exo_cache")
                if (cacheDir.exists()) {
                    cacheDir.listFiles()?.forEach { it.delete() }
                    cacheDir.delete()
                }
                Log.i(TAG, "ExoPlayer cache cleared successfully.")
            } catch (e: Exception) {
                Log.e(TAG, "Failed to clear ExoPlayer cache", e)
            }
        }

        @JvmStatic
        fun getContainer(): ImmutableContainer = CONTAINER

        @JvmStatic
        fun getAppContext(): Context? = context
    }
}

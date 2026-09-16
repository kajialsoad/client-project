package com.live.luplive.activity

import android.Manifest
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.pm.PackageManager
import android.graphics.Color
import android.net.ConnectivityManager
import android.os.Build
import android.os.Bundle
import android.os.CountDownTimer
import android.os.Handler
import android.os.Looper
import android.text.TextUtils
import android.util.Log
import android.view.View
import android.view.ViewTreeObserver
import android.view.animation.Animation
import android.view.animation.AnimationUtils
import android.widget.TextView
import android.widget.Toast
import androidx.core.content.ContextCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.databinding.DataBindingUtil
import androidx.localbroadcastmanager.content.LocalBroadcastManager
import com.bumptech.glide.Glide
import com.bumptech.glide.load.DataSource
import com.bumptech.glide.load.engine.DiskCacheStrategy
import com.bumptech.glide.load.engine.GlideException
import com.bumptech.glide.request.RequestListener
import com.bumptech.glide.request.target.Target
import com.google.gson.Gson
import com.google.gson.JsonObject
import com.live.luplive.BuildConfig
import com.live.luplive.MainApplication
import com.live.luplive.R
import com.live.luplive.adapter.ScreenSlidePagerAdapter
import com.live.luplive.ads.MyRewardAds
import com.live.luplive.databinding.ActivityMainBinding
import com.live.luplive.guestuser.activity.GuestActivity
import com.live.luplive.live.activity.GotoLiveActivity
import com.live.luplive.live.activity.HostPKLiveActivity
import com.live.luplive.live.activity.WatchAudioLiveActivity
import com.live.luplive.live.model.GiftCategoryRoot
import com.live.luplive.live.model.GiftRoot
import com.live.luplive.live.model.LiveStreamRoot
import com.live.luplive.live.model.PkAudioLiveUserRoot
import com.live.luplive.live.model.ThemeRoot
import com.live.luplive.live.utils.LiveHandler
import com.live.luplive.modelclass.LiveStatusRoot
import com.live.luplive.modelclass.RestResponse
import com.live.luplive.permission.PermissionManager
import com.live.luplive.popups.PopupBuilder
import com.live.luplive.post.model.PostRoot
import com.live.luplive.profile.modelclass.SvgaListRoot
import com.live.luplive.profile.modelclass.VipPlanRoot
import com.live.luplive.reels.activity.ReelsActivity
import com.live.luplive.reels.model.ReliteRoot
import com.live.luplive.reels.utils.MyExoPlayer
import com.live.luplive.retrofit.Const
import com.live.luplive.retrofit.RetrofitBuilder
import com.live.luplive.socket.MySocketManager
import com.live.luplive.utils.BroadcastBannerSwipeHelper
import com.live.luplive.utils.LuckyBagUiHelper
import com.live.luplive.utils.NetWorkChangeReceiver
import com.live.luplive.utils.SvgaCacheManager
import io.branch.referral.Branch
import io.branch.referral.BranchError
import org.json.JSONObject
import retrofit2.Call
import retrofit2.Callback
import retrofit2.Response
import java.io.File
import java.util.Arrays
import java.util.LinkedList
import java.util.Queue
import java.util.concurrent.ExecutorService
import java.util.concurrent.Executors

class MainActivity : BaseActivity(), MyRewardAds.RewardAdListener {

    private lateinit var binding: ActivityMainBinding
    private var statusBarHeight = 0
    private var netWorkChangeReceiver: NetWorkChangeReceiver? = null
    private var uploadProgressReceiver: BroadcastReceiver? = null
    private var isUploadingLytShown = false
    private var myRewardAds: MyRewardAds? = null
    private var executorService: ExecutorService? = null
    private var screenSlidePagerAdapter: ScreenSlidePagerAdapter? = null
    private var totalCategories = 0
    private var currentIndex = 0
    private var lastLiveStatusMs = 0L
    private var deferredStartupScheduled = false

    private data class TabViews(
        val tab: View,
        val icon: android.widget.ImageView,
        val text: TextView,
        val circle: android.widget.ImageView,
        val glow: android.widget.ImageView,
        val activeResId: Int,
        val inactiveResId: Int
    )

    companion object {
        private const val TAG = "MainActivity"
        const val EXTRA_OPEN_RANDOM_CALL = "open_random_call"
        @JvmField
        var position: Int = 0
    }

    private val luckyGiftQueue: Queue<JSONObject> = LinkedList()
    private var isLuckyAnimating = false
    private var bannerCountdownTimer: CountDownTimer? = null

    private val liveHandler = object : LiveHandler {
        override fun onGift(args: Array<Any>) {}
        override fun onComment(args: Array<Any>) {}
        override fun onView(args: Array<Any>) {}
        override fun onBlock(args: Array<Any>) {}
        override fun onAnimationFilter(args: Array<Any>) {}
        override fun onSimpleFilter(args: Array<Any>) {}
        override fun onGif(args: Array<Any>) {}
        override fun onLiveEndByEnd(args: Array<Any>) {}
        override fun onPkRequest(args: Array<Any>) {}
        override fun onPkRequestAnswer(args: Array<Any>) {}
        override fun onPkEnd(args: Array<Any>) {}
        override fun onHostLiveEnd(args: Array<Any>) {}
        override fun onSingleLiveUser(args: Array<Any>) {}
        override fun onGetUser(args: Array<Any>) {}
        override fun onUserCoinUpdate(args: Array<Any>) {}
        override fun onBlockuseralert(args: Array<Any>) {}
        override fun onBanned(args: Array<Any>) {}
        override fun onBannedUserlist(args: Array<Any>) {}
        override fun onTotalRoomcoins(args: Array<Any>) {}
        override fun onHostDetailsForAudience(args: Array<Any>) {}
        override fun onWinLuckyGift(args: Array<Any>?) {
            Log.d(TAG, "onWinLuckyGift ignored on main pages (room-only banner)")
        }
        override fun onLuckyGift(args: Array<Any>) {}
        override fun onBroadcastNotification(args: Array<Any>?) {
            if (args == null || args.isEmpty() || args[0] == null) return
            runOnUiThread {
                if (isFinishing || isDestroyed) return@runOnUiThread
                try {
                    val raw = JSONObject(args[0].toString())
                    val sendData = raw.optJSONObject("sendData")
                    val normalized = JSONObject()
                    normalized.put("message", raw.optString("message", ""))
                    val data = JSONObject()
                    data.put("image", sendData?.optString("senderUserImage", "") ?: "")
                    data.put("bannerImage", sendData?.optString("bannerImage", "") ?: "")
                    normalized.put("data", data)
                    enqueueLuckyGift(normalized)
                } catch (e: Exception) {
                    Log.e(TAG, "onBroadcastNotification parse failed", e)
                }
            }
        }
    }

    override fun onStart() {
        super.onStart()
        MainApplication.isAppOpen = true
        if (binding.shimmer != null && binding.shimmer.visibility == View.VISIBLE) {
            binding.shimmer.startShimmer()
        }

        // Register receiver for upload progress
        setupProgressReceiver()
        val filter = IntentFilter().apply {
            addAction(Const.UPLOAD_PROGRESS)
            addAction(Const.PROGRESS_DONE)
            addAction(Const.UPLOAD_SUCCESS)
        }
        LocalBroadcastManager.getInstance(this).registerReceiver(uploadProgressReceiver!!, filter)

        // Init Branch SDK for deep links
        Branch.sessionBuilder(this).withCallback { referringParams, error ->
            if (error == null) {
                Log.i("BRANCH SDK", referringParams?.toString() ?: "")
            } else {
                Log.i("BRANCH SDK", error?.message ?: "")
            }
        }.withData(this.intent.data).init()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        this.intent = intent
        maybeOpenRandomCall(intent)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        binding = DataBindingUtil.setContentView(this, R.layout.activity_main)
        window.statusBarColor = Color.WHITE
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = true
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION)
            window.addFlags(android.view.WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS)
            window.navigationBarColor = Color.WHITE
            WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightNavigationBars = true
        }

        // Handle window insets manually to fix fitsSystemWindows bugs during pagination
        ViewCompat.setOnApplyWindowInsetsListener(binding.mainLayout) { _, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            statusBarHeight = systemBars.top
            
            // Apply top padding dynamically based on position to support full-bleed headers
            if (position != 0 && position != 3 && position != 4) {
                binding.mainLayout.setPadding(0, systemBars.top, 0, 0)
            } else {
                binding.mainLayout.setPadding(0, 0, 0, 0)
            }
            
            // Adjust bottomNavContainer height and bottom padding dynamically
            val density = resources.displayMetrics.density
            val params = binding.bottomNavContainer.layoutParams
            params.height = (65 * density).toInt() + systemBars.bottom
            binding.bottomNavContainer.layoutParams = params
            binding.bottomNavContainer.setPadding(0, 0, 0, systemBars.bottom)
            
            insets
        }

        // Init socket connection if not connected
        if (!MySocketManager.getInstance().globalConnecting || !MySocketManager.getInstance().globalConnected) {
            app.initGlobalSocket()
        }
        Log.e(TAG, "onCreate: globalConnecting" + MySocketManager.getInstance().globalConnecting)
        Log.e(TAG, "onCreate: globalConnected" + MySocketManager.getInstance().globalConnected)

        // Start shimmer (loading UI)
        binding.mainLayout.visibility = View.INVISIBLE
        binding.shimmer.visibility = View.VISIBLE
        binding.shimmer.startShimmer()

        myRewardAds = MyRewardAds(this, this)

        initMain()
        getVipPlan()
        getBackgroundTheme()
        scheduleDeferredStartupWork()
        LuckyBagUiHelper.refreshBroadcastBanners(sessionManager)
        BroadcastBannerSwipeHelper.attach(binding.luckyGiftBanner.lytLuckyGift) {
            dismissBroadcastBannerImmediate()
        }
        MySocketManager.getInstance().addLiveHandler(liveHandler)
    }

    private fun scheduleDeferredStartupWork() {
        if (deferredStartupScheduled) {
            return
        }
        deferredStartupScheduled = true
        Handler(Looper.getMainLooper()).postDelayed({
            if (isFinishing || isDestroyed) {
                return@postDelayed
            }
            getAdsKeys()
            getStickers()
            getGiftCategory()
            getFrame()
            getEntry()
        }, 1500)
    }

    // -------------------- Gift Handling -----------------------
    fun getGiftCategory() {
        val call = RetrofitBuilder.create().giftCategory
        call.enqueue(object : Callback<GiftCategoryRoot> {
            override fun onResponse(call: Call<GiftCategoryRoot>, response: Response<GiftCategoryRoot>) {
                if (response.isSuccessful && response.body() != null) {
                    val giftCategoryRoot = response.body()!!
                    if (giftCategoryRoot.isStatus && giftCategoryRoot.category != null && giftCategoryRoot.category.isNotEmpty()) {
                        // Save categories in session
                        sessionManager.saveGiftCategories(giftCategoryRoot.category)
                        totalCategories = giftCategoryRoot.category.size
                        currentIndex = 0
                        fetchNextGiftList(currentIndex, totalCategories, giftCategoryRoot.category)
                        Log.d(TAG, "onResponse: Gift categories saved successfully. Total categories: $totalCategories")
                        Log.d(TAG, "onResponse: Categories: " + sessionManager.giftCategoriesList.toString())
                    } else {
                        Log.w(TAG, "onResponse: No categories found or status is false.")
                    }
                } else {
                    Log.e(TAG, "onResponse: Failed to fetch gift categories. Code: " + response.code())
                }
            }

            override fun onFailure(call: Call<GiftCategoryRoot>, t: Throwable) {
                Log.e(TAG, "onFailure: Error fetching gift categories", t)
            }
        })
    }

    private fun fetchNextGiftList(currentIndex: Int, totalCategories: Int, category: List<GiftCategoryRoot.CategoryItem>) {
        if (currentIndex >= totalCategories) {
            return
        }
        Log.d(TAG, "fetchNextGiftList: currentIndex ==== $currentIndex")
        val categoryId = category[currentIndex].id
        getGiftsList(categoryId, currentIndex, object : GiftListCallback {
            override fun onGiftListFetched(currentIndex: Int) {
                fetchNextGiftList(currentIndex + 1, totalCategories, category)
            }

            override fun onError(errorMessage: String) {
                Log.d(TAG, "onError: $errorMessage")
            }
        })
    }

    private fun getGiftsList(id: String, currentIndex: Int, callback: GiftListCallback) {
        val call = RetrofitBuilder.create().getGiftsByCategory(id)
        call.enqueue(object : Callback<GiftRoot> {
            override fun onResponse(call: Call<GiftRoot>, response: Response<GiftRoot>) {
                if (response.isSuccessful && response.body() != null) {
                    val giftRoot = response.body()!!
                    if (giftRoot.isStatus && giftRoot.gift != null && giftRoot.gift.isNotEmpty()) {
                        val gifts = giftRoot.gift
                        val category = gifts[0].category
                        sessionManager.saveGiftsList(category, gifts)
                        preloadGiftImages(gifts)
                        callback.onGiftListFetched(currentIndex)
                    } else {
                        Log.w(TAG, "onResponse: No gifts found or status is false.")
                        callback.onError("No gifts found for this category.")
                    }
                } else {
                    Log.w(TAG, "onResponse: Failed to fetch gifts, code: " + response.code())
                    callback.onError("Failed to fetch gifts, code: " + response.code())
                }
            }

            override fun onFailure(call: Call<GiftRoot>, t: Throwable) {
                Log.e(TAG, "onFailure: Error fetching gift list", t)
                callback.onError(t.message ?: "")
            }
        })
    }

    private fun preloadGiftImages(gifts: List<GiftRoot.GiftItem>) {
        for (gift in gifts) {
            if (gift.type == 2) {
                val svgaPath = if (!gift.svgaImage.isNullOrEmpty()) gift.svgaImage else gift.image
                if (!svgaPath.isNullOrEmpty()) {
                    val svgaUrl = if (svgaPath.startsWith("http://") || svgaPath.startsWith("https://")) svgaPath else BuildConfig.BASE_URL + svgaPath
                    SvgaCacheManager.downloadAndCacheSvga(svgaUrl, this@MainActivity)
                }
            } else {
                val imageUrl = BuildConfig.BASE_URL + gift.image
                if (!isFinishing && !isDestroyed) {
                    Glide.with(this)
                        .load(imageUrl)
                        .diskCacheStrategy(DiskCacheStrategy.ALL)
                        .preload()
                }
            }
        }
    }

    fun initMain() {
        startNetworkReceiver()
        setupProgressReceiver()
        handleBranchData()
        setupViewPager()
        setupBottomNavigation()
        makeOnlineUser()
        checkUserPlan()

        applyLiveIconVisibility(sessionManager == null || sessionManager.isGlobalLiveEnabled)
        refreshGlobalLiveStatus(true)
        revealMainContentWhenReady()
        maybeOpenRandomCall(intent)
    }

    fun showRandomCall() {
        position = 4
        setViewPagerItem(4)
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = false
        }
        binding.mainLayout.setPadding(0, 0, 0, 0)
        binding.mainLayout.setBackgroundColor(Color.TRANSPARENT)
        window.statusBarColor = Color.TRANSPARENT
    }

    private fun maybeOpenRandomCall(launchIntent: Intent?) {
        if (launchIntent != null && launchIntent.getBooleanExtra(EXTRA_OPEN_RANDOM_CALL, false)) {
            showRandomCall()
            launchIntent.removeExtra(EXTRA_OPEN_RANDOM_CALL)
        }
    }

    private fun applyLiveIconVisibility(isLiveEnabled: Boolean) {
        binding.tabMeetRoom.alpha = if (isLiveEnabled) 1f else 0.4f
        binding.iconMeetRoom.alpha = if (isLiveEnabled) 1f else 0.4f
    }

    private fun refreshGlobalLiveStatus(force: Boolean = false) {
        val now = System.currentTimeMillis()
        if (!force && now - lastLiveStatusMs <= 60_000L) {
            return
        }
        lastLiveStatusMs = now
        RetrofitBuilder.create().liveStatus.enqueue(object : Callback<LiveStatusRoot> {
            override fun onResponse(call: Call<LiveStatusRoot>, response: Response<LiveStatusRoot>) {
                if (!response.isSuccessful || response.body() == null || !response.body()!!.isStatus) {
                    return
                }
                val isLiveEnabled = response.body()!!.isLiveEnabled
                sessionManager.isGlobalLiveEnabled = isLiveEnabled
                applyLiveIconVisibility(isLiveEnabled)
                PermissionManager.refresh(sessionManager, null)
            }

            override fun onFailure(call: Call<LiveStatusRoot>, t: Throwable) {
                Log.d(TAG, "Failed to refresh global live status: " + t.message)
            }
        })
    }

    private fun handleBranchData() {
        val intent = intent
        val branchData = intent.getStringExtra(Const.DATA)
        val type = intent.getStringExtra(Const.TYPE)
        if (branchData != null && branchData.isNotEmpty()) {
            if (type == "POST") {
                val post = Gson().fromJson(branchData, PostRoot.PostItem::class.java)
                val list = ArrayList<PostRoot.PostItem>()
                list.add(post)
                startActivity(
                    Intent(this, FeedListActivity::class.java)
                        .putExtra(Const.POSITION, 0)
                        .putExtra(Const.DATA, Gson().toJson(list))
                )
            } else if (type == "RELITE") {
                val post = Gson().fromJson(branchData, ReliteRoot.VideoItem::class.java)
                val list = ArrayList<ReliteRoot.VideoItem>()
                list.add(post)
                startActivity(
                    Intent(this, ReelsActivity::class.java)
                        .putExtra(Const.POSITION, 0)
                        .putExtra(Const.DATA, Gson().toJson(list))
                )
            } else if (type == "PROFILE") {
                startActivity(Intent(this, GuestActivity::class.java).putExtra(Const.USERID, branchData))
            } else if (type == "LIVE") {
                val usersItem = Gson().fromJson(branchData, LiveStreamRoot.LiveUser::class.java)
                Log.d("TAG", "handleBranchData: live  $usersItem")
                startActivity(Intent(this, HostPKLiveActivity::class.java).putExtra(Const.DATA, Gson().toJson(usersItem)))
            } else if (type == "AUDIO_LIVE") {
                val usersItem = Gson().fromJson(branchData, PkAudioLiveUserRoot.UsersItem::class.java)
                startActivity(Intent(this, WatchAudioLiveActivity::class.java).putExtra(Const.DATA, Gson().toJson(usersItem)))
            }
        }
    }

    override fun makeOnlineUser() {
        if (sessionManager.getBooleanValue(Const.IS_LOGIN)) {
            try {
                val jsonObject = JsonObject()
                jsonObject.addProperty("userId", sessionManager.user.id)
                val call = RetrofitBuilder.create().makeOnlineUser(jsonObject)
                call.enqueue(object : Callback<RestResponse> {
                    override fun onResponse(call: Call<RestResponse>, response: Response<RestResponse>) {
                        if (response.isSuccessful && response.body() != null) {
                            val responseBody = response.body()!!
                            if (responseBody.isStatus) {
                                Log.d(TAG, "onResponse: User is now online.")
                            } else {
                                Log.w(TAG, "onResponse: User status is false.")
                            }
                        } else {
                            Log.e(TAG, "onResponse: Failed to mark user online. Code: " + response.code())
                        }
                    }

                    override fun onFailure(call: Call<RestResponse>, t: Throwable) {
                        Log.e(TAG, "onFailure: Error making user online", t)
                    }
                })
            } catch (e: Exception) {
                Log.e(TAG, "Exception while making user online", e)
            }
        }
    }

    private fun setupViewPager() {
        screenSlidePagerAdapter = ScreenSlidePagerAdapter(this)
        binding.viewpagerMain.adapter = screenSlidePagerAdapter
        binding.viewpagerMain.isUserInputEnabled = false
    }

    private fun setupBottomNavigation() {
        binding.tabHome.setOnClickListener { selectTab(0) }
        binding.tabFeed.setOnClickListener { selectTab(1) }
        binding.tabMeetRoom.setOnClickListener {
            if (sessionManager != null && !sessionManager.isGlobalLiveEnabled) {
                Toast.makeText(this, R.string.you_are_block_from_admin_to_go_live, Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }
            val intent = Intent(this@MainActivity, GotoLiveActivity::class.java)
            startActivity(intent)
        }
        binding.tabMeetRoom.setOnLongClickListener {
            showRandomCall()
            true
        }
        binding.tabMessage.setOnClickListener { selectTab(2) }
        binding.tabProfile.setOnClickListener { selectTab(3) }

        binding.tabHome.post { selectTab(0) }
    }

    private fun selectTab(index: Int) {
        position = index
        setViewPagerItem(index)

        // Configure status bar color and icon tint dynamically
        if (index == 0 || index == 3 || index == 4) {
            binding.mainLayout.setPadding(0, 0, 0, 0)
            binding.mainLayout.setBackgroundColor(Color.TRANSPARENT)
            window.statusBarColor = Color.TRANSPARENT
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = false
            }
        } else {
            binding.mainLayout.setPadding(0, statusBarHeight, 0, 0)
            binding.mainLayout.setBackgroundColor(Color.WHITE)
            window.statusBarColor = Color.WHITE
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightStatusBars = true
            }
        }

        // Keep system navigation bar white dynamically
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            window.clearFlags(android.view.WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION)
            window.addFlags(android.view.WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS)
            window.navigationBarColor = Color.WHITE
            WindowInsetsControllerCompat(window, window.decorView).isAppearanceLightNavigationBars = true
        }

        val tabs = listOf(
            TabViews(binding.tabHome, binding.iconHome, binding.textHome, binding.circleHome, binding.glowHome, R.drawable.ic_nav_home_3d_active, R.drawable.ic_nav_home_3d_inactive),
            TabViews(binding.tabFeed, binding.iconFeed, binding.textFeed, binding.circleFeed, binding.glowFeed, R.drawable.ic_nav_post_3d_active, R.drawable.ic_nav_post_3d_inactive),
            TabViews(binding.tabMeetRoom, binding.iconMeetRoom, binding.textMeetRoom, binding.circleMeetRoom, binding.glowMeetRoom, R.drawable.ic_nav_create_3d_active, R.drawable.ic_nav_create_3d_inactive),
            TabViews(binding.tabMessage, binding.iconMessage, binding.textMessage, binding.circleMessage, binding.glowMessage, R.drawable.ic_nav_inbox_3d_active, R.drawable.ic_nav_inbox_3d_inactive),
            TabViews(binding.tabProfile, binding.iconProfile, binding.textProfile, binding.circleProfile, binding.glowProfile, R.drawable.ic_nav_profile_3d_active, R.drawable.ic_nav_profile_3d_inactive)
        )

        val tabIndexToActivate = when (index) {
            0 -> 0
            1 -> 1
            2 -> 3
            3 -> 4
            else -> 0
        }

        val density = resources.displayMetrics.density
        val targetTranslationY = -26f * density

        for (i in tabs.indices) {
            val tab = tabs[i]
            if (i == tabIndexToActivate) {
                tab.icon.setImageResource(tab.activeResId)
                tab.text.visibility = View.VISIBLE
                tab.circle.visibility = View.VISIBLE
                tab.glow.visibility = View.VISIBLE
                
                // Entrance animations
                tab.circle.alpha = 0f
                tab.glow.alpha = 0f
                tab.circle.scaleX = 0.5f
                tab.circle.scaleY = 0.5f
                tab.glow.scaleX = 0.5f
                tab.glow.scaleY = 0.5f
                
                tab.circle.animate().alpha(1f).scaleX(1f).scaleY(1f).setDuration(250).start()
                tab.glow.animate().alpha(1f).scaleX(1.2f).scaleY(1.2f).setDuration(300).start()

                tab.icon.animate()
                    .translationY(targetTranslationY)
                    .scaleX(1.1f)
                    .scaleY(1.1f)
                    .setInterpolator(android.view.animation.OvershootInterpolator(1.5f))
                    .setDuration(350)
                    .start()
            } else {
                tab.icon.setImageResource(tab.inactiveResId)
                tab.text.visibility = View.GONE
                tab.circle.visibility = View.GONE
                tab.glow.visibility = View.GONE

                tab.icon.animate()
                    .translationY(0f)
                    .scaleX(1f)
                    .scaleY(1f)
                    .setInterpolator(android.view.animation.AccelerateDecelerateInterpolator())
                    .setDuration(250)
                    .start()
            }
        }
    }

    fun changeFragment(position: Int, id: Int) {
        MainActivity.position = position
        selectTab(position)
    }

    private fun setViewPagerItem(position: Int) {
        Log.d(TAG, "Setting ViewPager position to: $position")
        if (binding.viewpagerMain != null) {
            binding.viewpagerMain.setCurrentItem(position, false)
        }
    }

    private fun setupProgressReceiver() {
        uploadProgressReceiver = object : BroadcastReceiver() {
            override fun onReceive(context: Context, intent: Intent) {
                val action = intent.action
                if (Const.UPLOAD_PROGRESS == action) {
                    val progress = intent.getIntExtra("progress", 0)
                    Log.d(TAG, "Upload progress: $progress%")

                    if (!isUploadingLytShown && binding.uploadingImageLyt != null) {
                        isUploadingLytShown = true
                        binding.uploadingImageLyt.visibility = View.VISIBLE
                        val animation = AnimationUtils.loadAnimation(this@MainActivity, R.anim.slide_down)
                        binding.uploadingImageLyt.startAnimation(animation)
                    }

                    if (binding.uploadingProgress != null && binding.progressPercentage != null) {
                        binding.uploadingProgress.progress = progress
                        binding.progressPercentage.text = "$progress%"
                    }
                } else if (Const.PROGRESS_DONE == action) {
                    Log.d(TAG, "Upload complete. Hiding progress UI.")
                    if (binding.uploadingImageLyt != null) {
                        isUploadingLytShown = false
                        val animation = AnimationUtils.loadAnimation(this@MainActivity, R.anim.slide_up)
                        binding.uploadingImageLyt.startAnimation(animation)
                        binding.uploadingImageLyt.visibility = View.GONE
                    }
                } else if (Const.UPLOAD_SUCCESS == action) {
                    Log.d(TAG, "Upload successful. Show success message or update UI here.")
                    Toast.makeText(this@MainActivity, "Upload completed!", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    private fun startNetworkReceiver() {
        netWorkChangeReceiver = NetWorkChangeReceiver { isOnline -> updateInternetUI(isOnline) }
        registerReceiver(netWorkChangeReceiver, IntentFilter(ConnectivityManager.CONNECTIVITY_ACTION))
    }

    private fun updateInternetUI(isOnline: Boolean) {
        val tvInternetStatus = findViewById<TextView>(R.id.tv_internet_status)
        if (tvInternetStatus != null) {
            if (isOnline) {
                if (tvInternetStatus.visibility == View.VISIBLE) {
                    tvInternetStatus.setText(R.string.back_online)
                    tvInternetStatus.setBackgroundColor(ContextCompat.getColor(this, R.color.green))
                    Handler(Looper.getMainLooper()).postDelayed({ slideToTop(tvInternetStatus) }, 300)
                }
            } else {
                tvInternetStatus.setText(R.string.no_internet_connection)
                tvInternetStatus.setBackgroundColor(ContextCompat.getColor(this, R.color.red))
                if (tvInternetStatus.visibility == View.GONE) {
                    slideToBottom(tvInternetStatus)
                }
            }
        }
    }

    private fun slideToTop(view: View?) {
        if (view != null) {
            val animation = AnimationUtils.loadAnimation(this, R.anim.enter_up)
            view.startAnimation(animation)
            view.visibility = View.GONE
        }
    }

    private fun slideToBottom(view: View?) {
        if (view != null) {
            val animation = AnimationUtils.loadAnimation(this, R.anim.enter_down)
            view.startAnimation(animation)
            view.visibility = View.VISIBLE
        }
    }

    private fun checkUserPlan() {
        if (sessionManager.user != null) {
            val call = RetrofitBuilder.create().checkUserPlan(sessionManager.user.id)
            call.enqueue(object : Callback<RestResponse> {
                override fun onResponse(call: Call<RestResponse>, response: Response<RestResponse>) {
                    if (response.isSuccessful && response.body() != null) {
                        val responseBody = response.body()!!
                        if (responseBody.isStatus) {
                            Log.d(TAG, "User plan is valid: " + responseBody.message)
                        } else {
                            Log.w(TAG, "User plan is not valid: " + responseBody.message)
                        }
                    } else {
                        Log.e(TAG, "Failed to fetch user plan. Response code: " + response.code())
                    }
                }

                override fun onFailure(call: Call<RestResponse>, t: Throwable) {
                    Log.e(TAG, "Error checking user plan", t)
                }
            })
        }
    }

    interface GiftListCallback {
        fun onGiftListFetched(currentIndex: Int)
        fun onError(errorMessage: String)
    }

    override fun onResume() {
        super.onResume()
        if (HostPKLiveActivity.isPKRunning) binding.pkLayout.visibility = View.VISIBLE
        else binding.pkLayout.visibility = View.GONE

        applyLiveIconVisibility(sessionManager == null || sessionManager.isGlobalLiveEnabled)
        refreshGlobalLiveStatus()

        // Force stop ExoPlayer if not in Relites tab
        if (binding.viewpagerMain.currentItem != 2) {
            MyExoPlayer.getInstance().stopAndReleasePlayer()
        }
    }

    override fun onStop() {
        super.onStop()
        if (uploadProgressReceiver != null) {
            LocalBroadcastManager.getInstance(this).unregisterReceiver(uploadProgressReceiver!!)
            if (binding.shimmer != null) binding.shimmer.stopShimmer()
        }
    }

    override fun onPause() {
        super.onPause()
        if (uploadProgressReceiver != null) {
            LocalBroadcastManager.getInstance(this).unregisterReceiver(uploadProgressReceiver!!)
        }
    }

    override fun onDestroy() {
        try {
            unregisterReceiver(netWorkChangeReceiver)
        } catch (e: Exception) {
            e.printStackTrace()
        }
        MainApplication.isAppOpen = false
        executorService?.shutdown()
        MySocketManager.getInstance().removeLiveHandler(liveHandler)
        super.onDestroy()
    }

    private fun enqueueLuckyGift(jsonObject: JSONObject) {
        luckyGiftQueue.offer(jsonObject)
        if (!isLuckyAnimating) {
            showNextLuckyGift()
        }
    }

    private fun showNextLuckyGift() {
        if (luckyGiftQueue.isEmpty()) {
            isLuckyAnimating = false
            return
        }

        isLuckyAnimating = true
        val jsonObject = luckyGiftQueue.poll() ?: run {
            isLuckyAnimating = false
            return
        }

        try {
            val isLuckyBag = jsonObject.optBoolean("isLuckyBag", false)
            val message = jsonObject.getString("message")
            val data = jsonObject.getJSONObject("data")
            val imageUrl = data.getString("image")
            var bannerUrl = data.optString("bannerImage", "")
            if (TextUtils.isEmpty(bannerUrl)) {
                bannerUrl = LuckyBagUiHelper.resolveActiveBroadcastGiftBannerUrl(sessionManager)
            }

            LuckyBagUiHelper.loadBannerBackground(
                this,
                binding.luckyGiftBanner.lytLuckyGift,
                binding.luckyGiftBanner.ivLuckyGiftBanner,
                bannerUrl,
                R.drawable.broadcast_notification1
            )

            if (isLuckyBag) {
                binding.luckyGiftBanner.lytNormalLuckyGiftDetails.visibility = View.GONE
                binding.luckyGiftBanner.lytLuckyBagBannerDetails.visibility = View.VISIBLE
                LuckyBagUiHelper.playAlertSound(this, jsonObject.optString("audioUrl", ""))

                var creatorAvatar = jsonObject.optString("creatorAvatar", "")
                if (!TextUtils.isEmpty(creatorAvatar) && !creatorAvatar.startsWith("http")) {
                    creatorAvatar = BuildConfig.BASE_URL + creatorAvatar
                }
                Glide.with(this)
                    .load(creatorAvatar)
                    .placeholder(R.drawable.profile_placeholder)
                    .circleCrop()
                    .into(binding.luckyGiftBanner.ivLuckyBagBannerProfile)

                binding.luckyGiftBanner.tvLuckyBagBannerSenderName.text = jsonObject.optString("creatorName", "")
                binding.luckyGiftBanner.tvLuckyBagBannerCoins.text =
                    jsonObject.optInt("totalValue", 0).toString() + " coins Lucky Bag"

                val targetLiveStreamingId = jsonObject.optString("liveStreamingId", "")
                val targetLiveUserId = jsonObject.optString("liveUserId", "")
                val navigateClickListener = View.OnClickListener {
                    bannerCountdownTimer?.cancel()
                    LuckyBagUiHelper.navigateToAudioRoom(
                        this,
                        sessionManager,
                        targetLiveUserId,
                        targetLiveStreamingId
                    ) { dismissBroadcastBannerImmediate() }
                }
                binding.luckyGiftBanner.lytLuckyGift.setOnClickListener(navigateClickListener)
                binding.luckyGiftBanner.btnLuckyBagBannerGo.setOnClickListener(navigateClickListener)

                val bannerDuration = LuckyBagUiHelper.resolveBannerDuration(jsonObject)
                binding.luckyGiftBanner.tvLuckyBagBannerCountdown.text = bannerDuration.toString()
                bannerCountdownTimer?.cancel()
                binding.luckyGiftBanner.lytLuckyGift.visibility = View.VISIBLE
                val slideIn = AnimationUtils.loadAnimation(this, R.anim.anim_slide_right_to_left)
                binding.luckyGiftBanner.lytLuckyGift.startAnimation(slideIn)
                bannerCountdownTimer = object : CountDownTimer(bannerDuration * 1000L, 1000) {
                    override fun onTick(millisUntilFinished: Long) {
                        binding.luckyGiftBanner.tvLuckyBagBannerCountdown.text =
                            (millisUntilFinished / 1000).toString()
                    }

                    override fun onFinish() {
                        binding.luckyGiftBanner.tvLuckyBagBannerCountdown.text = "0"
                        dismissBroadcastBannerImmediate()
                    }
                }.start()
            } else {
                binding.luckyGiftBanner.lytNormalLuckyGiftDetails.visibility = View.VISIBLE
                binding.luckyGiftBanner.lytLuckyBagBannerDetails.visibility = View.GONE
                if (!TextUtils.isEmpty(imageUrl)) {
                    Glide.with(this)
                        .load(imageUrl)
                        .placeholder(R.drawable.profile_placeholder)
                        .circleCrop()
                        .into(binding.luckyGiftBanner.ivLuckyGiftProfile)
                    binding.luckyGiftBanner.ivLuckyGiftProfile.visibility = View.VISIBLE
                } else {
                    binding.luckyGiftBanner.ivLuckyGiftProfile.visibility = View.GONE
                }
                binding.luckyGiftBanner.tvMessage.text = message
                binding.luckyGiftBanner.lytLuckyGift.setOnClickListener(null)
                startLuckyGiftAnimation(3)
            }
        } catch (e: Exception) {
            Log.e(TAG, "showNextLuckyGift failed", e)
            isLuckyAnimating = false
        }
    }

    private fun startLuckyGiftAnimation(displayDurationSeconds: Int) {
        binding.luckyGiftBanner.lytLuckyGift.visibility = View.VISIBLE
        val slideIn = AnimationUtils.loadAnimation(this, R.anim.anim_slide_right_to_left)
        binding.luckyGiftBanner.lytLuckyGift.startAnimation(slideIn)
        slideIn.setAnimationListener(object : Animation.AnimationListener {
            override fun onAnimationStart(animation: Animation) {}
            override fun onAnimationRepeat(animation: Animation) {}
            override fun onAnimationEnd(animation: Animation) {
                Handler(Looper.getMainLooper()).postDelayed({
                    if (binding.luckyGiftBanner.lytLuckyGift.visibility != View.VISIBLE) return@postDelayed
                    val slideOut = AnimationUtils.loadAnimation(this@MainActivity, R.anim.slide_right_to_left)
                    binding.luckyGiftBanner.lytLuckyGift.startAnimation(slideOut)
                    slideOut.setAnimationListener(object : Animation.AnimationListener {
                        override fun onAnimationStart(animation: Animation) {}
                        override fun onAnimationRepeat(animation: Animation) {}
                        override fun onAnimationEnd(animation: Animation) {
                            binding.luckyGiftBanner.lytLuckyGift.visibility = View.GONE
                            bannerCountdownTimer?.cancel()
                            isLuckyAnimating = false
                            showNextLuckyGift()
                        }
                    })
                }, displayDurationSeconds * 1000L)
            }
        })
    }

    private fun dismissBroadcastBannerImmediate() {
        if (binding.luckyGiftBanner.lytLuckyGift.visibility == View.VISIBLE) {
            val slideOut = AnimationUtils.loadAnimation(this, R.anim.slide_right_to_left)
            binding.luckyGiftBanner.lytLuckyGift.startAnimation(slideOut)
            slideOut.setAnimationListener(object : Animation.AnimationListener {
                override fun onAnimationStart(animation: Animation) {}
                override fun onAnimationRepeat(animation: Animation) {}
                override fun onAnimationEnd(animation: Animation) {
                    binding.luckyGiftBanner.lytLuckyGift.visibility = View.GONE
                    bannerCountdownTimer?.cancel()
                    isLuckyAnimating = false
                    showNextLuckyGift()
                }
            })
        }
    }

    override fun onBackPressed() {
        if (binding.viewpagerMain != null && binding.viewpagerMain.currentItem == 0) {
            PopupBuilder(this).showExitPopup { super.onBackPressed() }
        } else if (binding.viewpagerMain != null) {
            selectTab(0)
        }
    }

    override fun onAdClosed() {}

    override fun onEarned() {}

    fun getVipPlan() {
        val call = RetrofitBuilder.create().vipPlan
        call.enqueue(object : Callback<VipPlanRoot> {
            override fun onResponse(call: Call<VipPlanRoot>, response: Response<VipPlanRoot>) {
                if (response.isSuccessful && response.body() != null) {
                    val root = response.body()!!
                    if (root.isStatus && root.vipPlan.isNotEmpty()) {
                        sessionManager.saveVipPlan(response.body()!!.vipPlan)
                    } else {
                        Log.e(TAG, "Unsuccessful response or null body")
                    }
                }
            }

            override fun onFailure(call: Call<VipPlanRoot>, t: Throwable) {
                Log.e(TAG, "Failed to fetch VIP Plan", t)
            }
        })
    }

    private fun getBackgroundTheme() {
        val call = RetrofitBuilder.create().theme
        call.enqueue(object : Callback<ThemeRoot> {
            override fun onResponse(call: Call<ThemeRoot>, response: Response<ThemeRoot>) {
                if (response.isSuccessful && response.body() != null) {
                    val themeRoot = response.body()!!
                    val themeList = themeRoot.theme
                    if (themeList == null || themeList.isEmpty()) {
                        Log.w(TAG, "No themes found in the response.")
                        return
                    }
                    for (item in themeList) {
                        if (item.isDefault) {
                            val defaultThemePath = item.theme
                            Log.d(TAG, "Default theme saved: $defaultThemePath")
                            sessionManager.saveStringValue("isDefaultBackground", defaultThemePath)
                            return
                        }
                    }
                    Log.w(TAG, "No default theme found in the response.")
                } else {
                    Log.e(TAG, "Response error: " + response.code())
                }
            }

            override fun onFailure(call: Call<ThemeRoot>, t: Throwable) {
                Log.e(TAG, "API call failed: " + t.message)
            }
        })
    }

    private fun revealMainContentWhenReady() {
        val root = binding.root
        root.viewTreeObserver.addOnPreDrawListener(object : ViewTreeObserver.OnPreDrawListener {
            override fun onPreDraw(): Boolean {
                root.viewTreeObserver.removeOnPreDrawListener(this)
                binding.mainLayout.alpha = 0f
                binding.mainLayout.visibility = View.VISIBLE
                binding.mainLayout.animate().alpha(1f).setDuration(0).withEndAction {
                    binding.shimmer.animate().alpha(0f).setDuration(0).withEndAction {
                        binding.shimmer.stopShimmer()
                        binding.shimmer.visibility = View.GONE
                        binding.shimmer.alpha = 1f
                        maybeShowPrivacyPopupAfterUi()
                    }.start()
                }.start()
                window.setBackgroundDrawable(null)
                return true
            }
        })
    }

    private fun maybeShowPrivacyPopupAfterUi() {
        if (!sessionManager.getBooleanValue(Const.POLICY_ACCEPTED)) {
            PopupBuilder(this).PrivacyPopup(object : PopupBuilder.OnSubmitClickListener {
                override fun onAccept() {
                    sessionManager.saveBooleanValue(Const.POLICY_ACCEPTED, true)
                    maybeRequestPermissionsNow()
                }

                override fun onDeny() {
                    finishAffinity()
                }
            })
        } else {
            maybeRequestPermissionsNow()
        }
    }

    private fun maybeRequestPermissionsNow() {
        val permissions = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            listOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO, Manifest.permission.POST_NOTIFICATIONS)
        } else {
            listOf(Manifest.permission.CAMERA, Manifest.permission.RECORD_AUDIO)
        }

        requestPermissionIfNeeded(permissions) { allGranted, grantedList, deniedList ->
            val cameraOk = grantedList.contains(Manifest.permission.CAMERA) ||
                    ContextCompat.checkSelfPermission(this, Manifest.permission.CAMERA) == PackageManager.PERMISSION_GRANTED
            val micOk = grantedList.contains(Manifest.permission.RECORD_AUDIO) ||
                    ContextCompat.checkSelfPermission(this, Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED
            val notifDenied = Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU &&
                    deniedList.contains(Manifest.permission.POST_NOTIFICATIONS)

            if (cameraOk && micOk) {
                Log.d(TAG, "checkPermissionAndInitialize: if $cameraOk")
                Log.d(TAG, "maybeRequestPermissionsNow: " + sessionManager.isNotificationOn)
                if (notifDenied) {
                    sessionManager.notificationOnOff(false)
                } else {
                    sessionManager.notificationOnOff(true)
                }
            } else {
                Log.d(TAG, "checkPermissionAndInitialize: else ")
                finishAffinity()
            }
        }
    }

    private fun getEntry() {
        if (sessionManager.user != null && sessionManager.user.id != null) {
            val call = RetrofitBuilder.create().getSvgaList(sessionManager.user.id, "svga", 0, Int.MAX_VALUE)
            call.enqueue(object : Callback<SvgaListRoot> {
                override fun onResponse(call: Call<SvgaListRoot>, response: Response<SvgaListRoot>) {
                    if (response.code() == 200 && response.body() != null) {
                        if (response.body()!!.isStatus && response.body()!!.data != null) {
                            val gifts = response.body()!!.data
                            for (gift in gifts) {
                                val svgaUrl = BuildConfig.BASE_URL + gift.image
                                SvgaCacheManager.downloadAndCacheSvga(svgaUrl, this@MainActivity)
                            }
                        }
                    }
                }

                override fun onFailure(call: Call<SvgaListRoot>, t: Throwable) {
                    Log.d(TAG, "onFailure: SvgaListRoot =====${t.message}")
                }
            })
        }
    }

    private fun getFrame() {
        if (sessionManager.user != null && sessionManager.user.id != null) {
            val call = RetrofitBuilder.create().getSvgaList(sessionManager.user.id, "frame", 0, Int.MAX_VALUE)
            call.enqueue(object : Callback<SvgaListRoot> {
                override fun onResponse(call: Call<SvgaListRoot>, response: Response<SvgaListRoot>) {
                    if (response.code() == 200 && response.body() != null) {
                        if (response.body()!!.isStatus && response.body()!!.data != null) {
                            val gifts = response.body()!!.data
                            for (gift in gifts) {
                                val imageUrl = BuildConfig.BASE_URL + gift.image
                                val extension = gift.image.substring(gift.image.lastIndexOf('.') + 1).lowercase()
                                when (extension) {
                                    "svga" -> SvgaCacheManager.downloadAndCacheSvga(imageUrl, this@MainActivity)
                                    "png", "webp", "jpeg", "jpg" -> preloadImage(imageUrl, this@MainActivity)
                                    else -> Log.w("Preload", "Unsupported image format: $extension")
                                }
                            }
                        }
                    }
                }

                override fun onFailure(call: Call<SvgaListRoot>, t: Throwable) {
                    Log.d(TAG, "onFailure: SvgaListRoot =====${t.message}")
                }
            })
        }
    }

    private fun preloadImage(imageUrl: String, context: Context) {
        Glide.with(context)
            .downloadOnly()
            .load(imageUrl)
            .addListener(object : RequestListener<File> {
                override fun onLoadFailed(
                    e: GlideException?,
                    model: Any?,
                    target: Target<File>,
                    isFirstResource: Boolean
                ): Boolean {
                    Log.e("Preload", "Image preload failed: $imageUrl")
                    return false
                }

                override fun onResourceReady(
                    resource: File,
                    model: Any,
                    target: Target<File>,
                    dataSource: DataSource,
                    isFirstResource: Boolean
                ): Boolean {
                    Log.d("Preload", "Image preloaded: $imageUrl")
                    return false
                }
            })
            .preload()
    }
}

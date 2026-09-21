package com.live.luplive.fragments

import android.content.Intent
import android.graphics.Color
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.util.TypedValue
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.ImageView
import android.widget.TextView
import androidx.core.content.ContextCompat
import androidx.core.content.res.ResourcesCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.databinding.DataBindingUtil
import androidx.databinding.ObservableBoolean
import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import androidx.recyclerview.widget.RecyclerView
import androidx.viewpager2.widget.ViewPager2
import com.google.android.material.tabs.TabLayout
import com.google.gson.Gson
import com.live.luplive.R
import com.live.luplive.adapter.BannerAdapter
import com.live.luplive.adapter.HomeViewPagerAdapter
import com.live.luplive.databinding.FragmentLiveMainBinding
import com.live.luplive.guestuser.activity.SearchActivity
import com.live.luplive.leaderboard.LeaderBoardActivity
import com.live.luplive.live.activity.HostLiveAudioActivity
import com.live.luplive.popups.PopupBuilder
import com.live.luplive.activity.UpcomingActivity
import com.live.luplive.profile.activity.ProfileActivity
import com.live.luplive.leaderboard.CpRankingActivity
import com.live.luplive.profile.adapter.DotAdapter
import com.live.luplive.retrofit.Const
import com.live.luplive.viewModel.AppBarControlViewModel
import com.live.luplive.activity.MainActivity
import com.live.luplive.viewModel.ViewModelFactory
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody.Companion.asRequestBody
import okhttp3.RequestBody.Companion.toRequestBody

class LiveFragmentMain : BaseFragment() {

    private var binding: FragmentLiveMainBinding? = null
    private val bannerAdapter = BannerAdapter()
    private var viewModel: LiveFragmentViewModel? = null
    private val autoSlideHandler = Handler(Looper.getMainLooper())
    private val liveUserType = arrayOf("All", "Mine", "Popular", "FameAudio")
    private val tabHeadings = arrayOf("Mine", "Popular", "Fame Audio")
    private val tabIcons = intArrayOf(
        R.drawable.ic_nav_home,
        R.drawable.ic_fire,
        R.drawable.ic_star_yellow
    )

    private var autoSlideRunnable: Runnable? = null
    private var isFragmentVisible = false
    private var isOpeningSavedAudioRoom = false
    private var appBarBus: AppBarControlViewModel? = null
    private var ignoreTabCallback = false

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View? {
        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_live_main, container, false)
        viewModel = ViewModelProvider(this, ViewModelFactory(LiveFragmentViewModel())).get(LiveFragmentViewModel::class.java)
        binding?.viewModel = viewModel
        initView()
        return binding?.root
    }

    private fun initView() {
        val binding = binding ?: return

        // Apply status bar height + 15dp extra space directly to bypass ViewPager2 inset dispatch issues
        var statusBarHeight = 0
        val resourceId = resources.getIdentifier("status_bar_height", "dimen", "android")
        if (resourceId > 0) {
            statusBarHeight = resources.getDimensionPixelSize(resourceId)
        }
        val extraPadding = (15 * resources.displayMetrics.density).toInt()
        binding.homeHeaderBar.setPadding(
            binding.homeHeaderBar.paddingLeft,
            statusBarHeight + extraPadding,
            binding.homeHeaderBar.paddingRight,
            binding.homeHeaderBar.paddingBottom
        )

        appBarBus = ViewModelProvider(this).get(AppBarControlViewModel::class.java)
        appBarBus?.expandEvents()?.observe(viewLifecycleOwner) { expand ->
            if (expand == null) return@observe
            binding.appBar.setExpanded(expand, true)
        }

        binding.ivLeaderboardTopUser.setOnClickListener { openLeaderboard("user") }
        binding.ivLeaderboardTopCreator.setOnClickListener { openLeaderboard("host") }
        binding.ivLeaderboardTopAgency.setOnClickListener {
            activity?.let {
                startActivity(Intent(it, CpRankingActivity::class.java))
                it.overridePendingTransition(R.anim.fade_in, R.anim.fade_out)
            }
        }
        
        // Add breathing animation to the cards
        startBreathingAnimation(binding.ivLeaderboardTopUser, binding.ivLeaderboardTopCreator, binding.ivLeaderboardTopAgency)

        Log.d(TAG, "initView: " + sessionManager.liveUserForBackground)

        val userName = sessionManager.user?.name ?: ""
        binding.tvGreeting.text = "Hello $userName"
        binding.tvWelcome.text = "Welcome to Luplive"

        binding.viewPager.adapter = HomeViewPagerAdapter(childFragmentManager, liveUserType)
        binding.viewPager.offscreenPageLimit = liveUserType.size // keep all tabs alive
        ignoreTabCallback = true
        setupTabLayout()
        setupCategoryTabs()

        binding.ivViewToggle.setOnClickListener {
            appBarBus?.toggleGridMode()
        }

        appBarBus?.isGridMode()?.observe(viewLifecycleOwner) { isGrid ->
            binding.ivViewToggle.setImageResource(
                if (isGrid) R.drawable.ic_view_list_toggle else R.drawable.ic_view_grid_toggle
            )
        }

        binding.viewPager.setCurrentItem(HOME_FEED_PAGE, false)
        clearTabSelection()
        updateHomeChrome(HOME_FEED_PAGE)
        ignoreTabCallback = false

        bannerAdapter.submitList(sessionManager.bannerList)
        binding.rvBanner.adapter = bannerAdapter
        
        // Professional Fade + Scale Page Transformer for premium look
        binding.rvBanner.setPageTransformer { page, position ->
            page.alpha = 1 - Math.abs(position)
            val scaleFactor = 0.85f + (1 - Math.abs(position)) * 0.15f
            page.scaleX = scaleFactor
            page.scaleY = scaleFactor
        }

        if (bannerAdapter.itemCount >= 2) {
            setupAutoSlider()
        }

        binding.ivProfile.setOnClickListener {
            activity?.let {
                startActivity(Intent(it, ProfileActivity::class.java))
                it.overridePendingTransition(R.anim.fade_in, R.anim.fade_out)
            }
        }

        binding.etSearch.setOnClickListener {
            startActivity(Intent(activity, SearchActivity::class.java))
            doTransition(Const.BOTTOM_TO_UP)
        }

        binding.ivSearchBtn.setOnClickListener {
            startActivity(Intent(activity, SearchActivity::class.java))
            doTransition(Const.BOTTOM_TO_UP)
        }

        binding.tvStoreEmoji.text = "🛍️"

        binding.ivHomeBtn.setOnClickListener {
            if (binding.viewPager.currentItem != HOME_FEED_PAGE) {
                binding.viewPager.setCurrentItem(HOME_FEED_PAGE, true)
                return@setOnClickListener
            }
            openOrCreateOwnRoom()
        }

        binding.ivLeaderboard.setOnClickListener {
            startActivity(Intent(activity, LeaderBoardActivity::class.java))
            doTransition(Const.BOTTOM_TO_UP)
        }

        val hasAudioRoomData = sessionManager.liveUserForBackground != null

        if (!hasAudioRoomData) {
            binding.layBackgroundAudio.visibility = View.GONE
        } else {
            binding.layBackgroundAudio.visibility = View.VISIBLE
            binding.layBackgroundAudio.isEnabled = true
            binding.layBackgroundAudio.isClickable = true
            binding.layBackgroundAudio.setOnClickListener { openSavedAudioRoom() }
        }
    }

    private fun openOrCreateOwnRoom() {
        if (sessionManager.liveUserForBackground != null) {
            openSavedAudioRoom()
            return
        }
        val user = sessionManager.user ?: return
        val userId = user.id ?: return

        customDialogClass.show()
        com.live.luplive.retrofit.RetrofitBuilder.create().checkUserLiveOrNot(userId)
            .enqueue(object : retrofit2.Callback<com.live.luplive.live.model.LiveStreamRoot> {
                override fun onResponse(
                    call: retrofit2.Call<com.live.luplive.live.model.LiveStreamRoot>,
                    response: retrofit2.Response<com.live.luplive.live.model.LiveStreamRoot>
                ) {
                    if (activity == null || isDetached) {
                        customDialogClass.dismiss()
                        return
                    }
                    val body = response.body()
                    if (response.isSuccessful && body != null && body.isStatus) {
                        val liveUser = body.liveUser
                        if (liveUser != null) {
                            val data = Gson().toJson(liveUser)
                            val usersItem = Gson().fromJson(data, com.live.luplive.live.model.PkAudioLiveUserRoot.UsersItem::class.java)
                            persistOwnAudioRoom(usersItem)

                            customDialogClass.dismiss()
                            val intent = Intent(activity, HostLiveAudioActivity::class.java).apply {
                                putExtra(Const.DATA, data)
                                putExtra(Const.PRIVACY, "Public")
                            }
                            startActivity(intent)
                            doTransition(Const.BOTTOM_TO_UP)
                        } else {
                            createAndRouteNewRoom(userId, user)
                        }
                    } else {
                        createAndRouteNewRoom(userId, user)
                    }
                }

                override fun onFailure(
                    call: retrofit2.Call<com.live.luplive.live.model.LiveStreamRoot>,
                    t: Throwable
                ) {
                    if (activity == null || isDetached) {
                        customDialogClass.dismiss()
                        return
                    }
                    createAndRouteNewRoom(userId, user)
                }
            })
    }



    private fun openSavedAudioRoom() {
        val binding = binding ?: return
        if (!isAdded || activity == null) {
            return
        }
        if (sessionManager.isUserBackgroundLive) {
            PopupBuilder(requireActivity()).showSimplePopup(
                getString(R.string.you_are_currently_in_audioroom_please_exit_room_and_watch_live),
                getString(R.string.dismiss)
            ) {
            }
            return
        }
        if (sessionManager.liveUserForBackground == null || isOpeningSavedAudioRoom) {
            return
        }

        isOpeningSavedAudioRoom = true
        binding.layBackgroundAudio.isEnabled = false
        binding.layBackgroundAudio.isClickable = false

        val intent = Intent(requireActivity(), HostLiveAudioActivity::class.java).apply {
            putExtra(Const.DATA, Gson().toJson(sessionManager.liveUserForBackground))
            putExtra(Const.PRIVACY, "Public")
        }
        startActivity(intent)
    }

    private fun openLeaderboard(category: String) {
        val intent = Intent(activity, LeaderBoardActivity::class.java).apply {
            putExtra("leaderboard_category", category)
        }
        startActivity(intent)
        doTransition(Const.BOTTOM_TO_UP)
    }

    private fun setupTabLayout() {
        val binding = binding ?: return
        setCustomTabs()

        binding.tabLayout.addOnTabSelectedListener(object : TabLayout.OnTabSelectedListener {
            override fun onTabSelected(tab: TabLayout.Tab) {
                if (ignoreTabCallback) {
                    return
                }
                val page = tab.position + 1
                if (binding.viewPager.currentItem != page) {
                    binding.viewPager.setCurrentItem(page, true)
                }
                styleTab(tab, true)
            }

            override fun onTabUnselected(tab: TabLayout.Tab) {
                styleTab(tab, false)
            }

            override fun onTabReselected(tab: TabLayout.Tab) {}
        })

        binding.viewPager.addOnPageChangeListener(object : androidx.viewpager.widget.ViewPager.SimpleOnPageChangeListener() {
            override fun onPageSelected(position: Int) {
                updateHomeChrome(position)
                if (position == HOME_FEED_PAGE) {
                    clearTabSelection()
                    return
                }
                val tab = binding.tabLayout.getTabAt(position - 1)
                if (tab != null && !tab.isSelected) {
                    tab.select()
                }
            }
        })
    }

    private fun setupCategoryTabs() {
        val binding = binding ?: return
        val titles = arrayOf("My Room", "Voice Room", "PK Room", "Live Room")
        val types = arrayOf("Mine", "AudioLive", "PkLive", "NormalLive")
        val showFire = booleanArrayOf(false, true, false, false)
        val defaultIndex = 1

        binding.categoryTabLayout.removeAllTabs()
        for (i in titles.indices) {
            val isSelected = (i == defaultIndex)
            binding.categoryTabLayout.addTab(
                binding.categoryTabLayout.newTab().setCustomView(createCategoryTab(titles[i], showFire[i], isSelected)),
                isSelected
            )
        }

        binding.categoryTabLayout.addOnTabSelectedListener(object : TabLayout.OnTabSelectedListener {
            override fun onTabSelected(tab: TabLayout.Tab) {
                styleCategoryTab(tab, true)
                val type = types.getOrElse(tab.position) { "AudioLive" }
                appBarBus?.setHomeCategory(type)
                if (binding.viewPager.currentItem != HOME_FEED_PAGE) {
                    binding.viewPager.setCurrentItem(HOME_FEED_PAGE, true)
                }
            }

            override fun onTabUnselected(tab: TabLayout.Tab) {
                styleCategoryTab(tab, false)
            }

            override fun onTabReselected(tab: TabLayout.Tab) {
            }
        })
        binding.categoryTabLayout.visibility = View.VISIBLE
    }

    private fun createCategoryTab(title: String, showFire: Boolean, selected: Boolean): View {
        val view = LayoutInflater.from(requireContext()).inflate(R.layout.layout_category_tab, null)
        val tv = view.findViewById<TextView>(R.id.tvTab)
        val iv = view.findViewById<ImageView>(R.id.ivTabIcon)
        tv.text = title
        iv.visibility = if (showFire) View.VISIBLE else View.GONE
        styleCategoryTabViews(tv, iv, showFire, selected)
        return view
    }

    private fun styleCategoryTab(tab: TabLayout.Tab, selected: Boolean) {
        val customView = tab.customView ?: return
        val tv = customView.findViewById<TextView>(R.id.tvTab)
        val iv = customView.findViewById<ImageView>(R.id.ivTabIcon)
        val showFire = tab.position == 1
        styleCategoryTabViews(tv, iv, showFire, selected)
    }

    private fun styleCategoryTabViews(tv: TextView, iv: ImageView, showFire: Boolean, selected: Boolean) {
        iv.visibility = if (showFire) View.VISIBLE else View.GONE
        if (selected) {
            tv.typeface = ResourcesCompat.getFont(requireContext(), R.font.airbnb_cereal_bold)
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            tv.setTextColor(Color.parseColor("#FF9F0A"))
            iv.setColorFilter(Color.parseColor("#FF9F0A"))
        } else {
            tv.typeface = ResourcesCompat.getFont(requireContext(), R.font.airbnb_cereal_medium)
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            tv.setTextColor(Color.parseColor("#9A9A9A"))
            iv.setColorFilter(Color.parseColor("#9A9A9A"))
        }
    }

    private fun setCustomTabs() {
        val binding = binding ?: return
        binding.tabLayout.removeAllTabs()
        for (i in tabHeadings.indices) {
            binding.tabLayout.addTab(
                binding.tabLayout.newTab().setCustomView(createCustomView(tabHeadings[i], tabIcons[i])),
                false
            )
        }

        binding.tabLayout.tabMode = TabLayout.MODE_SCROLLABLE
        binding.tabLayout.tabGravity = TabLayout.GRAVITY_START

        val tabStrip = binding.tabLayout.getChildAt(0) as ViewGroup
        for (i in 0 until tabStrip.childCount) {
            val tabView = tabStrip.getChildAt(i)
            tabView.setPadding(4, 0, 8, 0)
        }
    }

    private fun createCustomView(title: String, iconResId: Int): View {
        val view = LayoutInflater.from(requireContext()).inflate(R.layout.layout_custom_tab, null)
        val tv = view.findViewById<TextView>(R.id.tvTab)
        val iv = view.findViewById<ImageView>(R.id.ivTabIcon)
        val underline = view.findViewById<View>(R.id.tabUnderline)

        tv.text = title
        iv?.setImageResource(iconResId)
        styleTabText(tv, underline, false)
        return view
    }

    private fun styleTab(tab: TabLayout.Tab, selected: Boolean) {
        val customView = tab.customView ?: return
        val tv = customView.findViewById<TextView>(R.id.tvTab)
        val underline = customView.findViewById<View>(R.id.tabUnderline)
        styleTabText(tv, underline, selected)
    }

    private fun styleTabText(tv: TextView, underline: View?, selected: Boolean) {
        if (selected) {
            tv.typeface = ResourcesCompat.getFont(requireContext(), R.font.airbnb_cereal_bold)
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 18f)
            tv.setTextColor(Color.WHITE)
            underline?.visibility = View.VISIBLE
        } else {
            tv.typeface = ResourcesCompat.getFont(requireContext(), R.font.airbnb_cereal_medium)
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 15f)
            tv.setTextColor(Color.parseColor("#B3FFFFFF"))
            underline?.visibility = View.GONE
        }
    }

    private fun clearTabSelection() {
        val binding = binding ?: return
        for (i in 0 until binding.tabLayout.tabCount) {
            val tab = binding.tabLayout.getTabAt(i) ?: continue
            tab.view.isSelected = false
            styleTab(tab, false)
        }
    }

    private fun updateHomeChrome(position: Int) {
        val binding = binding ?: return
        val isHome = position == HOME_FEED_PAGE
        binding.layHomePromo.visibility = if (isHome) View.VISIBLE else View.GONE
        binding.layWallet.visibility = if (isHome) View.VISIBLE else View.GONE
        binding.layCategoryBar.visibility = if (isHome) View.VISIBLE else View.GONE
        if (!isHome) {
            binding.appBar.setExpanded(true, false)
        }
    }

    private fun persistOwnAudioRoom(usersItem: com.live.luplive.live.model.PkAudioLiveUserRoot.UsersItem) {
        usersItem.setAudio(true)
        sessionManager.setIsAudioRoomBackground(true)
        sessionManager.setIsAudioRoomExit(false)
        sessionManager.saveLiveUserForBackground(usersItem)
    }

    private fun setupAutoSlider() {
        val binding = binding ?: return
        val dotAdapter = DotAdapter(bannerAdapter.itemCount, R.color.white)
        binding.rvDots.adapter = dotAdapter

        binding.rvBanner.registerOnPageChangeCallback(object : ViewPager2.OnPageChangeCallback() {
            override fun onPageSelected(position: Int) {
                dotAdapter.changeDot(position)
            }
        })

        autoSlideRunnable = object : Runnable {
            var pos = 0
            var forward = true

            override fun run() {
                if (bannerAdapter.itemCount <= 1) return

                val rvBanner = this@LiveFragmentMain.binding?.rvBanner ?: return
                pos = rvBanner.currentItem
                if (pos == bannerAdapter.itemCount - 1) {
                    forward = false
                } else if (pos == 0) {
                    forward = true
                }

                pos = if (forward) pos + 1 else pos - 1
                rvBanner.setCurrentItem(pos, true)
                
                if (isFragmentVisible) {
                    autoSlideHandler.postDelayed(this, 3000)
                }
            }
        }
    }



    override fun onResume() {
        super.onResume()
        val binding = binding ?: return

        // Set status bar background to match header gradient start color with white icons
        activity?.window?.apply {
            statusBarColor = Color.parseColor("#D310C7")
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                WindowInsetsControllerCompat(this, decorView).isAppearanceLightStatusBars = false
            }
        }
        (activity as? MainActivity)?.findViewById<View>(R.id.mainLayout)?.setBackgroundColor(Color.parseColor("#D310C7"))

        Log.d(TAG, "onResume: ==> " + sessionManager.user.avatarFrameImage)
        isFragmentVisible = true
        if (!requireActivity().isFinishing) {
            binding.ivProfile.setUserImage(
                sessionManager.user.image,
                sessionManager.user.avatarFrameImage,
                15
            )
            binding.ivProfile.setCouplePartner(null)
            com.live.luplive.utils.CoupleFrameResolver.resolve(
                sessionManager.user.id,
                sessionManager.user.avatarFrameImage
            ) { partnerImage ->
                if (isAdded && activity != null && !requireActivity().isFinishing) {
                    this.binding?.ivProfile?.setCouplePartner(partnerImage)
                }
            }
        }
        
        autoSlideRunnable?.let {
            if (bannerAdapter.itemCount >= 2) {
                autoSlideHandler.removeCallbacks(it)
                autoSlideHandler.postDelayed(it, 3000)
            }
        }

        val hasAudioRoomData = sessionManager.liveUserForBackground != null

        if (hasAudioRoomData) {
            binding.layBackgroundAudio.visibility = View.VISIBLE
            binding.layBackgroundAudio.isEnabled = true
            binding.layBackgroundAudio.isClickable = true
            isOpeningSavedAudioRoom = false
            binding.layBackgroundAudio.setOnClickListener { openSavedAudioRoom() }
        } else {
            binding.layBackgroundAudio.visibility = View.GONE
        }
    }

    override fun onPause() {
        super.onPause()
        isFragmentVisible = false
        autoSlideRunnable?.let {
            autoSlideHandler.removeCallbacks(it)
        }

        // Restore default white status bar with dark text/icons
        activity?.window?.apply {
            statusBarColor = Color.WHITE
            if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.M) {
                WindowInsetsControllerCompat(this, decorView).isAppearanceLightStatusBars = true
            }
        }
        (activity as? MainActivity)?.findViewById<View>(R.id.mainLayout)?.setBackgroundColor(Color.WHITE)
    }

    override fun onDestroyView() {
        binding = null
        super.onDestroyView()
    }

    private fun createAndRouteNewRoom(userId: String, user: com.live.luplive.modelclass.UserRoot.User) {
        val context = activity ?: return

        val roomTitle = if (!user.name.isNullOrBlank()) "${user.name}'s Room" else "Welcome to my room"
        val welcomeMessage = "Welcome to the party"

        val file = try {
            val tempFile = java.io.File(context.cacheDir, "default_room_image.jpg")
            val bitmap = android.graphics.BitmapFactory.decodeResource(context.resources, R.drawable.pk_premium_bg)
            val out = java.io.FileOutputStream(tempFile)
            bitmap.compress(android.graphics.Bitmap.CompressFormat.JPEG, 90, out)
            out.flush()
            out.close()
            tempFile
        } catch (e: Exception) {
            Log.e("LiveFragmentMain", "Error creating default room image file", e)
            null
        }

        if (file == null || !file.exists()) {
            customDialogClass.dismiss()
            android.widget.Toast.makeText(context, "Failed to initialize room media", android.widget.Toast.LENGTH_SHORT).show()
            return
        }

        val requestFile = file.asRequestBody("multipart/form-data".toMediaTypeOrNull())
        val body = okhttp3.MultipartBody.Part.createFormData("roomImage", file.name, requestFile)

        val map = HashMap<String, okhttp3.RequestBody>()
        map["roomName"] = roomTitle.toRequestBody("text/plain".toMediaTypeOrNull())
        map["roomWelcome"] = welcomeMessage.toRequestBody("text/plain".toMediaTypeOrNull())
        map["userId"] = userId.toRequestBody("text/plain".toMediaTypeOrNull())
        map["channel"] = userId.toRequestBody("text/plain".toMediaTypeOrNull())
        map["isPublic"] = "true".toRequestBody("text/plain".toMediaTypeOrNull())
        map["audio"] = "true".toRequestBody("text/plain".toMediaTypeOrNull())
        map["agoraUID"] = "0".toRequestBody("text/plain".toMediaTypeOrNull())

        val defaultThemePath = sessionManager.getStringValue("isDefaultBackground")
        map["background"] = (defaultThemePath ?: "").toRequestBody("text/plain".toMediaTypeOrNull())
        map["privateCode"] = "0".toRequestBody("text/plain".toMediaTypeOrNull())

        com.live.luplive.retrofit.RetrofitBuilder.create().makeLiveUser(map, body)
            .enqueue(object : retrofit2.Callback<com.live.luplive.live.model.LiveStreamRoot> {
                override fun onResponse(
                    call: retrofit2.Call<com.live.luplive.live.model.LiveStreamRoot>,
                    response: retrofit2.Response<com.live.luplive.live.model.LiveStreamRoot>
                ) {
                    customDialogClass.dismiss()
                    if (activity == null || isDetached) return

                    val resBody = response.body()
                    if (response.isSuccessful && resBody != null && resBody.isStatus) {
                        val liveUser = resBody.liveUser
                        if (liveUser != null) {
                            val data = Gson().toJson(liveUser)
                            val usersItem = Gson().fromJson(data, com.live.luplive.live.model.PkAudioLiveUserRoot.UsersItem::class.java)
                            persistOwnAudioRoom(usersItem)

                            val intent = Intent(context, HostLiveAudioActivity::class.java).apply {
                                putExtra(Const.DATA, data)
                                putExtra(Const.PRIVACY, "Public")
                            }
                            startActivity(intent)
                        } else {
                            android.widget.Toast.makeText(context, "Failed to create live room", android.widget.Toast.LENGTH_SHORT).show()
                        }
                    } else {
                        android.widget.Toast.makeText(context, "Failed to create live room", android.widget.Toast.LENGTH_SHORT).show()
                    }
                }

                override fun onFailure(
                    call: retrofit2.Call<com.live.luplive.live.model.LiveStreamRoot>,
                    t: Throwable
                ) {
                    customDialogClass.dismiss()
                    if (activity == null || isDetached) return
                    android.widget.Toast.makeText(context, "Network error. Failed to create live room", android.widget.Toast.LENGTH_SHORT).show()
                }
            })
    }

    private fun startBreathingAnimation(vararg views: View) {
        for (view in views) {
            val scaleX = android.animation.ObjectAnimator.ofFloat(view, "scaleX", 1.0f, 1.05f, 1.0f)
            val scaleY = android.animation.ObjectAnimator.ofFloat(view, "scaleY", 1.0f, 1.05f, 1.0f)
            scaleX.repeatCount = android.animation.ObjectAnimator.INFINITE
            scaleY.repeatCount = android.animation.ObjectAnimator.INFINITE
            scaleX.duration = 1500
            scaleY.duration = 1500
            
            val animatorSet = android.animation.AnimatorSet()
            animatorSet.playTogether(scaleX, scaleY)
            animatorSet.start()
        }
    }

    companion object {
        private const val TAG = "LiveFragmentMain"
        private const val HOME_FEED_PAGE = 0
    }
}

package com.live.luplive.reels.fragment

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.Log
import android.view.LayoutInflater
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.animation.Animation
import android.view.animation.AnimationUtils
import android.widget.Toast
import androidx.core.content.ContextCompat
import androidx.databinding.DataBindingUtil
import androidx.lifecycle.Observer
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.PagerSnapHelper
import androidx.recyclerview.widget.RecyclerView
import com.bumptech.glide.Glide
import com.bumptech.glide.load.MultiTransformation
import com.bumptech.glide.load.engine.DiskCacheStrategy
import com.bumptech.glide.load.resource.bitmap.CenterCrop
import com.live.luplive.R
import com.live.luplive.bottomsheets.BottomSheetReport
import com.live.luplive.bottomsheets.BottomSheetReportOption
import com.live.luplive.databinding.FragmentVideoListBinding
import com.live.luplive.databinding.ItemReelsBinding
import com.live.luplive.fragments.BaseFragment
import com.live.luplive.guestuser.activity.GuestActivity
import com.live.luplive.post.BottomSheetCommentLikeList
import com.live.luplive.reels.adapter.ReelsAdapter
import com.live.luplive.reels.model.ReliteRoot
import com.live.luplive.reels.utils.MyExoPlayer
import com.live.luplive.reels.viewmodel.ReelsViewModel
import com.live.luplive.retrofit.CommentApiCalling
import com.live.luplive.retrofit.Const
import com.live.luplive.share.BottomSheetShare
import com.live.luplive.viewModel.ViewModelFactory
import com.google.android.exoplayer2.Player
import com.google.android.exoplayer2.SimpleExoPlayer
import com.google.android.exoplayer2.ui.AspectRatioFrameLayout
import com.google.gson.Gson
import jp.wasabeef.glide.transformations.BlurTransformation

class VideoListFragment : BaseFragment(), Player.Listener {

    private lateinit var binding: FragmentVideoListBinding
    private var playerBinding: ItemReelsBinding? = null
    private lateinit var viewModel: ReelsViewModel
    private lateinit var commentApiCalling: CommentApiCalling

    private var animation: Animation? = null
    private var lastPosition = -1
    private var type = "default"

    companion object {
        private const val TAG = "VideoListFragment"
        private const val ARG_TYPE = "arg_type"

        @JvmStatic
        fun newInstance(type: String): VideoListFragment {
            val fragment = VideoListFragment()
            val args = Bundle()
            args.putString(ARG_TYPE, type)
            fragment.arguments = args
            return fragment
        }
    }

    override fun onCreateView(
        inflater: LayoutInflater,
        container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View {
        arguments?.let {
            type = it.getString(ARG_TYPE, "default")
        }

        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_video_list, container, false)
        initWindowFlags()
        initViewModel()
        initView()
        initListeners()
        loadInitialReels()
        return binding.root
    }

    private fun initWindowFlags() {
        // Handled dynamically by the parent fragment (FeedFragmentMain) to avoid preloading race conditions
    }

    private fun initViewModel() {
        viewModel = ViewModelFactory(ReelsViewModel()).create(ReelsViewModel::class.java)
        viewModel.init(activity)
        binding.viewModel = viewModel
        commentApiCalling = CommentApiCalling(requireActivity())
    }

    private fun loadInitialReels() {
        if (sessionManager.user != null) {
            viewModel.getReliteData(false, sessionManager.user.id, true, false, 0)
        }
    }

    private fun initView() {
        animation = AnimationUtils.loadAnimation(requireContext(), R.anim.slow_rotate)
        binding.rvReels.adapter = viewModel.reelsAdapter

        Glide.with(this)
            .load(R.drawable.avk_girl)
            .diskCacheStrategy(DiskCacheStrategy.ALL)
            .transform(MultiTransformation(BlurTransformation(95), CenterCrop()))
            .into(binding.backImageBlur)

        PagerSnapHelper().attachToRecyclerView(binding.rvReels)

        // Dynamic status bar/inset layout change listener to fix video snapping alignment offset bug
        binding.rvReels.addOnLayoutChangeListener { _, _, top, _, bottom, _, oldTop, _, oldBottom ->
            val height = bottom - top
            val oldHeight = oldBottom - oldTop
            if (height != oldHeight && oldHeight > 0) {
                val layoutManager = binding.rvReels.layoutManager as? LinearLayoutManager
                if (layoutManager != null && lastPosition >= 0) {
                    binding.rvReels.post {
                        // Clear recycled view caches and notify adapter to force items to be fully remeasured with new height
                        binding.rvReels.recycledViewPool.clear()
                        viewModel.reelsAdapter.notifyDataSetChanged()
                        layoutManager.scrollToPositionWithOffset(lastPosition, 0)
                    }
                }
            }
        }
    }

    private fun initListeners() {
        setupRefreshListeners()
        setupScrollListener()
        setupAdapterCallbacks()
    }

    private fun setupRefreshListeners() {
        binding.swipeRefresh.setOnRefreshListener {
            MyExoPlayer.getInstance().stopAndReleasePlayer()

            val layoutManager = binding.rvReels.layoutManager as? LinearLayoutManager
            if (layoutManager != null) {
                lastPosition = layoutManager.findFirstVisibleItemPosition()
            }

            loadInitialReels()
        }

        binding.swipeRefresh.setOnLoadMoreListener {
            if (sessionManager.user != null) {
                viewModel.getReliteData(true, sessionManager.user.id, true, false, 0)
            }
        }

        viewModel.isLoadCompleted.observe(viewLifecycleOwner, Observer { completed ->
            if (completed == null) return@Observer
            binding.swipeRefresh.finishRefresh()
            binding.swipeRefresh.finishLoadMore()
            viewModel.isFirstTimeLoading.set(false)
            viewModel.isLoadMoreLoading.set(false)

            val layoutManager = binding.rvReels.layoutManager as? LinearLayoutManager
            if (layoutManager != null) {
                binding.rvReels.post {
                    layoutManager.scrollToPositionWithOffset(lastPosition, 0)

                    val holder = binding.rvReels.findViewHolderForAdapterPosition(lastPosition)
                    if (holder is ReelsAdapter.ReelsViewHolder) {
                        val binding1 = holder.binding
                        val videoUrl = viewModel.reelsAdapter.currentList[lastPosition].video
                        playVideo(videoUrl, binding1)
                    }
                }
            }
        })
    }

    private fun setupScrollListener() {
        binding.rvReels.addOnScrollListener(object : RecyclerView.OnScrollListener() {
            override fun onScrollStateChanged(recyclerView: RecyclerView, newState: Int) {
                if (newState != RecyclerView.SCROLL_STATE_IDLE) return

                val layoutManager = recyclerView.layoutManager as? LinearLayoutManager
                var position = 0
                if (layoutManager != null) {
                    position = layoutManager.findFirstCompletelyVisibleItemPosition()
                    if (position == -1) {
                        position = layoutManager.findFirstVisibleItemPosition()
                    }
                }

                if (position >= 0 && position != lastPosition &&
                    position < viewModel.reelsAdapter.currentList.size
                ) {
                    var itemView: View? = null
                    if (layoutManager != null) {
                        itemView = layoutManager.findViewByPosition(position)
                    }
                    if (itemView != null) {
                        val binding1: ItemReelsBinding? = DataBindingUtil.bind(itemView)
                        if (binding1 != null) {
                            lastPosition = position

                            binding1.lytSound.startAnimation(animation)
                            val videoUrl = viewModel.reelsAdapter.currentList[position].video

                            try {
                                playVideo(videoUrl, binding1)
                            } catch (e: Exception) {
                                Log.e(TAG, "playVideo error ==== ", e)
                            }

                            preloadSurroundingVideos(position)
                        }
                    }
                }
            }
        })
    }

    private fun preloadSurroundingVideos(position: Int) {
        try {
            val preloadRange = 2 // preload only next 2 videos
            val list = viewModel.reelsAdapter.currentList
            for (offset in 1..preloadRange) {
                val preloadIndex = position + offset
                if (preloadIndex >= 0 && preloadIndex < list.size) {
                    val preloadUrl = list[preloadIndex].video
                    MyExoPlayer.getInstance().preloadToCache(preloadUrl)
                }
            }
        } catch (e: Exception) {
            Log.e(TAG, "Preloading error ==== ", e)
        }
    }

    private fun setupAdapterCallbacks() {
        viewModel.reelsAdapter.setListener(object : ReelsAdapter.OnReelsVideoAdapterListener {
            override fun onItemClick(binding: ItemReelsBinding, pos: Int, type: Int) {
                Log.d(TAG, "onItemClick fired. Pos: $pos Type: $type")
                if (pos >= viewModel.reelsAdapter.currentList.size) return

                lastPosition = pos

                if (type == 1) {
                    playVideo(viewModel.reelsAdapter.currentList[pos].video, binding)
                } else if (type == 2) {
                    val player = MyExoPlayer.getInstance().getPlayer(requireContext())

                    if (binding.playerView.player == null) {
                        binding.playerView.player = player
                    }

                    val currentlyPlaying = player.playWhenReady
                    player.playWhenReady = !currentlyPlaying
                    showMediaButton()
                }
            }

            override fun onClickCommentList(reel: ReliteRoot.VideoItem, pos: Int) {
                lastPosition = pos
                BottomSheetCommentLikeList.newInstance(
                    null,
                    Gson().toJson(reel),
                    BottomSheetCommentLikeList.COMMENTS
                ).show(requireActivity().supportFragmentManager, "ReliteCommentBottomSheet")
            }

            override fun onClickLikeList(reel: ReliteRoot.VideoItem) {
                BottomSheetCommentLikeList.newInstance(
                    null,
                    Gson().toJson(reel),
                    BottomSheetCommentLikeList.LIKES
                ).show(requireActivity().supportFragmentManager, "ReliteLikeBottomSheet")
            }

            override fun onDoubleClick(reel: ReliteRoot.VideoItem, e: MotionEvent, binding: ItemReelsBinding) {
                showHeart(e, binding)
                if (!reel.isLike) binding.likebtn.performClick()
            }

            override fun onClickLike(binding: ItemReelsBinding, pos: Int, reel: ReliteRoot.VideoItem) {
                val isLiked1 = reel.isLike
                val like1 = if (!isLiked1) {
                    reel.like + 1
                } else {
                    reel.like - 1
                }
                reel.likeCount = like1
                reel.isLike = !isLiked1
                binding.tvLikeCount.text = like1.toString()

                commentApiCalling.toggleLikeRelite(viewModel.reelsAdapter.currentList[pos].id) {
                    // callback implementation if needed
                }
            }

            override fun onClickShare(reel: ReliteRoot.VideoItem) {
                shareRelite(reel)
            }

            override fun onClickUser(reel: ReliteRoot.VideoItem) {
                startActivity(Intent(activity, GuestActivity::class.java).putExtra(Const.USERID, reel.userId))
            }

            override fun onMentionClick(userName: String) {
                startActivity(Intent(activity, GuestActivity::class.java).putExtra(Const.USERNAME, userName))
            }

            override fun onHashTagClick(hashTag: String) {
                // not implemented
            }

            override fun onClickReport(reel: ReliteRoot.VideoItem) {
                openReportSheet(reel.userId)
            }
        })
    }

    private fun playVideo(videoUrl: String, itemReelsBinding: ItemReelsBinding) {
        Log.d(TAG, "Playing video: ==== $videoUrl")

        if (playerBinding != null && playerBinding != itemReelsBinding) {
            playerBinding?.playerView?.player = null
        }

        playerBinding = itemReelsBinding
        itemReelsBinding.buffering.visibility = View.VISIBLE

        MyExoPlayer.getInstance().playVideo(requireContext(), videoUrl)
        val player = MyExoPlayer.getInstance().getPlayer(requireContext())

        itemReelsBinding.playerView.player = player
        itemReelsBinding.playerView.useController = false
        itemReelsBinding.playerView.resizeMode = AspectRatioFrameLayout.RESIZE_MODE_ZOOM
        player.playWhenReady = true
        player.addListener(this)
    }

    private fun showMediaButton() {
        val player = MyExoPlayer.getInstance().getPlayer(requireContext()) ?: return

        val icon = if (player.playWhenReady) R.drawable.icon_pause else R.drawable.icon_play
        binding.imgMedia.setImageDrawable(ContextCompat.getDrawable(requireContext(), icon))
        binding.imgMedia.visibility = View.VISIBLE

        Handler(Looper.getMainLooper()).postDelayed({
            binding.imgMedia.visibility = View.GONE
        }, 1000)
    }

    private fun openReportSheet(userId: String) {
        BottomSheetReportOption(requireContext(), object : BottomSheetReportOption.OnReportedListener {
            override fun onReported() {
                BottomSheetReport(requireContext(), userId) {
                    Toast.makeText(
                        requireActivity(),
                        getString(R.string.we_will_take_immediate_action_thank_you),
                        Toast.LENGTH_SHORT
                    ).show()
                }
            }

            override fun onBlocked() {
                if (sessionManager.user != null) {
                    Handler(Looper.getMainLooper()).postDelayed({
                        viewModel.getReliteData(false, sessionManager.user.id, true, false, 0)
                    }, 300)
                }
            }
        })
    }

    private fun shareRelite(reel: ReliteRoot.VideoItem) {
        if (activity == null) return
        BottomSheetShare(
            requireActivity(),
            "reel",
            reel.id ?: "",
            if (!reel.caption.isNullOrEmpty()) reel.caption else "Watch Reel",
            reel.name ?: "Creator",
            reel.screenshot ?: ""
        ).show()
    }

    fun showHeart(e: MotionEvent, binding: ItemReelsBinding) {
        binding.heartAnimation.visibility = View.VISIBLE
        binding.heartAnimation.alpha = 1f
        binding.heartAnimation.scaleX = 0f
        binding.heartAnimation.scaleY = 0f

        binding.heartAnimation.animate()
            .alpha(1f)
            .scaleX(1.5f)
            .scaleY(1.5f)
            .setDuration(300)
            .withEndAction {
                binding.heartAnimation.animate()
                    .alpha(0f)
                    .setDuration(300)
                    .withEndAction { binding.heartAnimation.visibility = View.GONE }
                    .start()
            }
            .start()
    }

    override fun onResume() {
        super.onResume()
        if (userVisibleHint || isVisible) {
            resumeVideo()
        }
    }

    @Deprecated("Deprecated in Java")
    override fun setUserVisibleHint(isVisibleToUser: Boolean) {
        super.setUserVisibleHint(isVisibleToUser)
        if (isVisibleToUser) {
            resumeVideo()
        }
    }

    fun resumeVideo() {
        if (viewModel.reelsAdapter.currentList.isNotEmpty()) {
            val pos = 0
            viewModel.reelsAdapter.playVideoAt(pos)

            binding.rvReels.postDelayed({
                val holder = binding.rvReels.findViewHolderForAdapterPosition(pos)
                if (holder is ReelsAdapter.ReelsViewHolder) {
                    val binding1 = holder.binding
                    playVideo(viewModel.reelsAdapter.currentList[pos].video, binding1)
                }
            }, 200)
        }
    }

    override fun onPause() {
        super.onPause()
        val player = MyExoPlayer.getInstance().getPlayer(requireContext())
        if (player != null) {
            player.playWhenReady = false
        }
    }

    override fun onDestroy() {
        MyExoPlayer.getInstance().stopAndReleasePlayer()
        MyExoPlayer.getInstance().releasePreloader()
        super.onDestroy()
    }

    override fun onPlaybackStateChanged(playbackState: Int) {
        val playerBinding = playerBinding ?: return

        when (playbackState) {
            Player.STATE_BUFFERING -> {
                binding.buffering.visibility = View.VISIBLE
                binding.backImageBlur.visibility = View.VISIBLE
            }
            Player.STATE_READY -> {
                binding.buffering.visibility = View.GONE
                binding.backImageBlur.visibility = View.GONE
                playerBinding.buffering.visibility = View.GONE
            }
            Player.STATE_ENDED -> {
                Toast.makeText(activity, getString(R.string.live_ended), Toast.LENGTH_SHORT).show()
                Handler(Looper.getMainLooper()).postDelayed({
                    activity?.finish()
                }, 2000)
            }
        }
    }

    override fun onHiddenChanged(hidden: Boolean) {
        super.onHiddenChanged(hidden)
        if (!hidden) {
            onResume()
        } else {
            MyExoPlayer.getInstance().getPlayer(requireContext())?.playWhenReady = false
        }
    }
}

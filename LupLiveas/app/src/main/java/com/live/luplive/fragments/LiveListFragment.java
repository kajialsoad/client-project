package com.live.luplive.fragments;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.core.content.ContextCompat;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.databinding.FragmentLiveListBinding;
import com.live.luplive.databinding.ItemPkInviteHostBinding;
import com.live.luplive.databinding.ItemVideoGridBinding;
import com.live.luplive.fake.activity.FakeAudioWatchActivity;
import com.live.luplive.fake.activity.FakeWatchLiveActivity;
import com.live.luplive.fake.activity.FakeWatchPKLiveActivity;
import com.live.luplive.guestuser.activity.SearchActivity;
import com.live.luplive.live.activity.HostLiveAudioActivity;
import com.live.luplive.live.activity.HostPKLiveActivity;
import com.live.luplive.live.activity.WatchAudioLiveActivity;
import com.live.luplive.live.adapter.LiveListAdapter;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.utils.FloatingButtonService;
import com.live.luplive.modelclass.LiveListViewModel;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.profile.activity.ProfileActivity;
import com.live.luplive.retrofit.Const;
import com.live.luplive.socket.MySocketManager;
import com.live.luplive.viewModel.AppBarControlViewModel;
import com.live.luplive.viewModel.ViewModelFactory;
import com.google.gson.Gson;
import com.google.gson.JsonObject;

import org.json.JSONException;
import org.json.JSONObject;

public class LiveListFragment extends BaseFragment {

    private static final String TAG = "LiveListFragment";
    private static final String ARG_TYPE = "live_list_type";

    private FragmentLiveListBinding binding;
    private LiveListViewModel viewModel;
    private String type = "All";
    private String activeMineType = "MineRecently";
    private boolean isGone = false;

    private AppBarControlViewModel appBarBus;
    private boolean lastExpandedState = true; // start as expanded

    private boolean scrollToTopOnNextContent = false;


    public LiveListFragment() {
    }

    public LiveListFragment(String type) {
        Bundle args = new Bundle();
        args.putString(ARG_TYPE, type != null ? type : "All");
        setArguments(args);
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        Bundle args = getArguments();
        if (args != null) {
            type = args.getString(ARG_TYPE, "All");
        }
    }

    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, ViewGroup container, Bundle savedInstanceState) {
        binding = DataBindingUtil.inflate(inflater, R.layout.fragment_live_list, container, false);
        binding.setLifecycleOwner(getViewLifecycleOwner());
        viewModel = new ViewModelProvider(this, new ViewModelFactory(new LiveListViewModel()).createFor())
                .get(LiveListViewModel.class);
        appBarBus = new ViewModelProvider(requireParentFragment())
                .get(AppBarControlViewModel.class);


        setupRecyclerView();

        binding.setViewModel(viewModel);

        // FIRST LOAD ONLY (show shimmer here)
      /*  viewModel.init(requireContext(), type);
        if (viewModel.liveListAdapter.getItemCount() == 0) {
            viewModel.noDataFound.set(false);
            toggleShimmer(true);            // <-- show only once before the first load
            viewModel.getData(false);       // normal load
        } else {
            toggleShimmer(false);
        }*/

        viewModel.init(requireContext(), getActiveType());
        showLoading();
        viewModel.getData(false);

        if ("All".equals(type) && appBarBus != null) {
            appBarBus.homeCategory().observe(getViewLifecycleOwner(), category -> {
                if (category == null || category.equals(viewModel.getType())) {
                    return;
                }
                viewModel.setType(category);
                applyCurrentViewMode();
                showLoading();
                viewModel.getData(false);
            });

            appBarBus.isGridMode().observe(getViewLifecycleOwner(), isGrid -> {
                if (isGrid != null) {
                    applyCurrentViewMode();
                    if (binding.shimmer.getVisibility() == View.VISIBLE) {
                        binding.shimmerForParty.setVisibility(!isGrid ? View.VISIBLE : View.GONE);
                        binding.shimmerForVideo.setVisibility(isGrid ? View.VISIBLE : View.GONE);
                    }
                }
            });
        }

        initLister();
        return binding.getRoot();
    }

    private void setupRecyclerView() {
        boolean grid = isCurrentlyGrid();
        GridLayoutManager layoutManager = new GridLayoutManager(requireContext(), grid ? 2 : 1);
        binding.rvVideos.setLayoutManager(layoutManager);
        viewModel.liveListAdapter.updateViewMode(grid ? LiveListAdapter.LIVE_LIST_MODE : LiveListAdapter.PARTY_MODE);
        binding.rvVideos.setAdapter(viewModel.liveListAdapter);

/*        binding.rvVideos.setClipToPadding(false);
        binding.rvVideos.setPadding(0, 0, 0,
                getResources().getDimensionPixelSize(R.dimen.bottom_offset_dp));*/

        binding.rvVideos.setNestedScrollingEnabled(true);
        binding.rvVideos.setItemViewCacheSize(20);
        binding.rvVideos.setHasFixedSize(true);

        // Prevent change animations flicker
        RecyclerView.ItemAnimator ia = binding.rvVideos.getItemAnimator();
        if (ia instanceof androidx.recyclerview.widget.SimpleItemAnimator) {
            ((androidx.recyclerview.widget.SimpleItemAnimator) ia).setSupportsChangeAnimations(false);
        }

        binding.rvVideos.addOnScrollListener(new RecyclerView.OnScrollListener() {
            @Override
            public void onScrolled(@NonNull RecyclerView recyclerView, int dx, int dy) {
                super.onScrolled(recyclerView, dx, dy);

                // User scrolls up (content moves up) -> collapse AppBar
                if (dy > 0) {
                    if (lastExpandedState) {
                        appBarBus.requestCollapse();
                        lastExpandedState = false;
                    }
                }

                // User scrolls down and we've reached the very top -> expand AppBar
                // canScrollVertically(-1) == false means we're at the top
                if (dy < 0 && !binding.rvVideos.canScrollVertically(-1)) {
                    if (!lastExpandedState) {
                        appBarBus.requestExpand();
                        lastExpandedState = true;
                    }
                }

                GridLayoutManager layoutManager = (GridLayoutManager) recyclerView.getLayoutManager();
                if (layoutManager == null) return;

                int totalItemCount = layoutManager.getItemCount();
                int lastVisibleItemPosition = layoutManager.findLastVisibleItemPosition();
                int visibleThreshold = Const.LIMIT; // Preload next page 4 items before end

//                Log.d(TAG, "Scroll position: --- " + lastVisibleItemPosition + " / " + totalItemCount);

                if (!viewModel.isLoading() && viewModel.hasMoreData() &&
                        totalItemCount <= (lastVisibleItemPosition + visibleThreshold)) {
                    viewModel.getData(true);
                }
            }
        });
    }

    @Override
    public void onResume() {
        super.onResume();
        isGone = false;

        if (!requireActivity().isFinishing()) {
            binding.ivProfile.setUserImage(
                    sessionManager.getUser().getImage(),
                    sessionManager.getUser().getAvatarFrameImage(),
                    15
            );

            binding.ivProfile.setCouplePartner(null);
            com.live.luplive.utils.CoupleFrameResolver.resolve(
                    sessionManager.getUser().getId(),
                    sessionManager.getUser().getAvatarFrameImage(),
                    partnerImage -> {
                        if (isAdded() && getActivity() != null && !requireActivity().isFinishing()) {
                            binding.ivProfile.setCouplePartner(partnerImage);
                        }
                    });
        }
        // Mine must reload after delete/create so the host's own room is restored.
        if ("Mine".equals(type)) {
            viewModel.forceRefreshOwnRoom();
        } else {
            viewModel.refreshSilentlyIfStale();
        }

        if (binding.shimmer.getVisibility() == View.VISIBLE) {
            binding.shimmer.startShimmer();
        }
    }

    private void initLister() {
        setupMineSubTabs();

        binding.swipeRefresh.setOnRefreshListener((refreshLayout) -> {
            appBarBus.requestExpand();
            viewModel.noDataFound.set(false);
            scrollToTopOnNextContent = true;
            viewModel.getData(false);
        });
        binding.swipeRefresh.setOnLoadMoreListener(refreshLayout -> {
            viewModel.getData(true);
        });
      /*  viewModel.isLoadingComplete.observe(getViewLifecycleOwner(), aBoolean -> {
            if (aBoolean != null && aBoolean) {
                toggleShimmer(false);
                binding.swipeRefresh.finishLoadMore();
                binding.swipeRefresh.finishRefresh();
            }
        });*/

        viewModel.isLoadingComplete.observe(getViewLifecycleOwner(), aBoolean -> {
            if (Boolean.TRUE.equals(aBoolean)) {
                binding.swipeRefresh.finishLoadMore();
                binding.swipeRefresh.finishRefresh();

                if (viewModel.liveListAdapter.getItemCount() > 0) {
                    showContent();      // hide shimmer, show list
                    if (scrollToTopOnNextContent) {
                        binding.rvVideos.post(this::scrollGridToTop); // NEW: snap to top after layout
                        scrollToTopOnNextContent = false;
                    }
                } else {
                    showEmpty();        // hide shimmer, show empty state
                }
            }
        });

        binding.ivProfile.setOnClickListener(v -> {
            startActivity(new Intent(getActivity(), ProfileActivity.class));
            requireActivity().overridePendingTransition(R.anim.fade_in, R.anim.fade_out);
        });

        binding.ivSearch.setOnClickListener(v -> {
            startActivity(new Intent(getActivity(), SearchActivity.class));
            doTransition(Const.BOTTOM_TO_UP);
        });

        viewModel.liveListAdapter.setOnHostClickLister(new LiveListAdapter.OnHostClickLister() {
            @Override
            public void onHostItemClick(PkAudioLiveUserRoot.UsersItem userDummy, ItemVideoGridBinding itemVideoGridBinding, ItemPkInviteHostBinding itemPkInviteHostBinding) {
                Log.d(TAG, "onHostItemClick: userDummy.isAudio()  " + userDummy.isAudio());

                Log.d(TAG, "onHostItemClick: ===" + userDummy.getBlockedUsers());

                if (userDummy.getBlockedUsers() != null) {

                    for (int i = 0; i < userDummy.getBlockedUsers().size(); i++) {
                        if (userDummy.getBlockedUsers().get(i).getBlockedUserId().equals(sessionManager.getUser().getId())) {
                            Toast.makeText(requireActivity(), getString(R.string.you_are_blocked_by_host), Toast.LENGTH_SHORT).show();
                            return;
                        }
                    }
                }

                if (viewModel.getBlockedUserIds().contains(userDummy.getLiveUserId())) {
                    Toast.makeText(requireActivity(), getString(R.string.you_are_blocked_by_host), Toast.LENGTH_SHORT).show();
                    return;
                }

                if (isOwnLiveRoom(userDummy)) {
                    openOwnAudioRoom(userDummy);
                    return;
                }

                if (sessionManager.getIsUserBackgroundLive()) {
                    if (userDummy.getLiveUserId() != null) {

                        String currentUserId = userDummy.getLiveUserId();
                        String backgroundLiveChannel = (sessionManager.getUserAudioBgModel() != null) ? sessionManager.getUserAudioBgModel().getLiveUserId() : "";

                        if (!currentUserId.isEmpty() && !backgroundLiveChannel.isEmpty() && !currentUserId.equals(backgroundLiveChannel)) {

                            if (sessionManager.getUser().getImage() != null) {
                                getContext().startService(new Intent(getContext(), FloatingButtonService.class).putExtra("image", sessionManager.getUser().getImage()));
                            }


                            new PopupBuilder(requireActivity()).showSimplePopup(getString(R.string.you_are_currently_in_audioroom_please_exit_room_and_watch_live), getString(R.string.dismiss), new PopupBuilder.OnPopupClickListener() {
                                @Override
                                public void onClickContinue() {

                                }
                            });
                        } else {
                            // ✅ FIX: Check if clicking on their own saved room (host rejoin)
                            boolean isOwnSavedRoom = false;
                            if (sessionManager.getLiveUserForBackground() != null) {
                                String savedRoomId = sessionManager.getLiveUserForBackground().getLiveUserId();
                                if (savedRoomId != null && savedRoomId.equals(currentUserId)) {
                                    isOwnSavedRoom = true;
                                }
                            }
                            
                            // ✅ Allow join if: 1) Has exited (can join any room) OR 2) Clicking own saved room
                            if (sessionManager.getIsAudioRoomExit() || isOwnSavedRoom) {
                                
                                if (isOwnSavedRoom) {
                                    // ✅ Rejoining own room as host
                                    Intent intent = new Intent(requireActivity(), HostLiveAudioActivity.class);
                                    intent.putExtra(Const.DATA, new Gson().toJson(sessionManager.getLiveUserForBackground()));
                                    intent.putExtra(Const.PRIVACY, "Public");
                                    startActivity(intent);
                                } else if (userDummy.isAudio() && !userDummy.isIsFake() && !userDummy.isIsPkMode()) {
                                    startActivity(new Intent(requireActivity(), WatchAudioLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                                } else if (userDummy.isIsFake() && !userDummy.isAudio() && !userDummy.isIsPkMode()) {
                                    startActivity(new Intent(requireActivity(), FakeWatchLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                                } else if (userDummy.isIsFake() && userDummy.isIsPkMode() && !userDummy.isAudio()) {
                                    Log.d(TAG, "onHostItemClick: fake pk");
                                    startActivity(new Intent(requireActivity(), FakeWatchPKLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                                } else if (userDummy.isIsFake() && !userDummy.isIsPkMode() && userDummy.isAudio()) {
                                    Log.d(TAG, "onHostItemClick: fake audio");
                                    startActivity(new Intent(requireActivity(), FakeAudioWatchActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                                } else {
                                    singleLiveUserEventFire(userDummy);
                                }
                            } else {
                                // ✅ User is in a room and trying to join different room
                                if (currentUserId.equals(backgroundLiveChannel)) {
                                    // Same room - allow rejoin
                                    if (sessionManager.getBooleanValue("isHostKeep")) {
                                        Intent intent = new Intent(requireActivity(), HostLiveAudioActivity.class);
                                        intent.putExtra(Const.DATA, new Gson().toJson(sessionManager.getLiveUserForBackground()));
                                        intent.putExtra(Const.PRIVACY, "Public");
                                        startActivity(intent);
                                    } else {
                                        startActivity(new Intent(requireActivity(), WatchAudioLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                                    }
                                } else {
                                    // Different room - show error
                                    new PopupBuilder(requireActivity()).showSimplePopup(getString(R.string.you_are_currently_in_audioroom_please_exit_room_and_watch_live), getString(R.string.dismiss), new PopupBuilder.OnPopupClickListener() {
                                        @Override
                                        public void onClickContinue() {
                                        }
                                    });
                                }
                            }
                        }
                    } else {


                        if (sessionManager.getUser().getImage() != null) {
                            getContext().startService(new Intent(getContext(), FloatingButtonService.class).putExtra("image", sessionManager.getUser().getImage()));
                        }

                        new PopupBuilder(requireActivity()).showSimplePopup(getString(R.string.you_are_currently_in_audioroom_please_exit_room_and_watch_live), getString(R.string.dismiss), new PopupBuilder.OnPopupClickListener() {
                            @Override
                            public void onClickContinue() {

                            }
                        });
                    }

                } else {

                    if (sessionManager.getIsAudioRoomExit()) {
                        if (sessionManager.getIsUserBackgroundLive()) {
                            JsonObject jsonObject = new JsonObject();
                            jsonObject.addProperty("userId", sessionManager.getUser().getId());
                            jsonObject.addProperty("liveUserMongoId", sessionManager.getUserAudioBgModel().getId());
                            jsonObject.addProperty("liveStreamingId", sessionManager.getUserAudioBgModel().getLiveStreamingId());

                            MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_PARTICIPATED, jsonObject);

                            ((MainApplication) requireActivity().getApplication()).rtcEngine().leaveChannel();
                            JSONObject jsonObject1 = new JSONObject();
                            try {
                                jsonObject1.put("liveStreamingId", sessionManager.getUserAudioBgModel().getLiveStreamingId());
                                jsonObject1.put("liveUserMongoId", sessionManager.getUserAudioBgModel().getId());
                                jsonObject1.put("userId", sessionManager.getUser().getId());
                                jsonObject1.put("isVIP", sessionManager.getUser().isIsVIP());
                                jsonObject1.put("image", sessionManager.getUser().getImage());
                                jsonObject1.put("name", sessionManager.getUser().getName());
                                jsonObject1.put("gender", sessionManager.getUser().getGender());
                                jsonObject1.put("country", sessionManager.getUser().getCountry());
                                jsonObject1.put("userName", sessionManager.getUser().getName());
                                jsonObject1.put("avatarFrame", sessionManager.getUser().getAvatarFrameImage());
                                jsonObject1.put("entrySvga", sessionManager.getUser().getSvgaImage());
                                MySocketManager.getInstance().getSocket().emit(Const.EVENT_LESS_VIEW, jsonObject1);
                            } catch (JSONException e) {
                                e.printStackTrace();
                            }
                        }

                        // Own room is handled above — never send the host in as a viewer.
                        if (userDummy.isAudio() && !userDummy.isIsFake() && !userDummy.isIsPkMode()) {
                            startActivity(new Intent(requireActivity(), WatchAudioLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                        } else if (userDummy.isIsFake() && !userDummy.isAudio() && !userDummy.isIsPkMode()) {
                            startActivity(new Intent(requireActivity(), FakeWatchLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                        } else if (userDummy.isIsFake() && userDummy.isIsPkMode() && !userDummy.isAudio()) {
                            Log.d(TAG, "onHostItemClick: fake pk");
                            startActivity(new Intent(requireActivity(), FakeWatchPKLiveActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                        } else if (userDummy.isIsFake() && !userDummy.isIsPkMode() && userDummy.isAudio()) {
                            Log.d(TAG, "onHostItemClick: fake audio");
                            startActivity(new Intent(requireActivity(), FakeAudioWatchActivity.class).putExtra(Const.DATA, new Gson().toJson(userDummy)));
                        } else {
                            singleLiveUserEventFire(userDummy);
                        }
                    } else {
                        // ✅ FIX: Resume their own Audio Background Room if they click it from the feed!
                        String backgroundLiveChannel = (sessionManager.getLiveUserForBackground() != null) ? sessionManager.getLiveUserForBackground().getLiveUserId() : "";
                        if (userDummy.getLiveUserId() != null && userDummy.getLiveUserId().equals(backgroundLiveChannel)) {
                            Intent intent = new Intent(requireActivity(), HostLiveAudioActivity.class);
                            intent.putExtra(Const.DATA, new Gson().toJson(sessionManager.getLiveUserForBackground()));
                            intent.putExtra(Const.PRIVACY, "Public");
                            startActivity(intent);
                        } else {
                            new PopupBuilder(requireActivity()).showSimplePopup(getString(R.string.you_are_currently_in_audioroom_please_exit_room_and_watch_live), getString(R.string.dismiss), new PopupBuilder.OnPopupClickListener() {
                                @Override
                                public void onClickContinue() {

                                }
                            });
                        }
                    }
                }
            }
        });
    }

    private void setupMineSubTabs() {
        if (!"Mine".equals(type)) {
            binding.lytMineSubTabs.setVisibility(View.GONE);
            return;
        }

        binding.lytMineSubTabs.setVisibility(View.VISIBLE);
        updateMineSubTabUi();

        binding.tvRecently.setOnClickListener(v -> switchMineType("MineRecently"));
        binding.tvFollow.setOnClickListener(v -> switchMineType("MineFollow"));
    }

    private void switchMineType(String nextType) {
        if (nextType.equals(activeMineType)) return;

        activeMineType = nextType;
        updateMineSubTabUi();
        viewModel.setType(activeMineType);
        showLoading();
        viewModel.getData(false);
    }

    private void updateMineSubTabUi() {
        boolean isRecently = "MineRecently".equals(activeMineType);
        setMineSubTabSelected(binding.tvRecently, isRecently);
        setMineSubTabSelected(binding.tvFollow, !isRecently);
    }

    private void setMineSubTabSelected(android.widget.TextView tab, boolean selected) {
        tab.setBackground(ContextCompat.getDrawable(requireContext(), selected ? R.drawable.bg_home_tab_selected : R.drawable.bg_home_tab_unselected));
        tab.setTextColor(ContextCompat.getColor(requireContext(), selected ? R.color.white : R.color.black));
    }

    private String getActiveType() {
        return "Mine".equals(type) ? activeMineType : type;
    }

    private boolean isOwnLiveRoom(PkAudioLiveUserRoot.UsersItem user) {
        if (user == null || sessionManager == null || sessionManager.getUser() == null) {
            return false;
        }
        String myId = sessionManager.getUser().getId();
        if (myId == null || myId.isEmpty()) {
            return false;
        }
        return myId.equals(user.getLiveUserId()) || myId.equals(user.getChannel());
    }

    private void openOwnAudioRoom(PkAudioLiveUserRoot.UsersItem userDummy) {
        PkAudioLiveUserRoot.UsersItem saved = sessionManager.getLiveUserForBackground();
        PkAudioLiveUserRoot.UsersItem room = userDummy;
        if (saved != null && userDummy != null
                && saved.getLiveStreamingId() != null
                && saved.getLiveStreamingId().equals(userDummy.getLiveStreamingId())) {
            room = saved;
        }
        Intent intent = new Intent(requireActivity(), HostLiveAudioActivity.class);
        intent.putExtra(Const.DATA, new Gson().toJson(room));
        intent.putExtra(Const.PRIVACY, "Public");
        startActivity(intent);
    }

    private boolean isCurrentlyGrid() {
        if ("All".equals(type) && appBarBus != null) {
            Boolean grid = appBarBus.isGridMode().getValue();
            return grid == null || grid;
        }
        return !isRoomListMode();
    }

    private void applyCurrentViewMode() {
        if (!isAdded() || binding == null) return;
        boolean grid = isCurrentlyGrid();
        int targetMode = grid ? LiveListAdapter.LIVE_LIST_MODE : LiveListAdapter.PARTY_MODE;
        viewModel.liveListAdapter.updateViewMode(targetMode);
        GridLayoutManager layoutManager = (GridLayoutManager) binding.rvVideos.getLayoutManager();
        if (layoutManager != null) {
            layoutManager.setSpanCount(grid ? 2 : 1);
        }
    }

    private boolean isRoomListMode() {
        String activeType = getActiveType();
        return "MineRecently".equals(activeType)
                || "MineFollow".equals(activeType);
    }

    private void singleLiveUserEventFire(PkAudioLiveUserRoot.UsersItem user) {
        customDialogClass.show();

        try {
            JSONObject json = new JSONObject();
            json.put("userId", user.getLiveUserId());
            json.put("joinUserId", sessionManager.getUser().getId());
            json.put("liveStreamingId", user.getLiveStreamingId());
            json.put("type", user.isAudio() ? "audio" : "other");

            MySocketManager.getInstance().getSocket().emit("singleLiveUser", json);

        } catch (JSONException e) {
            Log.e(TAG, "Error creating JSON for socket event", e);
        }

        MySocketManager.getInstance().getSocket().once(Const.DUMMY, args -> {
            requireActivity().runOnUiThread(() -> {
                if (args.length > 0 && args[0] != null) {
                    PkAudioLiveUserRoot.UsersItem socketUser =
                            new Gson().fromJson(args[0].toString(), PkAudioLiveUserRoot.UsersItem.class);

                    if (!isGone) {
                        isGone = true;
                        Intent intent = new Intent(requireActivity(), HostPKLiveActivity.class);
                        intent.putExtra(Const.IS_HOST, false);
                        intent.putExtra(Const.DATA, new Gson().toJson(socketUser));
                        startActivity(intent);
                    }
                }
                customDialogClass.dismiss();
            });
        });

        MySocketManager.getInstance().getSocket().once(Const.IS_LIVE_USER, args -> {
            requireActivity().runOnUiThread(() -> {
                if (args.length > 0 && args[0] != null && !requireActivity().isFinishing()) {
                    Toast.makeText(requireContext(),
                            user.getName() + getString(R.string.s_live_has_ended),
                            Toast.LENGTH_SHORT).show();
                    showLoading();
                    viewModel.getData(false);
                }
                customDialogClass.dismiss();
            });
        });
    }

    private void showLoading() {
        boolean isGrid = isCurrentlyGrid();

        binding.shimmer.setVisibility(View.VISIBLE);
        binding.shimmerForParty.setVisibility(!isGrid ? View.VISIBLE : View.GONE);
        binding.shimmerForVideo.setVisibility(isGrid ? View.VISIBLE : View.GONE);

        binding.shimmer.bringToFront();
        binding.shimmer.startShimmer();

        binding.rvVideos.setVisibility(View.GONE);   // hide list while loading
        viewModel.noDataFound.set(false);            // ensure empty state hidden during load

        scrollToTopOnNextContent = true;
    }

    private void showContent() {
        stopAndHideShimmer();
        applyCurrentViewMode();
        binding.rvVideos.setVisibility(View.VISIBLE);
        viewModel.noDataFound.set(false);
    }

    private void showEmpty() {
        stopAndHideShimmer();
        binding.rvVideos.setVisibility(View.GONE);
        viewModel.noDataFound.set(true);
    }

    private void stopAndHideShimmer() {
        binding.shimmer.stopShimmer();
        binding.shimmer.setVisibility(View.GONE);
        binding.shimmerForParty.setVisibility(View.GONE);
        binding.shimmerForVideo.setVisibility(View.GONE);
    }

    private void scrollGridToTop() {
        binding.rvVideos.stopScroll();
        RecyclerView.LayoutManager lm = binding.rvVideos.getLayoutManager();
        if (lm instanceof GridLayoutManager glm) {
            glm.scrollToPositionWithOffset(0, 0); // first row aligned to top
        } else {
            binding.rvVideos.scrollToPosition(0);
        }
    }

    @Override
    public void onPause() {
        super.onPause();
        if (binding != null && binding.shimmer != null) binding.shimmer.stopShimmer();
    }

    @Override
    public void onDestroyView() {
        if (binding != null && binding.shimmer != null) {
            binding.shimmer.stopShimmer();
        }
        super.onDestroyView();
    }
}

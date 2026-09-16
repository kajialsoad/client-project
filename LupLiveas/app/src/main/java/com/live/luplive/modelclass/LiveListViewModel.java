package com.live.luplive.modelclass;

import android.content.Context;
import android.util.Log;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.ObservableBoolean;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

import com.google.gson.Gson;
import com.live.luplive.SessionManager;
import com.live.luplive.live.adapter.LiveListAdapter;
import com.live.luplive.live.model.BlockedUserResponse;
import com.live.luplive.live.model.LiveStreamRoot;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class LiveListViewModel extends ViewModel {

    private static final String TAG = "LiveListViewModel";
    private boolean isLoading = false;
    private boolean hasMoreData = true;
    private long lastLoadedAt = 0L;
    private static final long FOREGROUND_REFRESH_WINDOW_MS = 10_000L; // 10s; tweak as needed

    public ObservableBoolean noDataFound = new ObservableBoolean(false);
    public ObservableBoolean isFirstTimeLoading = new ObservableBoolean(false);
    public MutableLiveData<Boolean> isLoadingComplete = new MutableLiveData<>();
    public final LiveListAdapter liveListAdapter = new LiveListAdapter(LiveListAdapter.LIVE_LIST_MODE);

    private final List<PkAudioLiveUserRoot.UsersItem> liveUserList = new ArrayList<>();
    private int start = 0;
    private SessionManager sessionManager;
    private String type = "All";

    private final List<String> blockedUserIds = new ArrayList<>();
    public List<String> getBlockedUserIds() {
        return blockedUserIds;
    }

    public boolean isLoading() {
        return isLoading;
    }

    public boolean hasMoreData() {
        return hasMoreData;
    }

    public void init(@NonNull Context context, @Nullable String type) {
        this.sessionManager = new SessionManager(context);
        this.type = normalizeType(type);
    }

    public void setType(@Nullable String type) {
        this.type = normalizeType(type);
    }

    public String getType() {
        return type;
    }

    private String normalizeType(@Nullable String type) {
        if ("Mine".equals(type)) {
            return "MineRecently";
        }
        return type != null ? type : "Popular";
    }

    public void getData(boolean isLoadMore) {
        getData(isLoadMore, false);
    }

    public void getData(boolean isLoadMore, boolean silent) {
        if (isLoading || (isLoadMore && !hasMoreData)) {
            Log.d("PreloadTest", "Skipping load: isLoading=" + isLoading + ", hasMoreData=" + hasMoreData);
            if (!isLoadMore && !silent) {
                isFirstTimeLoading.set(false);
            }
            isLoadingComplete.postValue(true);
            return;
        }

        if (!isLoadMore) {
            if (!silent) {
                // FIRST load (show shimmer path controlled in Fragment)
                noDataFound.set(false);
                resetPagination();
                fetchBlockedByUserData();
            } else {
                // SILENT foreground refresh: keep list, keep pagination cursor at 0
                start = 0;
                hasMoreData = true;
            }
        } else {
            start += Const.LIMIT;
        }

        Log.d("PreloadTest", "Fetching data. isLoadMore = " + isLoadMore + ", start = " + start);

        isLoading = true;
        updateAdapterMode(type);

        Call<PkAudioLiveUserRoot> call = RetrofitBuilder.create()
                .getLiveUsersList(sessionManager.getUser().getId(), type, "", start, Const.LIMIT);

        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<PkAudioLiveUserRoot> call,
                                   @NonNull Response<PkAudioLiveUserRoot> response) {
                isFirstTimeLoading.set(false);
                isLoadingComplete.postValue(true);
                isLoading = false;

                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    List<PkAudioLiveUserRoot.UsersItem> users = response.body().getUsers();
                    handleUsersResponse(users, isLoadMore);

                    // ADD: mark last successful load to prevent refresh spam on every onResume()
                    lastLoadedAt = System.currentTimeMillis();
                } else {
                    Log.w(TAG, "Unsuccessful response or invalid data: " + response.code());
                }
            }

            @Override
            public void onFailure(@NonNull Call<PkAudioLiveUserRoot> call, @NonNull Throwable t) {
                Log.e(TAG, "Data fetch failed", t);
                isFirstTimeLoading.set(false);
                isLoadingComplete.postValue(true);
                isLoading = false;
            }
        });
    }

    public void refreshSilentlyIfStale() {
        long now = System.currentTimeMillis();
        if (now - lastLoadedAt >= FOREGROUND_REFRESH_WINDOW_MS) {
            getData(false,true);
        }
    }

    public void forceRefreshSilently() {
        getData(false, true);
    }

    public void forceRefreshOwnRoom() {
        isLoading = false;
        hasMoreData = true;
        getData(false, true);
    }

    private void fetchBlockedByUserData() {
        Call<BlockedUserResponse> call = RetrofitBuilder.create()
                .getUsersWhoBlockedMe(sessionManager.getUser().getId());

        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(@NonNull Call<BlockedUserResponse> call, @NonNull Response<BlockedUserResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    List<BlockedUserResponse.BlockedByUsersItem> blockedUsers = response.body().getBlockedByUsers();
                    List<String> tempBlockedIds = new ArrayList<>();
                    if (blockedUsers != null) {
                        for (BlockedUserResponse.BlockedByUsersItem blockedUser : blockedUsers) {
                            if (blockedUser != null && blockedUser.getUserId() != null && blockedUser.getUserId().getId() != null) {
                                tempBlockedIds.add(blockedUser.getUserId().getId());
                            }
                        }
                    }
                    blockedUserIds.clear();
                    blockedUserIds.addAll(tempBlockedIds);
                    sessionManager.setBlockedUserIds(tempBlockedIds);

                    Log.d(TAG, "Blocked user IDs updated: " + blockedUserIds);
                } else {
                    Log.e(TAG, "Failed to fetch blocked users: " + response.code());
                }
            }

            @Override
            public void onFailure(@NonNull Call<BlockedUserResponse> call, @NonNull Throwable t) {
                Log.e(TAG, "Error fetching blocked users", t);
            }
        });
    }

    private void resetPagination() {
        isFirstTimeLoading.set(true);
        start = 0;
        hasMoreData = true;
        liveUserList.clear();
//        liveListAdapter.submitList(new ArrayList<>());
    }

    private void updateAdapterMode(String type) {
        switch (type) {
            case "MineRecently", "MineFollow" -> liveListAdapter.updateViewMode(LiveListAdapter.PARTY_MODE);
            default -> liveListAdapter.updateViewMode(LiveListAdapter.LIVE_LIST_MODE);
        }
    }

    private void handleUsersResponse(@Nullable List<PkAudioLiveUserRoot.UsersItem> users, boolean isLoadMore) {
        if (users != null && !users.isEmpty()) {
            Log.d(TAG, "Adapter list submitted. Count= ==>" + liveListAdapter.getItemCount());

            if (!isLoadMore) liveUserList.clear();
            
            for (PkAudioLiveUserRoot.UsersItem user : users) {
                if (!shouldShowRoom(user)) {
                    continue;
                }
                liveUserList.add(user);
            }
            
            addFilteredFakeUsers();
            mergeCurrentBackgroundHostRoom(users);
            restoreOwnRoomIfMissing();
            noDataFound.set(liveUserList.isEmpty());

            // ✅ Set this based on result size
            hasMoreData = users.size() >= Const.LIMIT;
        } else {
            if (!isLoadMore) {
                liveUserList.clear();
                addFilteredFakeUsers();
                mergeCurrentBackgroundHostRoom(users);
                restoreOwnRoomIfMissing();
            }
            hasMoreData = false;
            noDataFound.set(liveUserList.isEmpty());
        }



        liveListAdapter.submitList(new ArrayList<>(liveUserList));

        Log.d(TAG, "Adapter getItemCount AFTER submit = ==>" + liveListAdapter.getItemCount());
    }

    private void addFilteredFakeUsers() {
        List<PkAudioLiveUserRoot.UsersItem> fakeList = sessionManager.getShuffledFakeLiveList();

        if (fakeList == null || fakeList.isEmpty()) return;

        for (PkAudioLiveUserRoot.UsersItem fake : fakeList) {
            if (shouldIncludeFakeUser(fake) && !alreadyListed(fake)) {
                liveUserList.add(fake);
            }
        }
    }

    private boolean alreadyListed(PkAudioLiveUserRoot.UsersItem user) {
        if (user == null) {
            return false;
        }
        String userId = user.getLiveUserId() != null ? user.getLiveUserId() : user.getId();
        if (userId == null || userId.isEmpty()) {
            return false;
        }
        for (PkAudioLiveUserRoot.UsersItem existing : liveUserList) {
            if (existing == null) {
                continue;
            }
            String existingId = existing.getLiveUserId() != null ? existing.getLiveUserId() : existing.getId();
            if (userId.equals(existingId)) {
                return true;
            }
        }
        return false;
    }

    private boolean shouldIncludeFakeUser(PkAudioLiveUserRoot.UsersItem user) {
        return switch (type) {
            case "NormalLive" -> !user.isAudio() && !user.isIsPkMode();
            case "AudioLive", "HomeAudio", "FameAudio" -> user.isAudio();
            case "PkLive" -> user.isIsPkMode();
            case "All", "Popular" -> true;
            default -> false;
        };
    }

    private boolean shouldShowRoom(PkAudioLiveUserRoot.UsersItem user) {
        if (user == null) return false;
        if (isMineType() && isCurrentUserRoom(user)) {
            if (user.getView() <= 0) {
                user.setView(1);
            }
            return true;
        }
        return user.getView() > 0;
    }

    private boolean isMineType() {
        return "MineRecently".equals(type) || "MineFollow".equals(type);
    }

    private boolean isCurrentUserRoom(@Nullable PkAudioLiveUserRoot.UsersItem user) {
        if (user == null || sessionManager == null || sessionManager.getUser() == null) {
            return false;
        }
        String currentUserId = sessionManager.getUser().getId();
        if (currentUserId == null || currentUserId.isEmpty()) {
            return false;
        }
        return currentUserId.equals(user.getLiveUserId()) || currentUserId.equals(user.getChannel());
    }

    private boolean alreadyHasOwnRoom() {
        for (PkAudioLiveUserRoot.UsersItem item : liveUserList) {
            if (isCurrentUserRoom(item)) {
                return true;
            }
        }
        return false;
    }

    private void pinOwnRoom(@NonNull PkAudioLiveUserRoot.UsersItem ownRoom) {
        ownRoom.setAudio(true);
        if (ownRoom.getView() <= 0) {
            ownRoom.setView(1);
        }
        liveUserList.removeIf(item -> isSameRoom(item, ownRoom) || isCurrentUserRoom(item));
        liveUserList.add(0, ownRoom);
        noDataFound.set(false);
        liveListAdapter.updateViewMode(LiveListAdapter.PARTY_MODE);
        liveListAdapter.submitList(new ArrayList<>(liveUserList));
    }

    private void restoreOwnRoomIfMissing() {
        if (!isMineType() || sessionManager == null || sessionManager.getUser() == null) {
            return;
        }
        if (alreadyHasOwnRoom()) {
            return;
        }

        PkAudioLiveUserRoot.UsersItem savedRoom = sessionManager.getLiveUserForBackground();
        if (savedRoom != null) {
            pinOwnRoom(savedRoom);
            return;
        }

        RetrofitBuilder.create()
                .checkUserLiveOrNot(sessionManager.getUser().getId())
                .enqueue(new Callback<>() {
                    @Override
                    public void onResponse(@NonNull Call<LiveStreamRoot> call,
                                           @NonNull Response<LiveStreamRoot> response) {
                        if (!isMineType() || alreadyHasOwnRoom()) {
                            return;
                        }
                        if (!response.isSuccessful() || response.body() == null
                                || !response.body().isStatus() || response.body().getLiveUser() == null) {
                            return;
                        }
                        PkAudioLiveUserRoot.UsersItem ownRoom = new Gson().fromJson(
                                new Gson().toJson(response.body().getLiveUser()),
                                PkAudioLiveUserRoot.UsersItem.class
                        );
                        if (ownRoom == null) {
                            return;
                        }
                        ownRoom.setAudio(true);
                        sessionManager.setIsAudioRoomBackground(true);
                        sessionManager.setIsAudioRoomExit(false);
                        sessionManager.saveLiveUserForBackground(ownRoom);
                        pinOwnRoom(ownRoom);
                    }

                    @Override
                    public void onFailure(@NonNull Call<LiveStreamRoot> call, @NonNull Throwable t) {
                        Log.e(TAG, "Failed to restore own room", t);
                    }
                });
    }

    private void mergeCurrentBackgroundHostRoom(List<PkAudioLiveUserRoot.UsersItem> freshUsers) {
        if (sessionManager == null) return;

        PkAudioLiveUserRoot.UsersItem backgroundRoom = sessionManager.getLiveUserForBackground();
        if (backgroundRoom == null) return;

        boolean mineTab = isMineType();
        if (!mineTab) {
            if (!sessionManager.getIsAudioRoomBackground()) return;
            if (sessionManager.getIsAudioRoomExit()) return;
            if (!backgroundRoom.isAudio()) return;
        }

        boolean shouldShowInCurrentTab = switch (type) {
            case "AudioLive", "HomeAudio", "FameAudio", "All", "MineRecently", "MineFollow", "Popular" -> true;
            default -> false;
        };
        if (!shouldShowInCurrentTab) return;

        // Sync view count with fresh API data if available
        if (freshUsers != null) {
            for (PkAudioLiveUserRoot.UsersItem freshRoom : freshUsers) {
                if (isSameRoom(freshRoom, backgroundRoom) || isCurrentUserRoom(freshRoom)) {
                    backgroundRoom.setView(freshRoom.getView());
                    backgroundRoom.setRoomLevel(freshRoom.getRoomLevel());
                    backgroundRoom.setRoomTotalCoins(freshRoom.getRoomTotalCoins());
                    if (freshRoom.getRoomLevelFrame() != null) {
                        backgroundRoom.setRoomLevelFrame(freshRoom.getRoomLevelFrame());
                    }
                    if (freshRoom.getRoomLevelIcon() != null) {
                        backgroundRoom.setRoomLevelIcon(freshRoom.getRoomLevelIcon());
                    }
                    break;
                }
            }
        }

        // Ensure the host themselves is counted as at least 1 viewer
        if (backgroundRoom.getView() <= 0) {
            backgroundRoom.setView(1);
        }
        backgroundRoom.setAudio(true);

        liveUserList.removeIf(item -> isSameRoom(item, backgroundRoom) || isCurrentUserRoom(item));
        liveUserList.add(0, backgroundRoom);
    }

    private boolean isSameRoom(@Nullable PkAudioLiveUserRoot.UsersItem first,
                               @Nullable PkAudioLiveUserRoot.UsersItem second) {
        if (first == null || second == null) return false;

        if (first.getId() != null && second.getId() != null && first.getId().equals(second.getId())) {
            return true;
        }

        return first.getLiveStreamingId() != null
                && second.getLiveStreamingId() != null
                && first.getLiveStreamingId().equals(second.getLiveStreamingId());
    }

    @Override
    protected void onCleared() {
        liveListAdapter.submitList(new ArrayList<>());
        super.onCleared();
    }
}

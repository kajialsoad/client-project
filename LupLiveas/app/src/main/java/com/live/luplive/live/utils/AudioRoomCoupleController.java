package com.live.luplive.live.utils;

import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.text.TextUtils;
import android.view.View;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.SessionManager;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.view.CoupleConnectionOverlay;
import com.live.luplive.profile.modelclass.RelationLevelRoot;
import com.live.luplive.profile.modelclass.RelationshipRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class AudioRoomCoupleController {

    private static final long SUMMARY_REFRESH_MS = 12_000L;
    private static final long LEVEL_REFRESH_MS = 20_000L;
    private static final long CACHE_MAX_AGE_MS = 20_000L;

    private final Context context;
    private final SessionManager sessionManager;
    private final RecyclerView seatRecyclerView;
    private final CoupleConnectionOverlay overlay;
    private final Handler handler = new Handler(Looper.getMainLooper());
    private View mainHostAnchorView;
    private String mainHostAnchorUserId;
    private boolean useMainHostAnchor;

    private final Map<String, RelationshipRoot> relationshipCache = new HashMap<>();
    private final Map<String, Long> relationshipCacheTime = new HashMap<>();
    private final Map<String, Call<RelationshipRoot>> summaryCalls = new HashMap<>();
    private final Map<String, RelationLevelRoot.RelationLevelItem> coupleLevelsById = new LinkedHashMap<>();
    private final List<RelationLevelRoot.RelationLevelItem> friendLevels = new ArrayList<>();
    private final List<PkAudioLiveUserRoot.UsersItem.SeatItem> currentSeats = new ArrayList<>();

    private Call<RelationLevelRoot> coupleLevelsCall;
    private Call<RelationLevelRoot> friendLevelsCall;
    private long lastCoupleLevelsFetchAt = 0L;
    private long lastFriendLevelsFetchAt = 0L;
    private boolean started = false;

    /**
     * Notified with a map of seat userId -> couple partner profile image URL,
     * for users who have an equipped CP (couple) frame and an active couple binding.
     */
    public interface CoupleInsetListener {
        void onCoupleInsets(Map<String, String> partnerImageByUserId);
    }

    private CoupleInsetListener coupleInsetListener;

    public void setCoupleInsetListener(CoupleInsetListener listener) {
        this.coupleInsetListener = listener;
    }

    private final Runnable refreshRunnable = new Runnable() {
        @Override
        public void run() {
            if (!started) return;
            refreshNow(false);
            handler.postDelayed(this, SUMMARY_REFRESH_MS);
        }
    };

    public AudioRoomCoupleController(@NonNull Context context,
                                     @NonNull SessionManager sessionManager,
                                     @NonNull RecyclerView seatRecyclerView,
                                     @NonNull CoupleConnectionOverlay overlay) {
        this.context = context;
        this.sessionManager = sessionManager;
        this.seatRecyclerView = seatRecyclerView;
        this.overlay = overlay;
    }

    public void start() {
        started = true;
        handler.removeCallbacks(refreshRunnable);
        refreshNow(true);
        handler.postDelayed(refreshRunnable, SUMMARY_REFRESH_MS);
    }

    public void stop() {
        started = false;
        handler.removeCallbacks(refreshRunnable);
        cancelInFlightCalls();
        overlay.clearConnections();
    }

    public void destroy() {
        stop();
        relationshipCache.clear();
        relationshipCacheTime.clear();
        coupleLevelsById.clear();
        friendLevels.clear();
        currentSeats.clear();
    }

    public void onSeatDataChanged(List<PkAudioLiveUserRoot.UsersItem.SeatItem> seats) {
        currentSeats.clear();
        if (seats != null) {
            currentSeats.addAll(seats);
        }
        renderConnectionsFromCache();
        if (started) {
            refreshNow(true);
        }
    }

    public void setMainHostAnchor(View anchorView, String userId, boolean active) {
        this.mainHostAnchorView = anchorView;
        this.mainHostAnchorUserId = userId;
        this.useMainHostAnchor = active;
        renderConnectionsFromCache();
    }

    private void refreshNow(boolean forceSummaries) {
        if (!started) return;
        maybeFetchCoupleLevels();
        maybeFetchFriendLevels();
        fetchRelationshipSummaries(forceSummaries);
        renderConnectionsFromCache();
    }

    private void maybeFetchCoupleLevels() {
        long now = System.currentTimeMillis();
        if (coupleLevelsCall != null || (!coupleLevelsById.isEmpty() && (now - lastCoupleLevelsFetchAt) < LEVEL_REFRESH_MS)) {
            return;
        }

        lastCoupleLevelsFetchAt = now;
        coupleLevelsCall = RetrofitBuilder.create().getRelationLevels("couple");
        coupleLevelsCall.enqueue(new Callback<RelationLevelRoot>() {
            @Override
            public void onResponse(Call<RelationLevelRoot> call, Response<RelationLevelRoot> response) {
                coupleLevelsCall = null;
                if (!response.isSuccessful() || response.body() == null || response.body().getData() == null) {
                    renderConnectionsFromCache();
                    return;
                }

                coupleLevelsById.clear();
                for (RelationLevelRoot.RelationLevelItem item : response.body().getData()) {
                    if (item != null && !TextUtils.isEmpty(item.getId())) {
                        coupleLevelsById.put(item.getId(), item);
                    }
                }
                renderConnectionsFromCache();
            }

            @Override
            public void onFailure(Call<RelationLevelRoot> call, Throwable t) {
                coupleLevelsCall = null;
                renderConnectionsFromCache();
            }
        });
    }

    private void maybeFetchFriendLevels() {
        long now = System.currentTimeMillis();
        if (friendLevelsCall != null || (!friendLevels.isEmpty() && (now - lastFriendLevelsFetchAt) < LEVEL_REFRESH_MS)) {
            return;
        }

        lastFriendLevelsFetchAt = now;
        friendLevelsCall = RetrofitBuilder.create().getRelationLevels("friend");
        friendLevelsCall.enqueue(new Callback<RelationLevelRoot>() {
            @Override
            public void onResponse(Call<RelationLevelRoot> call, Response<RelationLevelRoot> response) {
                friendLevelsCall = null;
                if (!response.isSuccessful() || response.body() == null || response.body().getData() == null) {
                    renderConnectionsFromCache();
                    return;
                }

                friendLevels.clear();
                for (RelationLevelRoot.RelationLevelItem item : response.body().getData()) {
                    if (item != null) {
                        friendLevels.add(item);
                    }
                }
                renderConnectionsFromCache();
            }

            @Override
            public void onFailure(Call<RelationLevelRoot> call, Throwable t) {
                friendLevelsCall = null;
                renderConnectionsFromCache();
            }
        });
    }

    private void fetchRelationshipSummaries(boolean force) {
        long now = System.currentTimeMillis();
        Set<String> occupiedUserIds = new LinkedHashSet<>();
        for (PkAudioLiveUserRoot.UsersItem.SeatItem seat : currentSeats) {
            if (seat != null && seat.isReserved() && !TextUtils.isEmpty(seat.getUserId())) {
                occupiedUserIds.add(seat.getUserId());
            }
        }
        if (useMainHostAnchor && !TextUtils.isEmpty(mainHostAnchorUserId)) {
            occupiedUserIds.add(mainHostAnchorUserId);
        }

        for (String userId : occupiedUserIds) {
            boolean isFresh = relationshipCache.containsKey(userId)
                    && (now - relationshipCacheTime.getOrDefault(userId, 0L)) < CACHE_MAX_AGE_MS;
            if (!force && isFresh) {
                continue;
            }
            if (summaryCalls.containsKey(userId)) {
                continue;
            }

            Call<RelationshipRoot> call = RetrofitBuilder.create().getRelationshipSummary(userId);
            summaryCalls.put(userId, call);
            call.enqueue(new Callback<RelationshipRoot>() {
                @Override
                public void onResponse(Call<RelationshipRoot> call, Response<RelationshipRoot> response) {
                    summaryCalls.remove(userId);
                    if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                        relationshipCache.put(userId, response.body());
                        relationshipCacheTime.put(userId, System.currentTimeMillis());
                    }
                    renderConnectionsFromCache();
                }

                @Override
                public void onFailure(Call<RelationshipRoot> call, Throwable t) {
                    summaryCalls.remove(userId);
                    renderConnectionsFromCache();
                }
            });
        }
    }

    private void renderConnectionsFromCache() {
        seatRecyclerView.post(() -> {
            dispatchCoupleInsets();
            if (!started || currentSeats.isEmpty() || seatRecyclerView.getWidth() == 0) {
                overlay.clearConnections();
                return;
            }

            List<SeatAnchor> allAnchors = buildAnchors(false);
            List<SeatAnchor> occupiedAnchors = buildAnchors(true);
            if (allAnchors.isEmpty() || occupiedAnchors.size() < 2) {
                overlay.clearConnections();
                return;
            }

            Map<String, SeatAnchor> occupiedByUserId = new LinkedHashMap<>();
            for (SeatAnchor anchor : occupiedAnchors) {
                if (!TextUtils.isEmpty(anchor.seat.getUserId())) {
                    occupiedByUserId.put(anchor.seat.getUserId(), anchor);
                }
            }

            List<CoupleConnectionOverlay.ConnectionItem> connections = new ArrayList<>();
            Set<String> reservedByCouple = new LinkedHashSet<>();
            connections.addAll(buildCoupleConnections(allAnchors, occupiedAnchors, occupiedByUserId, reservedByCouple));
            connections.addAll(buildFriendConnections(allAnchors, occupiedAnchors, occupiedByUserId));
            overlay.setConnections(connections);
        });
    }

    private void dispatchCoupleInsets() {
        if (coupleInsetListener == null) {
            return;
        }

        Map<String, String> insets = new LinkedHashMap<>();
        // Only CP gift frames (couple-level frame gifts) carry the partner ring.
        Set<String> coupleFrameKeys = com.live.luplive.utils.CoupleFrameResolver
                .collectCoupleFrameKeys(new ArrayList<>(coupleLevelsById.values()));

        for (PkAudioLiveUserRoot.UsersItem.SeatItem seat : currentSeats) {
            if (seat == null || !seat.isReserved() || TextUtils.isEmpty(seat.getUserId())) {
                continue;
            }

            String frame = seat.getAvatarFrame();
            if (TextUtils.isEmpty(frame)) {
                continue;
            }

            // Skip frames that are not CP gift frames (e.g. normal frames without the ring).
            if (!coupleFrameKeys.contains(com.live.luplive.utils.CoupleFrameResolver.frameKey(frame))) {
                continue;
            }

            RelationshipRoot summary = relationshipCache.get(seat.getUserId());
            if (summary == null || summary.getCpBinding() == null || summary.getCpBinding().getPartnerUser() == null) {
                continue;
            }

            String partnerImage = summary.getCpBinding().getPartnerUser().getImage();
            if (!TextUtils.isEmpty(partnerImage)) {
                insets.put(seat.getUserId(), partnerImage);
            }
        }

        coupleInsetListener.onCoupleInsets(insets);
    }

    private List<CoupleConnectionOverlay.ConnectionItem> buildCoupleConnections(List<SeatAnchor> allAnchors,
                                                                                List<SeatAnchor> occupiedAnchors,
                                                                                Map<String, SeatAnchor> occupiedByUserId,
                                                                                Set<String> reservedByCouple) {
        List<CoupleConnectionOverlay.ConnectionItem> connections = new ArrayList<>();
        Set<String> seenPairs = new LinkedHashSet<>();
        for (SeatAnchor anchor : occupiedAnchors) {
            String userId = anchor.seat.getUserId();
            RelationshipRoot summary = relationshipCache.get(userId);
            if (summary == null || summary.getCpBinding() == null || summary.getCpBinding().getPartnerUser() == null) {
                continue;
            }

            String partnerUserId = summary.getCpBinding().getPartnerUser().getId();
            if (TextUtils.isEmpty(partnerUserId)) {
                continue;
            }

            SeatAnchor partnerAnchor = occupiedByUserId.get(partnerUserId);
            if (partnerAnchor == null) {
                continue;
            }

            String pairKey = buildPairKey(userId, partnerUserId);
            if (!seenPairs.add(pairKey)) {
                continue;
            }

            RelationshipRoot partnerSummary = relationshipCache.get(partnerUserId);
            if (partnerSummary != null
                    && partnerSummary.getCpBinding() != null
                    && partnerSummary.getCpBinding().getPartnerUser() != null
                    && !TextUtils.equals(userId, partnerSummary.getCpBinding().getPartnerUser().getId())) {
                continue;
            }

            if (!areGroupedNeighbors(anchor, partnerAnchor, allAnchors)) {
                continue;
            }

            RelationLevelRoot.RelationLevelItem levelItem = resolveCoupleLevel(summary, partnerSummary);
            String coupleBox = levelItem != null
                    ? firstNonEmpty(levelItem.getCoupleBox(), levelItem.getImage())
                    : "";
            reservedByCouple.add(userId);
            reservedByCouple.add(partnerUserId);
            connections.add(new CoupleConnectionOverlay.ConnectionItem(
                    anchor.centerX,
                    anchor.centerY,
                    partnerAnchor.centerX,
                    partnerAnchor.centerY,
                    coupleBox,
                    CoupleConnectionOverlay.TYPE_COUPLE
            ));
        }
        return connections;
    }

    private List<CoupleConnectionOverlay.ConnectionItem> buildFriendConnections(List<SeatAnchor> allAnchors,
                                                                                List<SeatAnchor> occupiedAnchors,
                                                                                Map<String, SeatAnchor> occupiedByUserId) {
        List<CoupleConnectionOverlay.ConnectionItem> connections = new ArrayList<>();
        Set<String> seenPairs = new LinkedHashSet<>();

        for (SeatAnchor anchor : occupiedAnchors) {
            String userId = anchor.seat.getUserId();
            if (TextUtils.isEmpty(userId)) {
                continue;
            }

            RelationshipRoot summary = relationshipCache.get(userId);
            if (summary == null || summary.getFriendBindings().isEmpty()) {
                continue;
            }

            for (RelationshipRoot.BindingItem bindingItem : summary.getFriendBindings()) {
                String partnerUserId = bindingItem != null && bindingItem.getPartnerUser() != null
                        ? bindingItem.getPartnerUser().getId()
                        : null;
                if (TextUtils.isEmpty(partnerUserId)) {
                    continue;
                }

                SeatAnchor partnerAnchor = occupiedByUserId.get(partnerUserId);
                if (partnerAnchor == null) {
                    continue;
                }

                String pairKey = buildPairKey(userId, partnerUserId);
                if (!seenPairs.add(pairKey)) {
                    continue;
                }

                RelationshipRoot partnerSummary = relationshipCache.get(partnerUserId);
                if (isCouplePair(userId, partnerUserId, summary, partnerSummary)) {
                    continue;
                }

                if (!areGroupedNeighbors(anchor, partnerAnchor, allAnchors)) {
                    continue;
                }

                RelationLevelRoot.RelationLevelItem levelItem = resolveFriendLevel(userId, partnerUserId, summary, partnerSummary);
                String friendIcon = levelItem != null
                        ? firstNonEmpty(levelItem.getFriendIcon(), levelItem.getImage())
                        : "";
                connections.add(new CoupleConnectionOverlay.ConnectionItem(
                        anchor.centerX,
                        anchor.centerY,
                        partnerAnchor.centerX,
                        partnerAnchor.centerY,
                        friendIcon,
                        CoupleConnectionOverlay.TYPE_FRIEND
                ));
            }
        }

        return connections;
    }

    private List<SeatAnchor> buildAnchors(boolean occupiedOnly) {
        List<SeatAnchor> anchors = new ArrayList<>();
        int[] overlayLocation = new int[2];
        overlay.getLocationInWindow(overlayLocation);

        for (int i = 0; i < currentSeats.size(); i++) {
            PkAudioLiveUserRoot.UsersItem.SeatItem seat = currentSeats.get(i);
            if (seat == null) continue;
            if (occupiedOnly && (!seat.isReserved() || TextUtils.isEmpty(seat.getUserId()))) {
                continue;
            }

            RecyclerView.ViewHolder viewHolder = seatRecyclerView.findViewHolderForAdapterPosition(i);
            if (viewHolder == null) continue;
            View anchorView = viewHolder.itemView.findViewById(com.live.luplive.R.id.image);
            if (anchorView == null) {
                anchorView = viewHolder.itemView;
            }

            int[] anchorLocation = new int[2];
            anchorView.getLocationInWindow(anchorLocation);
            float centerX = (anchorLocation[0] - overlayLocation[0]) + (anchorView.getWidth() / 2f);
            float centerY = (anchorLocation[1] - overlayLocation[1]) + (anchorView.getHeight() / 2f);
            anchors.add(new SeatAnchor(seat, i, centerX, centerY));
        }

        if (useMainHostAnchor && mainHostAnchorView != null && !TextUtils.isEmpty(mainHostAnchorUserId)) {
            int[] anchorLocation = new int[2];
            mainHostAnchorView.getLocationInWindow(anchorLocation);
            float centerX = (anchorLocation[0] - overlayLocation[0]) + (mainHostAnchorView.getWidth() / 2f);
            float centerY = (anchorLocation[1] - overlayLocation[1]) + (mainHostAnchorView.getHeight() / 2f);
            PkAudioLiveUserRoot.UsersItem.SeatItem hostSeat = new PkAudioLiveUserRoot.UsersItem.SeatItem(
                    "",
                    "",
                    true,
                    "",
                    false,
                    0,
                    0,
                    false,
                    "",
                    -100,
                    false,
                    mainHostAnchorUserId
            );
            anchors.add(new SeatAnchor(hostSeat, -100, centerX, centerY));
        }

        return anchors;
    }

    private boolean areVisuallyAdjacent(SeatAnchor first, SeatAnchor second, List<SeatAnchor> allAnchors) {
        float distance = distance(first, second);
        float firstNearest = findNearestDistance(first, allAnchors);
        float secondNearest = findNearestDistance(second, allAnchors);
        float nearestBaseline = Math.max(firstNearest, secondNearest);

        if (Float.isInfinite(nearestBaseline) || nearestBaseline <= 0f) {
            nearestBaseline = dp(92);
        }

        return distance <= (nearestBaseline * 1.58f);
    }

    private boolean areGroupedNeighbors(SeatAnchor first, SeatAnchor second, List<SeatAnchor> allAnchors) {
        if (!areVisuallyAdjacent(first, second, allAnchors)) {
            return false;
        }

        float dx = Math.abs(first.centerX - second.centerX);
        float dy = Math.abs(first.centerY - second.centerY);
        float firstNearest = findNearestDistance(first, allAnchors);
        float secondNearest = findNearestDistance(second, allAnchors);
        float baseline = Math.max(firstNearest, secondNearest);
        if (Float.isInfinite(baseline) || baseline <= 0f) {
            baseline = dp(92);
        }

        float sameAxisTolerance = Math.max(dp(18), baseline * 0.42f);
        return Math.min(dx, dy) <= sameAxisTolerance;
    }

    private float findNearestDistance(SeatAnchor target, List<SeatAnchor> anchors) {
        float nearest = Float.POSITIVE_INFINITY;
        for (SeatAnchor anchor : anchors) {
            if (anchor.adapterPosition == target.adapterPosition) continue;
            nearest = Math.min(nearest, distance(target, anchor));
        }
        return nearest;
    }

    private float distance(SeatAnchor first, SeatAnchor second) {
        return (float) Math.hypot(first.centerX - second.centerX, first.centerY - second.centerY);
    }

    private RelationLevelRoot.RelationLevelItem resolveCoupleLevel(RelationshipRoot summary, RelationshipRoot partnerSummary) {
        String levelId = summary != null && summary.getCpProgress() != null ? summary.getCpProgress().getUnlockedLevelId() : null;
        if (TextUtils.isEmpty(levelId) && partnerSummary != null && partnerSummary.getCpProgress() != null) {
            levelId = partnerSummary.getCpProgress().getUnlockedLevelId();
        }
        if (!TextUtils.isEmpty(levelId) && coupleLevelsById.containsKey(levelId)) {
            return coupleLevelsById.get(levelId);
        }
        int unlockedLevelIndex = summary != null && summary.getCpProgress() != null
                ? summary.getCpProgress().getUnlockedLevelIndex()
                : -1;
        if (unlockedLevelIndex < 0 && partnerSummary != null && partnerSummary.getCpProgress() != null) {
            unlockedLevelIndex = partnerSummary.getCpProgress().getUnlockedLevelIndex();
        }
        if (unlockedLevelIndex >= 0 && unlockedLevelIndex < coupleLevelsById.size()) {
            return new ArrayList<>(coupleLevelsById.values()).get(unlockedLevelIndex);
        }
        if (!coupleLevelsById.isEmpty()) {
            return new ArrayList<>(coupleLevelsById.values()).get(0);
        }
        return null;
    }

    private RelationLevelRoot.RelationLevelItem resolveFriendLevel(String userId,
                                                                   String partnerUserId,
                                                                   RelationshipRoot summary,
                                                                   RelationshipRoot partnerSummary) {
        if (friendLevels.isEmpty()) {
            return null;
        }

        String unlockedLevelId = findFriendUnlockedLevelId(userId, partnerUserId, summary, partnerSummary);
        for (RelationLevelRoot.RelationLevelItem item : friendLevels) {
            if (item != null && TextUtils.equals(unlockedLevelId, item.getId())) {
                return item;
            }
        }

        for (RelationLevelRoot.RelationLevelItem item : friendLevels) {
            if (item != null) {
                return item;
            }
        }
        return null;
    }

    private String findFriendUnlockedLevelId(String userId,
                                             String partnerUserId,
                                             RelationshipRoot summary,
                                             RelationshipRoot partnerSummary) {
        String levelId = findUnlockedLevelIdFromBindings(summary != null ? summary.getFriendBindings() : null, partnerUserId);
        if (!TextUtils.isEmpty(levelId)) {
            return levelId;
        }
        return findUnlockedLevelIdFromBindings(partnerSummary != null ? partnerSummary.getFriendBindings() : null, userId);
    }

    private String findUnlockedLevelIdFromBindings(List<RelationshipRoot.BindingItem> bindings, String expectedPartnerUserId) {
        if (bindings == null) {
            return "";
        }

        for (RelationshipRoot.BindingItem bindingItem : bindings) {
            if (bindingItem != null
                    && bindingItem.getPartnerUser() != null
                    && TextUtils.equals(expectedPartnerUserId, bindingItem.getPartnerUser().getId())
                    && bindingItem.getFriendProgress() != null) {
                String levelId = firstNonEmpty(
                        bindingItem.getFriendProgress().getUnlockedLevelId(),
                        bindingItem.getFriendProgress().getCurrentLevelId()
                );
                if (!TextUtils.isEmpty(levelId)) {
                    return levelId;
                }
            }
        }
        return "";
    }

    private String firstNonEmpty(String... values) {
        if (values == null) {
            return "";
        }
        for (String value : values) {
            if (!TextUtils.isEmpty(value)) {
                return value;
            }
        }
        return "";
    }

    private boolean isCouplePair(String userId, String partnerUserId, RelationshipRoot summary, RelationshipRoot partnerSummary) {
        if (summary != null
                && summary.getCpBinding() != null
                && summary.getCpBinding().getPartnerUser() != null
                && TextUtils.equals(partnerUserId, summary.getCpBinding().getPartnerUser().getId())) {
            return true;
        }
        return partnerSummary != null
                && partnerSummary.getCpBinding() != null
                && partnerSummary.getCpBinding().getPartnerUser() != null
                && TextUtils.equals(userId, partnerSummary.getCpBinding().getPartnerUser().getId());
    }

    private String buildPairKey(String firstUserId, String secondUserId) {
        return firstUserId.compareTo(secondUserId) < 0
                ? firstUserId + ":" + secondUserId
                : secondUserId + ":" + firstUserId;
    }

    private String valueOrEmpty(String value) {
        return value == null ? "" : value;
    }

    private float dp(float value) {
        return value * context.getResources().getDisplayMetrics().density;
    }

    private void cancelInFlightCalls() {
        if (coupleLevelsCall != null) {
            coupleLevelsCall.cancel();
            coupleLevelsCall = null;
        }
        if (friendLevelsCall != null) {
            friendLevelsCall.cancel();
            friendLevelsCall = null;
        }
        for (Call<RelationshipRoot> call : summaryCalls.values()) {
            if (call != null) {
                call.cancel();
            }
        }
        summaryCalls.clear();
    }

    private static class SeatAnchor {
        final PkAudioLiveUserRoot.UsersItem.SeatItem seat;
        final int adapterPosition;
        final float centerX;
        final float centerY;

        SeatAnchor(PkAudioLiveUserRoot.UsersItem.SeatItem seat, int adapterPosition, float centerX, float centerY) {
            this.seat = seat;
            this.adapterPosition = adapterPosition;
            this.centerX = centerX;
            this.centerY = centerY;
        }
    }
}

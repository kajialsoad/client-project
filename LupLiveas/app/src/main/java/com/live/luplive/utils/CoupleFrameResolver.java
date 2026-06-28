package com.live.luplive.utils;

import android.text.TextUtils;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;

import com.live.luplive.profile.modelclass.RelationLevelRoot;
import com.live.luplive.profile.modelclass.RelationshipRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;

import retrofit2.Call;
import retrofit2.Response;

/**
 * Resolves whether a user's equipped avatar frame is a CP (couple) gift frame and, if so,
 * returns the couple partner's profile image so it can be shown inside the frame's small ring.
 *
 * <p>A CP gift frame is one that an admin attaches to a couple {@code RelationLevel} as a
 * frame gift. The reward system stores that gift image as the user's avatar frame, so the
 * deciding factor is whether the equipped frame image matches one of the couple-level frame
 * gifts. Frames without that small ring (normal frames) are intentionally excluded.</p>
 */
public final class CoupleFrameResolver {

    public interface Callback {
        /**
         * @param partnerImage couple partner image URL, or {@code null} when the equipped frame
         *                     is not a CP gift frame or there is no active couple binding.
         */
        void onResolved(@Nullable String partnerImage);
    }

    private CoupleFrameResolver() {
    }

    public static void resolve(@Nullable String userId,
                               @Nullable String equippedFrame,
                               @NonNull Callback callback) {
        // The partner inset only makes sense when a frame (with its small ring) is equipped.
        if (TextUtils.isEmpty(userId) || TextUtils.isEmpty(equippedFrame)) {
            callback.onResolved(null);
            return;
        }

        final String equippedKey = frameKey(equippedFrame);

        RetrofitBuilder.create().getRelationLevels("couple").enqueue(new retrofit2.Callback<RelationLevelRoot>() {
            @Override
            public void onResponse(Call<RelationLevelRoot> call, Response<RelationLevelRoot> response) {
                Set<String> coupleFrameKeys = collectCoupleFrameKeys(
                        response.isSuccessful() && response.body() != null ? response.body().getData() : null);

                // Equipped frame must be a known CP gift frame (the kind that has the partner ring).
                if (!coupleFrameKeys.contains(equippedKey)) {
                    callback.onResolved(null);
                    return;
                }

                fetchPartner(userId, callback);
            }

            @Override
            public void onFailure(Call<RelationLevelRoot> call, Throwable t) {
                callback.onResolved(null);
            }
        });
    }

    /**
     * Builds the set of admin-confirmed couple frame-gift image keys. Only frame gifts that an
     * admin explicitly marked with {@code partnerRing} carry the partner photo ring.
     */
    public static Set<String> collectCoupleFrameKeys(@Nullable List<RelationLevelRoot.RelationLevelItem> levels) {
        Set<String> keys = new LinkedHashSet<>();
        if (levels == null) {
            return keys;
        }
        for (RelationLevelRoot.RelationLevelItem level : levels) {
            if (level == null || level.getGifts() == null) {
                continue;
            }
            for (RelationLevelRoot.GiftItem gift : level.getGifts()) {
                if (gift == null || !gift.isPartnerRing() || TextUtils.isEmpty(gift.getImage())) {
                    continue;
                }
                keys.add(frameKey(gift.getImage()));
            }
        }
        return keys;
    }

    private static void fetchPartner(String userId, Callback callback) {
        RetrofitBuilder.create().getRelationshipSummary(userId).enqueue(new retrofit2.Callback<RelationshipRoot>() {
            @Override
            public void onResponse(Call<RelationshipRoot> call, Response<RelationshipRoot> response) {
                String partnerImage = null;
                if (response.isSuccessful()
                        && response.body() != null
                        && response.body().isStatus()
                        && response.body().getCpBinding() != null
                        && response.body().getCpBinding().getPartnerUser() != null) {
                    partnerImage = response.body().getCpBinding().getPartnerUser().getImage();
                }
                callback.onResolved(TextUtils.isEmpty(partnerImage) ? null : partnerImage);
            }

            @Override
            public void onFailure(Call<RelationshipRoot> call, Throwable t) {
                callback.onResolved(null);
            }
        });
    }

    /** Normalises a frame path/URL to its file name so relative and absolute forms match. */
    public static String frameKey(String path) {
        if (path == null) {
            return "";
        }
        String value = path.trim();
        int query = value.indexOf('?');
        if (query >= 0) {
            value = value.substring(0, query);
        }
        int slash = value.lastIndexOf('/');
        return slash >= 0 ? value.substring(slash + 1) : value;
    }
}

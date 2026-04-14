package com.live.luplive.fake.adapter;

import android.content.Context;
import android.graphics.Bitmap;
import android.net.Uri;
import android.os.Handler;
import android.os.Looper;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.MultiTransformation;
import com.bumptech.glide.load.resource.bitmap.CenterCrop;
import com.live.luplive.R;
import com.live.luplive.databinding.ItemCohostViewBinding;
import com.live.luplive.retrofit.Const;
import com.google.android.exoplayer2.MediaItem;
import com.google.android.exoplayer2.Player;
import com.google.android.exoplayer2.SimpleExoPlayer;
import com.google.android.exoplayer2.upstream.RawResourceDataSource;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

import jp.wasabeef.glide.transformations.BlurTransformation;

public class FakeCoHostViewListAdapter extends ListAdapter<JSONObject, FakeCoHostViewListAdapter.CoHostViewListHolder> {

    private final Context context;

    private final Handler handler = new Handler(Looper.getMainLooper());
    private int revealedCount = 0;
    private boolean revealRunning = false;

    private final List<long[]> stepDelayRanges = new ArrayList<>();
    private long fallbackMinStepDelayMs = 3000;
    private long fallbackMaxStepDelayMs = 7000;

    // === Solo-mute rotation state ===
    private final Handler soloMuteHandler = new Handler(Looper.getMainLooper());
    private int currentSoloIndex = -1;          // index in adapter (0-based) that is currently unmuted
    private long soloRotateIntervalMs = 8000;   // tweak as desired (8s default)

    private final Runnable rotateSoloMuteRunnable = new Runnable() {
        @Override public void run() {
            // Only rotate among *revealed* items
            if (revealedCount <= 0 || getItemCount() <= 0) return;
            advanceSoloMute();
            soloMuteHandler.postDelayed(this, soloRotateIntervalMs);
        }
    };

    /**
     * Make exactly one item (by index) unmuted. Others will be muted.
     * If index < 0 or >= itemCount, nothing happens.
     */
    private void applySoloMute(int index) {
        int total = getItemCount();
        if (total == 0 || index < 0 || index >= total) return;

        // Clamp to revealed items if you only want to unmute among revealed
        int maxIdx = Math.max(0, revealedCount - 1);
        if (index > maxIdx) index = 0; // fallback to first revealed

        // Mutate JSON objects in place and notify changed rows
        for (int i = 0; i < total; i++) {
            JSONObject obj = getItem(i);
            boolean shouldUnmute = (i == index);
            boolean old = obj.optBoolean("isMute", true);
            try {
                obj.put("isMute", !shouldUnmute);
            } catch (JSONException ignored) {}
            if (old != !shouldUnmute) {
                notifyItemChanged(i);
            }
        }
        currentSoloIndex = index;
    }

    /** Move solo unmute to the next revealed item (wraps). */
    private void advanceSoloMute() {
        if (revealedCount <= 0) return;
        int maxIdx = revealedCount - 1;           // rotate only among revealed items
        if (maxIdx < 0) return;

        int next = (currentSoloIndex < 0 || currentSoloIndex > maxIdx)
                ? 0
                : (currentSoloIndex + 1) % (maxIdx + 1);

        // Optionally skip camera-off tiles. Uncomment to skip:
        // for (int tries = 0; tries <= maxIdx; tries++) {
        //     JSONObject obj = getItem(next);
        //     boolean isCameraOff = obj.optBoolean("isCameraOff", false);
        //     if (!isCameraOff) break; // found a playable one
        //     next = (next + 1) % (maxIdx + 1);
        // }

        applySoloMute(next);
    }

    /** Public: start rotating solo-unmute every intervalMs among revealed items. */
    public void startAutoSoloMute(long intervalMs) {
        stopAutoSoloMute();
        this.soloRotateIntervalMs = Math.max(1000, intervalMs); // guard
        // If nothing is solo yet, pick the first revealed (if any)
        if (currentSoloIndex < 0 && revealedCount > 0) {
            applySoloMute(0);
        } else if (currentSoloIndex >= 0) {
            // Re-assert the solo state just in case
            applySoloMute(currentSoloIndex);
        }
        soloMuteHandler.postDelayed(rotateSoloMuteRunnable, soloRotateIntervalMs);
    }

    /** Public: stop rotating. Keeps current solo state as-is. */
    public void stopAutoSoloMute() {
        soloMuteHandler.removeCallbacks(rotateSoloMuteRunnable);
    }

    /** Public: call this if the user manually unmutes someone by agoraUid. */
    public void onUserUnmute(int agoraUid) {
        // Find index by uid
        for (int i = 0; i < getItemCount(); i++) {
            JSONObject obj = getItem(i);
            if (obj.optInt("agoraUid") == agoraUid) {
                applySoloMute(i);
                return;
            }
        }
    }

    private long nextDelayForStep(int stepIndex1Based) {
        // stepIndex1Based = 1 for the delay before revealing the 2nd item, etc.
        if (stepIndex1Based >= 1 && stepIndex1Based <= stepDelayRanges.size()) {
            long[] r = stepDelayRanges.get(stepIndex1Based - 1);
            long min = Math.max(0, Math.min(r[0], r[1]));
            long max = Math.max(min, Math.max(r[0], r[1]));
            return (min == max) ? min : ThreadLocalRandom.current().nextLong(min, max + 1);
        }
        // Fallback if we run out of specific ranges
        long min = Math.max(0, Math.min(fallbackMinStepDelayMs, fallbackMaxStepDelayMs));
        long max = Math.max(min, Math.max(fallbackMinStepDelayMs, fallbackMaxStepDelayMs));
        return (min == max) ? min : ThreadLocalRandom.current().nextLong(min, max + 1);
    }

    private final Runnable revealNextRunnable = new Runnable() {
        @Override
        public void run() {
            if (!revealRunning) return;

            int total = getItemCount();
            if (revealedCount >= total) {
                revealRunning = false;
                return;
            }

            int indexToReveal = revealedCount;
            revealedCount++;
            notifyItemChanged(indexToReveal);

            if (revealedCount == 1) {
                // First item just revealed -> make it solo unmuted
                applySoloMute(0);
            }

            if (revealedCount < total) {
                int nextStep = revealedCount; // 1-based
                long delay = nextDelayForStep(nextStep);
                handler.postDelayed(this, delay);
            } else {
                revealRunning = false;
            }
        }
    };


    // Keep track of which videos are currently assigned to avoid duplicates when list updates
    private static final int[] VIDEO_POOL = {R.raw.fake_video1, R.raw.fake_video2, R.raw.fake_video3};

    public FakeCoHostViewListAdapter(Context context) {
        super(new DiffUtil.ItemCallback<JSONObject>() {
            @Override
            public boolean areItemsTheSame(@NonNull JSONObject oldItem, @NonNull JSONObject newItem) {
                return oldItem.optInt("agoraUid") == newItem.optInt("agoraUid");
            }

            @Override
            public boolean areContentsTheSame(@NonNull JSONObject oldItem, @NonNull JSONObject newItem) {
                return oldItem.toString().equals(newItem.toString());
            }
        });
        this.context = context;
        loadFakeData();
        // First item immediately, then 3–4s, then 5–7s, and 3–7s for any extras.
        startSequentialRevealWithSteps(
                new long[][]{
                        {0, 0}, // delay before showing item #2
                        {0, 0}  // delay before showing item #3
                },
                0, 0        // fallback for additional items
        );
    }

    /**
     * Generates a list where:
     * - First item is camera-off
     * - Names, images, and videos are unique across items
     */
   private void loadFakeData() {
        String[] names = {
                "Alice Johnson", "Bob Smith", "Charlie Davis", "David Thompson", "Eva Martinez",
                "Frank Wilson", "Grace Lee", "Hank Miller", "Jack Taylor"
        };

        String[] imageUrls = {
                "https://randomuser.me/api/portraits/women/1.jpg",
                "https://randomuser.me/api/portraits/women/2.jpg",
                "https://randomuser.me/api/portraits/women/3.jpg",
                "https://randomuser.me/api/portraits/men/1.jpg",
                "https://randomuser.me/api/portraits/men/2.jpg",
                "https://randomuser.me/api/portraits/men/3.jpg",
                "https://randomuser.me/api/portraits/men/4.jpg"
        };

        final int count = 3; // Always 3 items (2 video, 1 audio)

        // Shuffle and pick unique sets
        List<String> namePool = new ArrayList<>();
        Collections.addAll(namePool, names);
        Collections.shuffle(namePool);
        namePool = namePool.subList(0, count);

        List<String> imagePool = new ArrayList<>();
        Collections.addAll(imagePool, imageUrls);
        Collections.shuffle(imagePool);
        imagePool = imagePool.subList(0, count);

        List<Integer> videoPool = new ArrayList<>();
        for (int v : VIDEO_POOL) videoPool.add(v);
        Collections.shuffle(videoPool);
        videoPool = videoPool.subList(0, 2); // only 2 videos needed

        JSONArray array = new JSONArray();
        try {
            for (int i = 0; i < count; i++) {
                boolean isCameraOff = (i == 2); // first 2 = video, last = audio only

                JSONObject obj = new JSONObject()
                        .put("agoraUid", 100 + i)
                        .put("name", namePool.get(i))
                        .put(Const.IMAGE, imagePool.get(i))
                        .put("isMute", ThreadLocalRandom.current().nextBoolean())
                        .put("isCameraOff", isCameraOff);

                // Assign video only if camera is ON
                if (!isCameraOff) {
                    obj.put("videoResId", videoPool.get(i));
                }

                array.put(obj);
            }
        } catch (JSONException e) {
            e.printStackTrace();
        }

        List<JSONObject> list = new ArrayList<>();
        for (int i = 0; i < array.length(); i++) {
            list.add(array.optJSONObject(i));
        }
        submitList(list);
        revealedCount = 0;
    }

    @NonNull
    @Override
    public CoHostViewListHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_cohost_view, parent, false);
        return new CoHostViewListHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull CoHostViewListHolder holder, int position) {
        JSONObject jsonObject = getItem(position);

        holder.binding.playerView.setVisibility(View.VISIBLE);

        // hide items until their turn comes
        boolean isRevealed = position < revealedCount;
        holder.binding.getRoot().setAlpha(isRevealed ? 1f : 0f);
        holder.binding.getRoot().setEnabled(isRevealed);
        if (!isRevealed) {
            releasePlayer(holder);
            holder.binding.playerView.setVisibility(View.INVISIBLE);
            holder.binding.imgProfile.setImageDrawable(null);
            holder.binding.ivBg.setImageDrawable(null);
            holder.binding.ivMute.setVisibility(View.GONE);
            holder.binding.indicatior.setVisibility(View.VISIBLE);
            return;
        }

        boolean isMute = jsonObject.optBoolean("isMute", false);
        boolean isCameraOff = jsonObject.optBoolean("isCameraOff", false);
        holder.binding.ivMute.setVisibility(isMute ? View.VISIBLE : View.GONE);
        holder.binding.indicatior.setVisibility(isMute ? View.GONE : View.VISIBLE);

        boolean showVideoMicOn = !isCameraOff && !isMute;
        holder.binding.videoMicOn.setVisibility(showVideoMicOn ? View.VISIBLE : View.GONE);

        releasePlayer(holder);

        if (isCameraOff) {
            holder.binding.playerView.setVisibility(View.INVISIBLE);
            holder.binding.imgProfile.setVisibility(View.VISIBLE);
        } else {
            holder.binding.imgProfile.setVisibility(View.GONE);
            holder.binding.playerView.setVisibility(View.VISIBLE);

            SimpleExoPlayer tilePlayer =
                    new SimpleExoPlayer.Builder(context.getApplicationContext()).build();
            holder.binding.playerView.setPlayer(tilePlayer);

            int resId = jsonObject.optInt("videoResId", VIDEO_POOL[0]);
            Uri uri = RawResourceDataSource.buildRawResourceUri(resId);

            // simplest path: MediaItem -> player builds MediaSource internally
            tilePlayer.setMediaItem(MediaItem.fromUri(uri));
            // player creates the MediaSource internally
            tilePlayer.setRepeatMode(Player.REPEAT_MODE_ALL);
            tilePlayer.setPlayWhenReady(true);
            tilePlayer.setVolume(0f);                   // keep tiles silent (or 1f if you want audio)
            tilePlayer.prepare();

            holder.exoPlayer = tilePlayer;
        }

        holder.binding.tvName.setText(jsonObject.optString("name"));

        // Profile image (unique URL pre-assigned)
        Glide.with(holder.binding.imgProfile)
                .load(jsonObject.optString(Const.IMAGE))
                .circleCrop()
                .placeholder(R.drawable.profile_placeholder)
                .into(holder.binding.imgProfile);

        // Blurred background, sourced from same (unique) image
        MultiTransformation<Bitmap> transformations = new MultiTransformation<>(
                new BlurTransformation(70),
                new CenterCrop()
        );
        Glide.with(holder.binding.ivBg)
                .load(jsonObject.optString(Const.IMAGE))
                .transform(transformations)
                .placeholder(R.drawable.blur_bg)
                .into(holder.binding.ivBg);
    }

    private void releasePlayer(CoHostViewListHolder holder) {
        if (holder.exoPlayer != null) {
            try { holder.exoPlayer.release(); } catch (Exception ignored) {}
            holder.exoPlayer = null;
            holder.binding.playerView.setPlayer(null);
        }
    }

    @Override
    public void onViewRecycled(@NonNull CoHostViewListHolder holder) {
        super.onViewRecycled(holder);
        releasePlayer(holder);
    }

    @Override
    public void onDetachedFromRecyclerView(@NonNull RecyclerView rv) {
        super.onDetachedFromRecyclerView(rv);
        stopReveal();
        stopAutoSoloMute();
    }

    static class CoHostViewListHolder extends RecyclerView.ViewHolder {
        ItemCohostViewBinding binding;
        SimpleExoPlayer exoPlayer;

        public CoHostViewListHolder(@NonNull View itemView) {
            super(itemView);
            binding = ItemCohostViewBinding.bind(itemView);
        }
    }

    /**
     * Example:
     * startSequentialRevealWithSteps(
     *     new long[][] { {3000, 4000}, {5000, 7000} }, // step1 range (before 2nd item), step2 range (before 3rd)...
     *     3000, 7000                                    // fallback for any extra items
     * );
     */
    public void startSequentialRevealWithSteps(long[][] rangesMs, long fallbackMinMs, long fallbackMaxMs) {
        stopReveal();

        stepDelayRanges.clear();
        if (rangesMs != null) {
            for (long[] r : rangesMs) {
                if (r != null && r.length >= 2) stepDelayRanges.add(new long[]{r[0], r[1]});
            }
        }
        this.fallbackMinStepDelayMs = fallbackMinMs;
        this.fallbackMaxStepDelayMs = fallbackMaxMs;

        revealedCount = 0;
        revealRunning = true;

        if (getItemCount() > 0) {
            revealedCount = 1;
            notifyItemChanged(0);
            // Make first revealed solo
            applySoloMute(0);
        }

        if (getItemCount() > 1) {
            long delay = nextDelayForStep(1);
            handler.postDelayed(revealNextRunnable, delay);
        } else {
            revealRunning = false;
        }

        // Start auto solo rotation (e.g., every 8 seconds)
        startAutoSoloMute(8000);
    }

    public void stopReveal() {
        revealRunning = false;
        handler.removeCallbacks(revealNextRunnable);
        // Also stop solo rotation when stopping reveal
        stopAutoSoloMute();
    }


}

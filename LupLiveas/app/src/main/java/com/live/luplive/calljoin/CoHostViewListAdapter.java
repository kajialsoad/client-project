package com.live.luplive.calljoin;

import android.content.Context;
import android.graphics.Bitmap;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.SparseArray;
import android.view.LayoutInflater;
import android.view.TextureView;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.bumptech.glide.load.MultiTransformation;
import com.bumptech.glide.load.resource.bitmap.CenterCrop;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.databinding.ItemCohostViewBinding;
import com.live.luplive.retrofit.Const;
import com.google.firebase.analytics.FirebaseAnalytics;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

import io.agora.rtc2.IRtcEngineEventHandler;
import io.agora.rtc2.video.VideoCanvas;
import jp.wasabeef.glide.transformations.BlurTransformation;

public class CoHostViewListAdapter extends ListAdapter<JSONObject, CoHostViewListAdapter.CoHostViewListHolder> {

    Context context;
    int myAgoraUID;
    private final SparseArray<View> surfaceViewMap = new SparseArray<>();

    public CoHostViewListAdapter(Context context) {
        super(new DiffUtil.ItemCallback<JSONObject>() {
            @Override
            public boolean areItemsTheSame(@NonNull JSONObject oldItem, @NonNull JSONObject newItem) {
                return oldItem.optInt("agoraUid") == newItem.optInt("agoraUid");
            }

            @Override
            public boolean areContentsTheSame(@NonNull JSONObject oldItem, @NonNull JSONObject newItem) {
                return oldItem.optBoolean("isMute") == newItem.optBoolean("isMute")
                        && oldItem.optBoolean("isCameraOff") == newItem.optBoolean("isCameraOff")
                        && !oldItem.optBoolean("animate") && !newItem.optBoolean("animate");
            }

            @Nullable
            @Override
            public Object getChangePayload(@NonNull JSONObject oldItem, @NonNull JSONObject newItem) {
                if (oldItem.optBoolean("isMute") != newItem.optBoolean("isMute")) {
                    return "MUTE_CHANGED";
                }
                return null;
            }
        });
        this.context = context;
    }

    @NonNull
    @Override
    public CoHostViewListHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_cohost_view, parent, false);
        return new CoHostViewListHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull CoHostViewListHolder holder, int position, @NonNull List<Object> payloads) {
        if (!payloads.isEmpty() && payloads.get(0) instanceof String && payloads.get(0).equals("MUTE_CHANGED")) {
            JSONObject jsonObject = getItem(position);
            holder.binding.ivMute.setVisibility(jsonObject.optBoolean("isMute", false) ? View.VISIBLE : View.GONE);
            holder.binding.indicatior.setVisibility(jsonObject.optBoolean("isMute", false) ? View.GONE : View.VISIBLE);
            return;
        }
        super.onBindViewHolder(holder, position, payloads);
    }

    @Override
    public void onBindViewHolder(@NonNull CoHostViewListHolder holder, int position) {
        try {
            JSONObject jsonObject = getItem(position);
            int uid = jsonObject.getInt("agoraUid");

            holder.binding.ivMute.setVisibility(jsonObject.optBoolean("isMute", false) ? View.VISIBLE : View.GONE);
            holder.binding.indicatior.setVisibility(jsonObject.optBoolean("isMute", false) ? View.GONE : View.VISIBLE);

            boolean isCameraOff = jsonObject.optBoolean("isCameraOff", false);
            ViewGroup container = holder.binding.mVideoGridContainer;

            if (isCameraOff) {
                holder.binding.imgProfile.setVisibility(View.VISIBLE);
                container.setVisibility(View.VISIBLE);
                container.removeAllViews();
            } else {
                holder.binding.imgProfile.setVisibility(View.GONE);
                container.setVisibility(View.VISIBLE);

                View videoView = surfaceViewMap.get(uid);
                if (videoView == null) {
                    videoView = prepareRtcVideo(uid, uid == myAgoraUID); // returns TextureView
                    surfaceViewMap.put(uid, videoView);
                }

                if (videoView.getParent() != container) {
                    if (videoView.getParent() != null) {
                        ((ViewGroup) videoView.getParent()).removeView(videoView);
                    }
                    container.removeAllViews();
                    container.addView(videoView);
                }

            }

            holder.binding.tvName.setText(jsonObject.getString("name"));
            Glide.with(holder.binding.imgProfile).load(jsonObject.getString(Const.IMAGE)).circleCrop().placeholder(R.drawable.profile_placeholder).into(holder.binding.imgProfile);
            MultiTransformation<Bitmap> transformations = new MultiTransformation<>(
                    new BlurTransformation(70),
                    new CenterCrop()
            );
            Glide.with(holder.binding.ivBg).load(jsonObject.getString(Const.IMAGE)).transform(transformations).placeholder(R.drawable.profile_placeholder).into(holder.binding.ivBg);

            if (jsonObject.optBoolean("animate", false)) {
                new Handler(Looper.getMainLooper()).postDelayed(() -> {
                    try {
                        jsonObject.put("animate", false);
                        List<JSONObject> currentList = new ArrayList<>(getCurrentList());
                        currentList.set(position, new JSONObject(jsonObject.toString()));
                        submitList(currentList);
                    } catch (JSONException e) {
                        Bundle bundle = new Bundle();
                        bundle.putString("crash", e.getLocalizedMessage());
                        bundle.putString("position", String.valueOf(position));
                        bundle.putString("listSize", String.valueOf(getItemCount()));
                        FirebaseAnalytics.getInstance(context).logEvent("cohostviewlist", bundle);
                        e.printStackTrace();
                    }
                }, 1500);
            }

        } catch (JSONException e) {
            e.printStackTrace();
        }
    }

    public void updateMuteState(int uid, boolean isMuted) {
        List<JSONObject> updatedList = new ArrayList<>();
        for (int i = 0; i < getCurrentList().size(); i++) {
            try {
                JSONObject user = new JSONObject(getCurrentList().get(i).toString());
                if (user.getInt("agoraUid") == uid) {
                    user.put("isMute", isMuted);
                }
                updatedList.add(user);
            } catch (JSONException e) {
                e.printStackTrace();
            }
        }
        submitList(updatedList);
    }

    public void updateData(JSONArray participateList, int myAgoraUID) {
        this.myAgoraUID = myAgoraUID;
        List<JSONObject> updated = new ArrayList<>();
        for (int i = 0; i < participateList.length(); i++) {
            updated.add(participateList.optJSONObject(i));
        }
        submitList(updated);
    }

    public void onAudioVolumeIndication(IRtcEngineEventHandler.AudioVolumeInfo[] speakers) {
        List<JSONObject> updatedList = new ArrayList<>();
        for (int i = 0; i < getCurrentList().size(); i++) {
            try {
                JSONObject user = new JSONObject(getCurrentList().get(i).toString());
                for (IRtcEngineEventHandler.AudioVolumeInfo info : speakers) {
                    if (info.uid == user.getInt("agoraUid")) {
                        user.put("animate", true);
                        break;
                    }
                }
                updatedList.add(user);
            } catch (JSONException e) {
                e.printStackTrace();
            }
        }
        submitList(updatedList);
    }

    static class CoHostViewListHolder extends RecyclerView.ViewHolder {
        ItemCohostViewBinding binding;

        public CoHostViewListHolder(@NonNull View itemView) {
            super(itemView);
            binding = ItemCohostViewBinding.bind(itemView);
        }
    }

    protected TextureView prepareRtcVideo(int uid, boolean local) {
        TextureView textureView = new TextureView(context.getApplicationContext());

        if (((MainApplication) context.getApplicationContext()).rtcEngine() != null) {
            VideoCanvas canvas = new VideoCanvas(textureView, VideoCanvas.RENDER_MODE_HIDDEN, uid);
            if (local) {
                ((MainApplication) context.getApplicationContext()).rtcEngine().setupLocalVideo(canvas);
            } else {
                ((MainApplication) context.getApplicationContext()).rtcEngine().setupRemoteVideo(canvas);
            }
        }

        return textureView;
    }
}

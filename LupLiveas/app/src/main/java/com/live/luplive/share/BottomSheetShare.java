package com.live.luplive.share;

import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.recyclerview.widget.RecyclerView;

import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.share.adapter.RoomMembersShareAdapter;
import com.live.luplive.share.adapter.SuggestedFriendsAdapter;
import com.live.luplive.share.model.RoomMembersRoot;
import com.live.luplive.share.model.SuggestedFriendsRoot;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetShare {
    private static final String TAG = "BottomSheetShare";

    private final Context context;
    private final BottomSheetDialog dialog;
    private final SessionManager sessionManager;

    private final String contentType; // "live_room", "voice_room", "profile"
    private final String contentId;
    private final String title;
    private final String hostName;
    private final String thumbnail;
    private final String shareUrl;

    private SuggestedFriendsAdapter suggestedAdapter;
    private RoomMembersShareAdapter roomMembersAdapter;

    public BottomSheetShare(Context context, String contentType, String contentId, String title, String hostName, String thumbnail) {
        this.context = context;
        this.contentType = contentType != null ? contentType : "live_room";
        this.contentId = contentId != null ? contentId : "";
        this.title = title != null ? title : "Live Room";
        this.hostName = hostName != null ? hostName : "Host";
        this.thumbnail = thumbnail != null ? thumbnail : "";
        this.sessionManager = new SessionManager(context);
        String refCode = "";
        if (sessionManager.getUser() != null) {
            if (sessionManager.getUser().getReferralCode() != null && !sessionManager.getUser().getReferralCode().isEmpty()) {
                refCode = sessionManager.getUser().getReferralCode();
            } else if (sessionManager.getUser().getUniqueId() != null) {
                refCode = "RAF" + sessionManager.getUser().getUniqueId();
            }
        }
        String generatedUrl;
        try {
            StringBuilder sb = new StringBuilder("https://admin.luplive.com/invite/");
            if (!refCode.isEmpty()) {
                sb.append(refCode);
            } else {
                sb.append("room");
            }
            sb.append("?roomId=").append(java.net.URLEncoder.encode(this.contentId, "UTF-8"));
            sb.append("&type=").append(java.net.URLEncoder.encode(this.contentType, "UTF-8"));
            if (this.title != null && !this.title.isEmpty()) {
                sb.append("&title=").append(java.net.URLEncoder.encode(this.title, "UTF-8"));
            }
            if (this.hostName != null && !this.hostName.isEmpty()) {
                sb.append("&host=").append(java.net.URLEncoder.encode(this.hostName, "UTF-8"));
            }
            if (this.thumbnail != null && !this.thumbnail.isEmpty()) {
                sb.append("&image=").append(java.net.URLEncoder.encode(this.thumbnail, "UTF-8"));
            }
            if (!refCode.isEmpty()) {
                sb.append("&ref=").append(java.net.URLEncoder.encode(refCode, "UTF-8"));
            }
            generatedUrl = sb.toString();
        } catch (Exception e) {
            generatedUrl = "https://admin.luplive.com/invite/" + (!refCode.isEmpty() ? refCode : this.contentId);
        }
        this.shareUrl = generatedUrl;

        this.dialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        this.dialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);

        initView();
    }

    private void initView() {
        View view = LayoutInflater.from(context).inflate(R.layout.bottom_sheet_share, null);
        dialog.setContentView(view);

        // Search
        EditText etSearch = view.findViewById(R.id.etSearchFriend);
        etSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                loadSuggestedFriends(s.toString().trim());
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        // Suggested Friends Recycler
        RecyclerView rvSuggested = view.findViewById(R.id.rvSuggestedFriends);
        suggestedAdapter = new SuggestedFriendsAdapter(context, friend -> {
            sendInAppInvitation(friend.getId(), friend.getName());
        });
        rvSuggested.setAdapter(suggestedAdapter);
        loadSuggestedFriends("");

        // Copy Link shortcut
        view.findViewById(R.id.btnCopyLinkQuick).setOnClickListener(v -> copyLinkToClipboard());

        // My Story Card Post
        view.findViewById(R.id.btnPostStory).setOnClickListener(v -> postToMyStory());

        // Room Members Section
        TextView tvRoomMemberHeader = view.findViewById(R.id.tvRoomMemberHeader);
        RecyclerView rvRoomMembers = view.findViewById(R.id.rvRoomMembers);
        roomMembersAdapter = new RoomMembersShareAdapter(context, member -> {
            sendInAppInvitation(member.getId(), member.getName());
        });
        rvRoomMembers.setAdapter(roomMembersAdapter);

        if ("live_room".equalsIgnoreCase(contentType) || "voice_room".equalsIgnoreCase(contentType)) {
            tvRoomMemberHeader.setVisibility(View.VISIBLE);
            rvRoomMembers.setVisibility(View.VISIBLE);
            loadRoomMembers();
        } else {
            tvRoomMemberHeader.setVisibility(View.GONE);
            rvRoomMembers.setVisibility(View.GONE);
        }

        // External App Share Handlers
        view.findViewById(R.id.btnShareWhatsapp).setOnClickListener(v -> {
            shareToExternalApp("com.whatsapp");
            logExternalShare("whatsapp");
        });
        view.findViewById(R.id.btnShareMessenger).setOnClickListener(v -> {
            shareToExternalApp("com.facebook.orca");
            logExternalShare("messenger");
        });
        view.findViewById(R.id.btnShareFacebook).setOnClickListener(v -> {
            shareToExternalApp("com.facebook.katana");
            logExternalShare("facebook");
        });
        view.findViewById(R.id.btnShareTelegram).setOnClickListener(v -> {
            shareToExternalApp("org.telegram.messenger");
            logExternalShare("telegram");
        });
        view.findViewById(R.id.btnShareSms).setOnClickListener(v -> {
            shareViaSms();
            logExternalShare("sms");
        });
        view.findViewById(R.id.btnShareEmail).setOnClickListener(v -> {
            shareViaEmail();
            logExternalShare("email");
        });
        view.findViewById(R.id.btnShareMoreApps).setOnClickListener(v -> {
            shareViaSystemChooser();
            logExternalShare("native_share");
        });
    }

    public void show() {
        if (dialog != null && !dialog.isShowing()) {
            dialog.show();
        }
    }

    private void loadSuggestedFriends(String query) {
        String myUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        RetrofitBuilder.create().getSuggestedFriends(myUserId, query).enqueue(new Callback<SuggestedFriendsRoot>() {
            @Override
            public void onResponse(Call<SuggestedFriendsRoot> call, Response<SuggestedFriendsRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    suggestedAdapter.setData(response.body().getData());
                }
            }

            @Override
            public void onFailure(Call<SuggestedFriendsRoot> call, Throwable t) {
                Log.e(TAG, "loadSuggestedFriends failed", t);
            }
        });
    }

    private void loadRoomMembers() {
        RetrofitBuilder.create().getRoomMembers(contentId, "").enqueue(new Callback<RoomMembersRoot>() {
            @Override
            public void onResponse(Call<RoomMembersRoot> call, Response<RoomMembersRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    roomMembersAdapter.setData(response.body().getData());
                }
            }

            @Override
            public void onFailure(Call<RoomMembersRoot> call, Throwable t) {
                Log.e(TAG, "loadRoomMembers failed", t);
            }
        });
    }

    private void sendInAppInvitation(String receiverId, String receiverName) {
        String myUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        if (myUserId.isEmpty() || receiverId == null || receiverId.isEmpty()) return;

        JsonObject json = new JsonObject();
        json.addProperty("senderId", myUserId);
        json.addProperty("receiverId", receiverId);
        json.addProperty("contentType", contentType);
        json.addProperty("contentId", contentId);
        json.addProperty("shareLink", shareUrl);
        json.addProperty("message", "🔴 Join my Live Room! Host: " + hostName + "\nJoin Now: " + shareUrl);

        RetrofitBuilder.create().sendInAppShare(json).enqueue(new Callback<RestResponse>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                RestResponse body = response.body();
                if (body != null && body.isStatus()) {
                    Toast.makeText(context, "Sent to " + receiverName, Toast.LENGTH_SHORT).show();
                    return;
                }
                String message = body != null && body.getMessage() != null ? body.getMessage() : "Could not send invite";
                Toast.makeText(context, message, Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                Toast.makeText(context, "Could not send invite", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void postToMyStory() {
        String myUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        if (myUserId.isEmpty()) return;

        JsonObject json = new JsonObject();
        json.addProperty("userId", myUserId);
        json.addProperty("contentType", contentType);
        json.addProperty("contentId", contentId);
        json.addProperty("title", title);
        json.addProperty("thumbnail", thumbnail);
        json.addProperty("hostName", hostName);
        json.addProperty("description", "Come and join my room on LupLive!");
        json.addProperty("shareLink", shareUrl);
        json.addProperty("privacy", "everyone");

        RetrofitBuilder.create().postStoryShare(json).enqueue(new Callback<RestResponse>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                RestResponse body = response.body();
                if (body != null && body.isStatus()) {
                    Toast.makeText(context, "Shared to My Story for 24 hours!", Toast.LENGTH_SHORT).show();
                    if (dialog != null) dialog.dismiss();
                    return;
                }
                String message = body != null && body.getMessage() != null ? body.getMessage() : "Could not share story";
                Toast.makeText(context, message, Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                Toast.makeText(context, "Could not share story", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void copyLinkToClipboard() {
        ClipboardManager cm = (ClipboardManager) context.getSystemService(Context.CLIPBOARD_SERVICE);
        if (cm != null) {
            ClipData clip = ClipData.newPlainText("LupLive Room Link", shareUrl);
            cm.setPrimaryClip(clip);
            Toast.makeText(context, "Link Copied Successfully!", Toast.LENGTH_SHORT).show();
            logExternalShare("copy_link");
        }
    }

    private void logExternalShare(String channel) {
        String myUserId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        if (myUserId.isEmpty()) return;

        JsonObject json = new JsonObject();
        json.addProperty("senderId", myUserId);
        json.addProperty("contentType", contentType);
        json.addProperty("contentId", contentId);
        json.addProperty("shareChannel", channel);
        json.addProperty("shareLink", shareUrl);
        json.addProperty("message", getShareText());

        RetrofitBuilder.create().logShare(json).enqueue(new Callback<RestResponse>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {}

            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                Log.e(TAG, "logExternalShare failed", t);
            }
        });
    }

    private String getShareText() {
        return "🔴 Join my Live Room!\nHost: " + hostName + "\nRoom: " + title + "\nCome and join me on LupLive!\n\n👉 Join Now: " + shareUrl;
    }

    private void shareToExternalApp(String packageName) {
        try {
            Intent intent = new Intent(Intent.ACTION_SEND);
            intent.setType("text/plain");
            intent.setPackage(packageName);
            intent.putExtra(Intent.EXTRA_TEXT, getShareText());
            intent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(intent);
        } catch (Exception e) {
            // Fallback to system chooser if specific app is not installed
            shareViaSystemChooser();
        }
    }

    private void shareViaSms() {
        try {
            Intent smsIntent = new Intent(Intent.ACTION_VIEW);
            smsIntent.setData(Uri.parse("sms:"));
            smsIntent.putExtra("sms_body", getShareText());
            smsIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(smsIntent);
        } catch (Exception e) {
            shareViaSystemChooser();
        }
    }

    private void shareViaEmail() {
        try {
            Intent emailIntent = new Intent(Intent.ACTION_SENDTO);
            emailIntent.setData(Uri.parse("mailto:"));
            emailIntent.putExtra(Intent.EXTRA_SUBJECT, "Join my Live Room on LupLive!");
            emailIntent.putExtra(Intent.EXTRA_TEXT, getShareText());
            emailIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(emailIntent);
        } catch (Exception e) {
            shareViaSystemChooser();
        }
    }

    private void shareViaSystemChooser() {
        try {
            Intent sendIntent = new Intent(Intent.ACTION_SEND);
            sendIntent.setType("text/plain");
            sendIntent.putExtra(Intent.EXTRA_TEXT, getShareText());
            Intent chooser = Intent.createChooser(sendIntent, "Share LupLive Room");
            chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            context.startActivity(chooser);
        } catch (Exception e) {
            Log.e(TAG, "shareViaSystemChooser error", e);
        }
    }
}

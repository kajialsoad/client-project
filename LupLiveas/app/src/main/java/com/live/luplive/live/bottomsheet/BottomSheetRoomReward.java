package com.live.luplive.live.bottomsheet;

import android.app.Activity;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.TextView;
import android.widget.Toast;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.socket.MySocketManager;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import org.json.JSONException;
import org.json.JSONObject;

/**
 * BottomSheet that shows Room Reward details page.
 * Displays total earnings, achievement, this week stats, and percentage claim card.
 */
public class BottomSheetRoomReward {

    private static final String TAG = "BottomSheetRoomReward";

    private final BottomSheetDialog bottomSheetDialog;
    private final Activity activity;
    private final PkAudioLiveUserRoot.UsersItem host;
    private final SessionManager sessionManager;

    private TextView tvTotalEarnings, tvAchievement, tvThisWeek;
    private TextView tvTotalRoomCoinsSpent, tvCommissionRate, tvTotalShareEarned, tvAlreadyClaimed, tvCurrentlyClaimable;
    private View btnClaimReward;
    private View lytClaimCard;

    private long currentTotalCoins;

    public BottomSheetRoomReward(Activity activity,
                                  PkAudioLiveUserRoot.UsersItem host,
                                  long roomTotalCoins,
                                  SessionManager sessionManager) {
        this.activity = activity;
        this.host = host;
        this.currentTotalCoins = roomTotalCoins;
        this.sessionManager = sessionManager;

        bottomSheetDialog = new BottomSheetDialog(activity, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if (bottomSheet != null) {
                BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
                BottomSheetBehavior.from(bottomSheet).setSkipCollapsed(true);
            }
        });

        View rootView = LayoutInflater.from(activity).inflate(R.layout.bottom_sheet_room_reward, null, false);
        bottomSheetDialog.setContentView(rootView);

        initViews(rootView);
        requestRewardData();

        bottomSheetDialog.show();
    }

    private void initViews(View root) {
        tvTotalEarnings = root.findViewById(R.id.tvTotalEarnings);
        tvAchievement = root.findViewById(R.id.tvAchievement);
        tvThisWeek = root.findViewById(R.id.tvThisWeek);

        tvTotalRoomCoinsSpent = root.findViewById(R.id.tvTotalRoomCoinsSpent);
        tvCommissionRate = root.findViewById(R.id.tvCommissionRate);
        tvTotalShareEarned = root.findViewById(R.id.tvTotalShareEarned);
        tvAlreadyClaimed = root.findViewById(R.id.tvAlreadyClaimed);
        tvCurrentlyClaimable = root.findViewById(R.id.tvCurrentlyClaimable);
        btnClaimReward = root.findViewById(R.id.btnClaimReward);
        lytClaimCard = root.findViewById(R.id.lytClaimCard);

        root.findViewById(R.id.ivBackReward).setOnClickListener(v -> bottomSheetDialog.dismiss());
        root.findViewById(R.id.ivRewardHelp).setOnClickListener(v -> {
            Toast.makeText(activity, "Room rewards are based on a percentage of total coins spent in the room.", Toast.LENGTH_LONG).show();
        });

        // Hide/show claim card based on owner check
        boolean isOwner = false;
        if (host != null && host.getLiveUserId() != null && sessionManager.getUser() != null) {
            isOwner = host.getLiveUserId().equals(sessionManager.getUser().getId());
        }
        if (isOwner) {
            lytClaimCard.setVisibility(View.VISIBLE);
            btnClaimReward.setOnClickListener(v -> claimRewardPercentage());
        } else {
            lytClaimCard.setVisibility(View.GONE);
        }
    }

    /**
     * Request reward data from the server
     */
    private void requestRewardData() {
        if (host == null || host.getLiveStreamingId() == null) return;

        try {
            JSONObject data = new JSONObject();
            data.put("liveStreamingId", host.getLiveStreamingId());
            data.put("userId", sessionManager.getUser().getId());

            MySocketManager.getInstance().getSocket().emit("getRoomInfo", data, (io.socket.client.Ack) args -> {
                if (args.length > 0 && args[0] instanceof JSONObject) {
                    JSONObject response = (JSONObject) args[0];
                    activity.runOnUiThread(() -> handleRewardResponse(response));
                }
            });
        } catch (JSONException e) {
            Log.e(TAG, "Error requesting reward data", e);
        }
    }

    private void handleRewardResponse(JSONObject response) {
        try {
            long totalReward = response.optLong("totalRewardEarned", 0);
            long alreadyClaimed = response.optLong("alreadyClaimed", 0);
            long claimable = response.optLong("claimable", 0);
            long totalCoins = response.optLong("roomTotalCoins", 0);
            int percentage = response.optInt("roomRewardPercentage", 20);

            tvTotalEarnings.setText(formatCoin(totalReward) + " (" + formatDollar(totalReward) + ")");
            tvAchievement.setText(formatCoin(totalReward) + " (" + formatDollar(totalReward) + ")");
            long thisWeek = response.optLong("roomRewardThisWeek", 0);
            tvThisWeek.setText(formatCoin(thisWeek) + " (" + formatDollar(thisWeek) + ")");

            // Set detail claim card values
            tvTotalRoomCoinsSpent.setText(String.valueOf(totalCoins));
            tvCommissionRate.setText(percentage + "%");
            tvTotalShareEarned.setText(totalReward + " coins (" + formatDollar(totalReward) + ")");
            tvAlreadyClaimed.setText(alreadyClaimed + " coins (" + formatDollar(alreadyClaimed) + ")");
            tvCurrentlyClaimable.setText(claimable + " coins (" + formatDollar(claimable) + ")");

            // Enable/disable claim button
            btnClaimReward.setEnabled(claimable > 0);
            if (claimable > 0) {
                btnClaimReward.setAlpha(1.0f);
            } else {
                btnClaimReward.setAlpha(0.5f);
            }

        } catch (Exception e) {
            Log.e(TAG, "Error handling reward response", e);
        }
    }

    /**
     * Claim the percentage-based reward
     */
    private void claimRewardPercentage() {
        if (host == null || host.getLiveStreamingId() == null) return;

        try {
            btnClaimReward.setEnabled(false);
            btnClaimReward.setAlpha(0.5f);

            JSONObject data = new JSONObject();
            data.put("liveStreamingId", host.getLiveStreamingId());
            data.put("userId", sessionManager.getUser().getId());

            MySocketManager.getInstance().getSocket().emit("claimRoomReward", data, (io.socket.client.Ack) args -> {
                activity.runOnUiThread(() -> {
                    if (args.length > 0 && args[0] instanceof JSONObject) {
                        JSONObject response = (JSONObject) args[0];
                        boolean success = response.optBoolean("status", false);
                        if (success) {
                            long claimed = response.optLong("claimedAmount", 0);
                            long alreadyClaimed = response.optLong("alreadyClaimed", 0);
                            long totalRewardEarned = response.optLong("totalRewardEarned", 0);

                            tvTotalEarnings.setText(formatCoin(totalRewardEarned));
                            tvAchievement.setText(formatCoin(totalRewardEarned));
                            
                            tvAlreadyClaimed.setText(String.valueOf(alreadyClaimed));
                            tvCurrentlyClaimable.setText("0");

                            btnClaimReward.setEnabled(false);
                            btnClaimReward.setAlpha(0.5f);

                            Toast.makeText(activity, "Reward claimed! +" + formatCoin(claimed) + " coins", Toast.LENGTH_SHORT).show();
                        } else {
                            String message = response.optString("message", "Failed to claim reward");
                            Toast.makeText(activity, message, Toast.LENGTH_SHORT).show();
                            btnClaimReward.setEnabled(true);
                            btnClaimReward.setAlpha(1.0f);
                        }
                    } else {
                        btnClaimReward.setEnabled(true);
                        btnClaimReward.setAlpha(1.0f);
                    }
                });
            });
        } catch (JSONException e) {
            Log.e(TAG, "Error claiming reward", e);
            btnClaimReward.setEnabled(true);
            btnClaimReward.setAlpha(1.0f);
        }
    }

    private String formatCoin(long amount) {
        if (amount >= 1000000) {
            return String.format("%.1fM", amount / 1000000.0);
        } else if (amount >= 1000) {
            return String.format("%.0fK", amount / 1000.0);
        }
        return String.valueOf(amount);
    }

    private String formatDollar(long coins) {
        double dollars = coins / 100.0;
        return String.format(java.util.Locale.US, "$%.2f", dollars);
    }

    public void dismiss() {
        if (bottomSheetDialog != null && bottomSheetDialog.isShowing()) {
            bottomSheetDialog.dismiss();
        }
    }
}

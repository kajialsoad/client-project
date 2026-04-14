package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.FrameLayout;
import android.widget.LinearLayout;

import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;

import com.bumptech.glide.Glide;
import com.live.luplive.R;
import com.live.luplive.databinding.BottomsheetPkResultBinding;
import com.live.luplive.live.model.LiveStreamPkEndRoot;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.google.gson.Gson;

import org.json.JSONException;
import org.json.JSONObject;

public class PkResultBottomSheet {
    private static final String TAG = "PkResultBottomSheet";
    private BottomSheetDialog bottomSheetDialog;
    private Context context;

    public PkResultBottomSheet(@NonNull Context context) {
        if (context != null) {
            this.context = context;
            try {
                bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
                if (bottomSheetDialog.getWindow() != null) {
                    bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
                }
                bottomSheetDialog.setOnShowListener(dialog -> {
                    try {
                        BottomSheetDialog d = (BottomSheetDialog) dialog;
                        FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
                        if (bottomSheet != null) {
                            BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
                        }
                    } catch (Exception e) {
                        Log.e(TAG, "Error expanding bottom sheet", e);
                    }
                });
                bottomSheetDialog.setCancelable(true);
                bottomSheetDialog.setCanceledOnTouchOutside(true);
            } catch (Exception e) {
                Log.e(TAG, "Error initializing BottomSheetDialog", e);
            }
        }
    }

    @Nullable
    public BottomSheetDialog openPKResultSheet(@NonNull PkAudioLiveUserRoot.UsersItem localLiveHost,
                                               boolean isHost,
                                               @Nullable JSONObject jsonObject,
                                               @NonNull OnPkResultClickLister onPkResultClickLister) {
        if (context == null || bottomSheetDialog == null || localLiveHost == null || localLiveHost.getPkConfig() == null) {
            Log.e(TAG, "Invalid state: Context, dialog, or local host/config is null.");
            return null;
        }

        BottomsheetPkResultBinding binding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottomsheet_pk_result, null, false);
        if (binding == null) {
            Log.e(TAG, "Binding is null");
            return null;
        }

        bottomSheetDialog.setContentView(binding.getRoot());

        // Hide all sections initially
        binding.topLytForPkAudience.setVisibility(View.GONE);
        binding.topLytResultForHosts.setVisibility(View.GONE);
        binding.lytButtonsForPk.setVisibility(View.GONE);
        binding.pkResultTopLyt.setVisibility(View.GONE);

        // Show results based on winner status
        int winnerStatus = localLiveHost.getPkConfig().getIsWinner();
        if (winnerStatus == 2) {
            binding.pkResultMainBg.setBackgroundResource(R.drawable.pk_win_result_main_bg);
            binding.congratsText.setText(R.string.congrats);
            binding.resultWinnerText.setText(R.string.you_win);
            binding.pkResultEmoji.setBackgroundResource(R.drawable.pkresultwinemoji);
        } else if (winnerStatus == 1) {
            binding.pkResultMainBg.setBackgroundResource(R.drawable.pkloseresultmainbg);
            binding.congratsText.setText(R.string.ohh);
            binding.resultWinnerText.setText(R.string.you_lose);
            binding.pkResultEmoji.setBackgroundResource(R.drawable.pkresultloseemoji);
        } else {
            binding.pkResultMainBg.setBackgroundResource(R.drawable.pktieresultmainbg);
            binding.congratsText.setText(R.string.ohh);
            binding.resultWinnerText.setText(R.string.tie);
            binding.pkResultEmoji.setBackgroundResource(R.drawable.pk_result_tie_emoji);

            try {
                ViewGroup.MarginLayoutParams params = (ViewGroup.MarginLayoutParams) binding.pkResultEmoji.getLayoutParams();
                int rightMargin = 32; // dp, could use conversion
                params.setMargins(params.leftMargin, params.topMargin, rightMargin, params.bottomMargin);
                binding.pkResultEmoji.setLayoutParams(params);
            } catch (Exception e) {
                Log.w(TAG, "Could not set tie emoji margin", e);
            }
        }

        if (isHost) {
            binding.topLytResultForHosts.setVisibility(View.VISIBLE);
            binding.lytButtonsForPk.setVisibility(View.VISIBLE);
            binding.pkResultTopLyt.setVisibility(View.VISIBLE);

            setPoints(localLiveHost.getPkConfig().getLocalRank(), localLiveHost.getPkConfig().getRemoteRank(), binding);

            if (binding.localHostImage != null) {
                binding.localHostImage.setUserImage(
                        localLiveHost.getImage(),
                        localLiveHost.getAvatarFrameImage(),
                        15);
            }

            if (binding.remoteHostImage != null && localLiveHost.getPkConfig().getHost2Details() != null) {
                binding.remoteHostImage.setUserImage(
                        localLiveHost.getPkConfig().getHost2Details().getImage(),
                        localLiveHost.getPkConfig().getHost2Details().getAvatarFrameImage(),
                        15);
            }

            binding.localHostName.setText(localLiveHost.getName());
            binding.localHostRank.setText(String.valueOf(localLiveHost.getPkConfig().getLocalRank()));

            binding.remoteHostName.setText(localLiveHost.getPkConfig().getHost2Name());
            binding.remoteHostRank.setText(String.valueOf(localLiveHost.getPkConfig().getRemoteRank()));

            binding.matchAgainForPk.setOnClickListener(view -> {
                if (onPkResultClickLister != null) {
                    onPkResultClickLister.onMatchAgainClick();
                }
                bottomSheetDialog.dismiss();
            });
            binding.cancelForPk.setOnClickListener(view -> bottomSheetDialog.dismiss());
        } else {
            // Audience section
            try {
                LiveStreamPkEndRoot.Winner winner = null;
                if (jsonObject != null && jsonObject.has("winner")) {
                    winner = new Gson().fromJson(jsonObject.getString("winner"), LiveStreamPkEndRoot.Winner.class);
                }
                if (winner != null) {
                    binding.topLytForPkAudience.setVisibility(View.VISIBLE);
                    binding.pkResultMainBg.setBackgroundResource(R.drawable.audienceforpkmainbg);

                    if (winnerStatus == 0) {
                        binding.ohhhText.setText(R.string.ohh);
                        binding.winnerText.setText(R.string.it_s_a_tie);
                        binding.winnerHostNameForAudience.setVisibility(View.GONE);
                        binding.winnerHostImageForAudience.setVisibility(View.GONE);
                        binding.cancelForPk.setVisibility(View.VISIBLE);
                    } else {
                        binding.winnerHostNameForAudience.setVisibility(View.VISIBLE);
                        binding.winnerHostImageForAudience.setVisibility(View.VISIBLE);
                        Glide.with(context)
                                .load(winner.getImage())
                                .circleCrop()
                                .placeholder(R.drawable.fiveplaceholderround)
                                .into(binding.winnerHostImageForAudience);
                        binding.winnerHostNameForAudience.setText(winner.getName());
                    }
                }
            } catch (JSONException e) {
                Log.e(TAG, "Error parsing winner JSON", e);
            } catch (Exception e) {
                Log.e(TAG, "Error in audience winner handling", e);
            }
        }

        Log.d(TAG, "PkResultBottomSheet: dialog showing state = " + bottomSheetDialog.isShowing());
        return bottomSheetDialog;
    }

    public void showDialog() {
        if (bottomSheetDialog != null && !bottomSheetDialog.isShowing()) {
            try {
                bottomSheetDialog.show();
            } catch (Exception e) {
                Log.e(TAG, "showDialog: Exception while showing dialog", e);
            }
        }
    }

    public void setPoints(int localPoint, int remotePoint, @NonNull BottomsheetPkResultBinding binding) {
        if (localPoint < 0 || remotePoint < 0) {
            Log.w(TAG, "setPoints: Points are negative, not updating UI.");
            return;
        }
        int localWeight;
        int remoteWeight;
        if (localPoint == 0 && remotePoint == 0) {
            localWeight = 1;
            remoteWeight = 1;
        } else if (localPoint == 0) {
            localWeight = 10;
            remoteWeight = 90;
        } else if (remotePoint == 0) {
            localWeight = 90;
            remoteWeight = 10;
        } else {
            localWeight = localPoint;
            remoteWeight = remotePoint;
        }
        setWeight(binding.pkProgressLeftText, localWeight);
        setWeight(binding.pkProgressRightText, remoteWeight);
    }

    public void setWeight(@NonNull LinearLayout layout, int weight) {
        try {
            LinearLayout.LayoutParams params = (LinearLayout.LayoutParams) layout.getLayoutParams();
            params.weight = weight;
            layout.setLayoutParams(params);
        } catch (Exception e) {
            Log.e(TAG, "setWeight: Failed to set layout weight", e);
        }
    }

    public interface OnPkResultClickLister {
        void onMatchAgainClick();
    }
}


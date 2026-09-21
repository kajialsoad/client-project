package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.util.Log;
import android.view.LayoutInflater;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetAudioroomChangepasscodeBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.live.utils.RoomPasscodeHelper;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetAudioRoomChangePasscode {

    private static final String TAG = "BottomSheetAudioRoomChangePasscode";
    private final BottomSheetDialog bottomSheetDialog;
    OnRoomPasscodeSubmittedListener listener;
    SessionManager sessionManager;
    private boolean submitted;


    public BottomSheetAudioRoomChangePasscode(Context context, PkAudioLiveUserRoot.UsersItem liveUser, OnRoomPasscodeSubmittedListener listener) {
        this(context, liveUser, listener, null);
    }

    public BottomSheetAudioRoomChangePasscode(Context context, PkAudioLiveUserRoot.UsersItem liveUser,
                                              OnRoomPasscodeSubmittedListener listener, Runnable onCancel) {
        this.listener = listener;
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
        });

        BottomSheetAudioroomChangepasscodeBinding audioRoomPasscodeBinding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottom_sheet_audioroom_changepasscode, null, false);
        bottomSheetDialog.setContentView(audioRoomPasscodeBinding.getRoot());
        sessionManager = new SessionManager(context);
        bottomSheetDialog.setOnDismissListener(dialog -> {
            if (!submitted && onCancel != null) {
                onCancel.run();
            }
        });
        bottomSheetDialog.show();

        audioRoomPasscodeBinding.tvSubmit.setOnClickListener(v -> {

            String roomPasscode = audioRoomPasscodeBinding.etPasscode.getText().toString();

            if (roomPasscode.isEmpty()) {
                Toast.makeText(context, context.getString(R.string.passcode_empty_error), Toast.LENGTH_SHORT).show();
                return;
            }

            Call<RestResponse> call = RetrofitBuilder.create().updatePasscode(roomPasscode, liveUser.getLiveUserId());
            call.enqueue(new Callback<>() {
                @Override
                public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        if (response.body().isStatus()) {
                            submitted = true;
                            int code = Integer.parseInt(roomPasscode);
                            liveUser.setPrivateCode(code);
                            RoomPasscodeHelper.broadcastPrivateCode(liveUser, code);
                            listener.OnRoomPasscodeSubmitted(roomPasscode);
                            Toast.makeText(context, context.getString(R.string.room_passcode_changed), Toast.LENGTH_SHORT).show();
                            Log.d(TAG, "Passcode updated successfully.");
                        } else {
                            Log.w(TAG, "Failed to update passcode: " + response.body().getMessage());
                            Toast.makeText(context, context.getString(R.string.failed_to_update_passcode), Toast.LENGTH_SHORT).show();
                        }
                    } else {
                        Log.w(TAG, "Unsuccessful response or no body returned. Code: " + response.code());
                        Toast.makeText(context, context.getString(R.string.failed_to_update_passcode), Toast.LENGTH_SHORT).show();
                    }
                    bottomSheetDialog.dismiss();
                }

                @Override
                public void onFailure(Call<RestResponse> call, Throwable t) {
                    Log.e(TAG, "Error updating passcode", t);
                    Toast.makeText(context, context.getString(R.string.something_went_wrong_text), Toast.LENGTH_SHORT).show();
                    bottomSheetDialog.dismiss();
                }
            });
            bottomSheetDialog.dismiss();

        });

        audioRoomPasscodeBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

    }

    public interface OnRoomPasscodeSubmittedListener {
        void OnRoomPasscodeSubmitted(String RoomPassCode);
    }
}

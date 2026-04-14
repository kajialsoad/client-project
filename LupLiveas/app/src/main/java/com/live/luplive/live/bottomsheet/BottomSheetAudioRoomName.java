package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.view.LayoutInflater;
import android.widget.Toast;

import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.databinding.BottomsheetAudioroomNameBinding;
import com.live.luplive.live.model.PkAudioLiveUserRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.socket.MySocketManager;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import org.json.JSONException;
import org.json.JSONObject;

public class BottomSheetAudioRoomName {

    private final BottomSheetDialog bottomSheetDialog;

    public BottomSheetAudioRoomName(Context context, PkAudioLiveUserRoot.UsersItem liveUser, OnRoomNameSubmittedListener listener) {
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        BottomsheetAudioroomNameBinding audioRoomNameBinding = DataBindingUtil.inflate(LayoutInflater.from(context), R.layout.bottomsheet_audioroom_name, null, false);
        bottomSheetDialog.setContentView(audioRoomNameBinding.getRoot());
        bottomSheetDialog.show();

        audioRoomNameBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());
        audioRoomNameBinding.etName.setText(liveUser.getRoomName());

        audioRoomNameBinding.tvSubmit.setOnClickListener(v -> {
            String roomName = audioRoomNameBinding.etName.getText().toString();
            listener.onRoomNameSubmitted(roomName);

            if (roomName.isEmpty()) {
                Toast.makeText(context, R.string.please_enter_room_name, Toast.LENGTH_SHORT).show();
            } else {
                try {
                    JSONObject jsonObject = new JSONObject();
                    jsonObject.put("liveStreamingId", liveUser.getLiveStreamingId());
                    jsonObject.put("roomName", roomName);
                    MySocketManager.getInstance().getSocket().emit(Const.EVENT_ROOM_NAME, jsonObject);

                } catch (JSONException e) {
                    e.printStackTrace();
                }
            }
            bottomSheetDialog.dismiss();
        });
    }

    public interface OnRoomNameSubmittedListener {
        void onRoomNameSubmitted(String roomName);
    }

}

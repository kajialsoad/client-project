package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;

import androidx.databinding.DataBindingUtil;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.databinding.BottomSheetViewersOnlineBinding;
import com.live.luplive.live.adapter.AudioUsersAdapter;
import com.google.android.material.bottomsheet.BottomSheetDialog;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.ArrayList;
import java.util.List;

public class BottomSheetViewersUsers {

    public AudioUsersAdapter liveViewUserAdapter = new AudioUsersAdapter();
    BottomSheetDialog bottomSheetDialog;
    Context context;

    public BottomSheetViewersUsers(Context context, JSONArray list, OnClickListener onClickListener) {
        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        this.context = context;

        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        BottomSheetViewersOnlineBinding sheetDialogBinding = DataBindingUtil.inflate(
                LayoutInflater.from(context), R.layout.bottom_sheet_viewers_online, null, false);

        bottomSheetDialog.setContentView(sheetDialogBinding.getRoot());
        bottomSheetDialog.show();

        sheetDialogBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

        List<JSONObject> owners = new ArrayList<>();
        List<JSONObject> admins = new ArrayList<>();
        List<JSONObject> members = new ArrayList<>();

        if (list != null) {
            for (int i = 0; i < list.length(); i++) {
                JSONObject user = list.optJSONObject(i);
                if (user == null) {
                    continue;
                }
                if (user.optBoolean("isHost")) {
                    owners.add(user);
                } else if (user.optBoolean("isAdmin")) {
                    admins.add(user);
                } else {
                    members.add(user);
                }
            }
        }

        int total = owners.size() + admins.size() + members.size();
        sheetDialogBinding.tvViewerCount.setText(String.valueOf(total));

        AudioUsersAdapter.OnLiveUserAdapterClickListener clickListener = userDummy -> {
            onClickListener.OnItemClick(userDummy);
            bottomSheetDialog.dismiss();
        };

        bindSection(sheetDialogBinding.llOwnerSection, sheetDialogBinding.rvOwnerUsers, owners, clickListener);
        bindSection(sheetDialogBinding.llAdminSection, sheetDialogBinding.rvAdminUsers, admins, clickListener);
        sheetDialogBinding.tvAdminHeader.setText("ADMIN (" + admins.size() + ")");
        bindSection(sheetDialogBinding.llMemberSection, sheetDialogBinding.rvMemberUsers, members, clickListener);
        sheetDialogBinding.tvMemberHeader.setText("MEMBER (" + members.size() + ")");

        boolean empty = total == 0;
        sheetDialogBinding.tvEmptyState.setVisibility(empty ? View.VISIBLE : View.GONE);

        // Keep hidden adapter in sync for any leftover callers.
        liveViewUserAdapter.setOnLiveUserAdapterClickListener(clickListener);
        liveViewUserAdapter.submitList(new ArrayList<>(listToJavaList(list)));
        sheetDialogBinding.rvViewUsers.setAdapter(liveViewUserAdapter);
    }

    private void bindSection(View section,
                             RecyclerView recyclerView,
                             List<JSONObject> users,
                             AudioUsersAdapter.OnLiveUserAdapterClickListener clickListener) {
        if (section == null || recyclerView == null) {
            return;
        }
        if (users == null || users.isEmpty()) {
            section.setVisibility(View.GONE);
            return;
        }
        section.setVisibility(View.VISIBLE);
        AudioUsersAdapter adapter = new AudioUsersAdapter();
        recyclerView.setAdapter(adapter);
        adapter.setOnLiveUserAdapterClickListener(clickListener);
        adapter.submitList(users);
    }

    private List<JSONObject> listToJavaList(JSONArray list) {
        List<JSONObject> userList = new ArrayList<>();
        if (list == null) {
            return userList;
        }
        for (int i = 0; i < list.length(); i++) {
            JSONObject user = list.optJSONObject(i);
            if (user != null) {
                userList.add(user);
            }
        }
        return userList;
    }

    public interface OnClickListener {
        void OnItemClick(JSONObject userDummy);
    }

}

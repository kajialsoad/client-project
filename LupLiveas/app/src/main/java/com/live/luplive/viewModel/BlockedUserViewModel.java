package com.live.luplive.viewModel;

import android.util.Log;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

import com.live.luplive.modelclass.BlockedUserListRoot;
import com.live.luplive.retrofit.RetrofitBuilder;

import java.util.Collections;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BlockedUserViewModel extends ViewModel {

    private final MutableLiveData<List<BlockedUserListRoot.BlockedUsersItem>> blockedUsers = new MutableLiveData<>();
    private final MutableLiveData<Boolean> isLoading = new MutableLiveData<>(false);
    private final MutableLiveData<String> error = new MutableLiveData<>();

    public LiveData<List<BlockedUserListRoot.BlockedUsersItem>> getBlockedUsers() {
        return blockedUsers;
    }

    public LiveData<Boolean> isLoading() {
        return isLoading;
    }

    public LiveData<String> getError() {
        return error;
    }

    public void fetchBlockedUsers(String userId) {
        isLoading.setValue(true);

        RetrofitBuilder.create().getBlockUser(userId).enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<BlockedUserListRoot> call, Response<BlockedUserListRoot> response) {
                isLoading.setValue(false);

                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    List<BlockedUserListRoot.BlockedUsersItem> users = response.body().getBlockedUsers();
                    if (users == null) {
                        users = Collections.emptyList();
                    }
                    blockedUsers.setValue(users);
                    Log.d("ViewModel", "Fetched " + users.size() + " blocked users.");
                } else {
                    blockedUsers.setValue(Collections.emptyList());
                    Log.w("ViewModel", "API error: " + response.code());
                }
            }

            @Override
            public void onFailure(Call<BlockedUserListRoot> call, Throwable t) {
                isLoading.setValue(false);
                blockedUsers.setValue(Collections.emptyList());
                error.setValue("Unable to load blocked users.");
                Log.e("ViewModel", "Network failure while fetching blocked users", t);
            }
        });
    }
}
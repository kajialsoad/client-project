package com.live.luplive.guestuser.model;

import android.util.Log;

import androidx.databinding.ObservableBoolean;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

import com.live.luplive.SessionManager;
import com.live.luplive.guestuser.adapter.SearchUserAdapter;
import com.live.luplive.modelclass.GuestProfileRoot;
import com.live.luplive.modelclass.GuestUsersListRoot;
import com.live.luplive.retrofit.Const;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.gson.JsonObject;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SearchViewModel extends ViewModel {

    public SearchUserAdapter searchUserAdapter = new SearchUserAdapter();
    public ObservableBoolean isFirstTimeLoading = new ObservableBoolean(false);
    public ObservableBoolean noData = new ObservableBoolean(false);
    public MutableLiveData<Boolean> isLoadCompleted = new MutableLiveData<>();
    public String keyword = "";
    private int start = 0;
    private List<GuestProfileRoot.User> allUsers = new ArrayList<>();
    private Call<GuestUsersListRoot> call;

    private final SessionManager sessionManager;

    public SearchViewModel(SessionManager sessionManager) {
        this.sessionManager = sessionManager;
    }
    public void searchUser(boolean isLoadMore) {
        if (isLoadMore) {
            start += Const.LIMIT;
        } else {
            start = 0;
            allUsers.clear();
            isFirstTimeLoading.set(true);
        }

        String userId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        JsonObject jsonObject = new JsonObject();
        jsonObject.addProperty("userId", userId);
        jsonObject.addProperty("value", keyword);
        jsonObject.addProperty("start", start);
        jsonObject.addProperty("limit", Const.LIMIT);

        if (call != null) call.cancel();

        noData.set(false);
        call = RetrofitBuilder.create().searchUser(jsonObject);
        call.enqueue(new Callback<>() {
            @Override
            public void onResponse(Call<GuestUsersListRoot> call, Response<GuestUsersListRoot> response) {
                isLoadCompleted.postValue(true);

                if (response.isSuccessful() && response.body() != null) {
                    GuestUsersListRoot result = response.body();
                    List<GuestProfileRoot.User> users = result.getUser();

                    if (result.isStatus() && users != null && !users.isEmpty()) {
                        allUsers.addAll(users);
                        searchUserAdapter.submitList(new ArrayList<>(allUsers));
                        noData.set(false);
                    } else if (start == 0) {
                        noData.set(true);
                        searchUserAdapter.submitList(new ArrayList<>());

                        Log.d("SearchUser", "No users found for keyword: " + keyword);
                    }
                } else if (start == 0) {
                    noData.set(true);
                    searchUserAdapter.submitList(new ArrayList<>());
                }

                isLoadCompleted.postValue(true);
            }

            @Override
            public void onFailure(Call<GuestUsersListRoot> call, Throwable t) {
                isLoadCompleted.postValue(true);
                Log.e("SearchUser", "Search failed: " + t.getLocalizedMessage(), t);
                if (start == 0) {
                    noData.set(true);
                    searchUserAdapter.submitList(new ArrayList<>());
                }
            }
        });
    }
}



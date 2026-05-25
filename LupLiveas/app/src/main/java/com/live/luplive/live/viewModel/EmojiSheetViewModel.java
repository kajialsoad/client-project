package com.live.luplive.live.viewModel;

import android.content.Context;
import android.util.Log;

import androidx.databinding.ObservableBoolean;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

import com.live.luplive.SessionManager;
import com.live.luplive.live.adapter.UserListAdapter;
import com.live.luplive.live.model.GiftCategoryRoot;
import com.live.luplive.live.model.GiftRoot;
import com.live.luplive.live.utils.UserSelectableClass;
import com.live.luplive.retrofit.RetrofitBuilder;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

import java.util.ArrayList;
import java.util.List;

public class EmojiSheetViewModel extends ViewModel {
    private static final String TAG = "EmojiSheetViewModel";

    public MutableLiveData<GiftRoot.GiftItem> selectedGift = new MutableLiveData<>();
    public MutableLiveData<GiftRoot.GiftItem> finalGift = new MutableLiveData<>();
    public MutableLiveData<Double> localUserCoin = new MutableLiveData<>();
    public MutableLiveData<Boolean> giftCategoryGot = new MutableLiveData<>();
    public ObservableBoolean isLoading = new ObservableBoolean();
    public ObservableBoolean noData = new ObservableBoolean(false);
    public UserListAdapter userListAdapter;
    public List<UserSelectableClass> users = new ArrayList<>();
    private Context context;

    public MutableLiveData<List<GiftCategoryRoot.CategoryItem>> categoryItemMutableLiveData = new MutableLiveData<>();
    private SessionManager sessionManager;

    public void initEmojiSheet(Context context) {
        this.context = context.getApplicationContext();
        sessionManager = new SessionManager(this.context);
        if (userListAdapter == null) {
            userListAdapter = new UserListAdapter(this.context, userSelectableClass -> {
                // handle click if needed (or leave empty, handled in Fragment)
            });
        }
    }

    public void setUsers(List<UserSelectableClass> userList) {
        this.users = userList != null ? new ArrayList<>(userList) : new ArrayList<>();
        updateAdapterUserList();
    }

    public void updateAdapterUserList() {
        if (sessionManager != null && userListAdapter != null && users != null) {
            List<UserSelectableClass> filtered = userListAdapter.filterOutSessionUser(users);
            userListAdapter.submitList(filtered);
        }
    }

    public void getGiftCategory() {
        isLoading.set(true);
        if (!sessionManager.getGiftCategoriesList().isEmpty()) {
            categoryItemMutableLiveData.setValue(sessionManager.getGiftCategoriesList());
            giftCategoryGot.setValue(true);
        } else {
            noData.set(true);
            giftCategoryGot.setValue(false);
        }

        RetrofitBuilder.create().getGiftCatalog().enqueue(new Callback<GiftCategoryRoot>() {
            @Override
            public void onResponse(Call<GiftCategoryRoot> call, Response<GiftCategoryRoot> response) {
                isLoading.set(false);
                if (!response.isSuccessful() || response.body() == null) {
                    Log.w(TAG, "getGiftCategory: failed with code " + response.code());
                    return;
                }

                GiftCategoryRoot giftCategoryRoot = response.body();
                List<GiftCategoryRoot.CategoryItem> categoryItems = giftCategoryRoot.getResolvedCategoryItems();
                if (!giftCategoryRoot.isStatus() || categoryItems == null || categoryItems.isEmpty()) {
                    noData.set(true);
                    giftCategoryGot.setValue(false);
                    return;
                }

                sessionManager.saveGiftCategories(categoryItems);
                for (GiftCategoryRoot.CategoryItem categoryItem : categoryItems) {
                    if (categoryItem == null || categoryItem.getId() == null) continue;
                    List<GiftRoot.GiftItem> gifts = categoryItem.getGift() != null ? categoryItem.getGift() : new ArrayList<>();
                    sessionManager.saveGiftsList(categoryItem.getId(), gifts);
                }

                noData.set(false);
                categoryItemMutableLiveData.setValue(categoryItems);
                giftCategoryGot.setValue(true);
            }

            @Override
            public void onFailure(Call<GiftCategoryRoot> call, Throwable t) {
                isLoading.set(false);
                Log.e(TAG, "getGiftCategory: network error", t);
            }
        });
    }

}

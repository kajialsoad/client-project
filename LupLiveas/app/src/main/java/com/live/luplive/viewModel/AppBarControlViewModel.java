package com.live.luplive.viewModel;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

public class AppBarControlViewModel extends ViewModel {
    private final MutableLiveData<Boolean> expandEvent = new MutableLiveData<>();
    private final MutableLiveData<String> homeCategory = new MutableLiveData<>("All");

    public LiveData<Boolean> expandEvents() {
        return expandEvent;
    }

    public LiveData<String> homeCategory() {
        return homeCategory;
    }

    public void setHomeCategory(String type) {
        homeCategory.setValue(type);
    }

    public void requestExpand() {
        expandEvent.setValue(true);
    }

    public void requestCollapse() {
        expandEvent.setValue(false);
    }
}

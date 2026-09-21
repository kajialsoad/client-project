package com.live.luplive.viewModel;

import androidx.lifecycle.LiveData;
import androidx.lifecycle.MutableLiveData;
import androidx.lifecycle.ViewModel;

public class AppBarControlViewModel extends ViewModel {
    private final MutableLiveData<Boolean> expandEvent = new MutableLiveData<>();
    private final MutableLiveData<String> homeCategory = new MutableLiveData<>("AudioLive");
    private final MutableLiveData<Boolean> isGridMode = new MutableLiveData<>(true);

    public LiveData<Boolean> expandEvents() {
        return expandEvent;
    }

    public LiveData<String> homeCategory() {
        return homeCategory;
    }

    public LiveData<Boolean> isGridMode() {
        return isGridMode;
    }

    public void setHomeCategory(String type) {
        homeCategory.setValue(type);
    }

    public void setGridMode(boolean isGrid) {
        isGridMode.setValue(isGrid);
    }

    public void toggleGridMode() {
        Boolean current = isGridMode.getValue();
        isGridMode.setValue(current == null || !current);
    }

    public void requestExpand() {
        expandEvent.setValue(true);
    }

    public void requestCollapse() {
        expandEvent.setValue(false);
    }
}

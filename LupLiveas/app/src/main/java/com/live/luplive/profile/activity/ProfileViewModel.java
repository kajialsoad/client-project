package com.live.luplive.profile.activity;

import androidx.databinding.ObservableBoolean;
import androidx.lifecycle.ViewModel;

public class ProfileViewModel extends ViewModel {
    public final ObservableBoolean isLoading = new ObservableBoolean(true);

    public ProfileViewModel() {
    }

    public ObservableBoolean getIsLoading() {
        return isLoading;
    }
}

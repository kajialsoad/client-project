package com.live.luplive.fragments

import androidx.databinding.ObservableBoolean
import androidx.lifecycle.ViewModel

class LiveFragmentViewModel : ViewModel() {
    val isLoading = ObservableBoolean(true)
}

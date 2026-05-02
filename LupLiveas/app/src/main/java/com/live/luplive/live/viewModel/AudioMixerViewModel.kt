package com.live.luplive.live.viewModel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import com.live.luplive.live.model.MusicModel

class AudioMixerViewModel : ViewModel() {

    private val _micVolume = MutableLiveData(80)
    val micVolume: LiveData<Int> = _micVolume

    private val _musicVolume = MutableLiveData(100)
    val musicVolume: LiveData<Int> = _musicVolume

    // Pitch range: -4 to +4 (steps)
    private val _pitchLevel = MutableLiveData(0)
    val pitchLevel: LiveData<Int> = _pitchLevel

    private val _selectedEffect = MutableLiveData<String?>(null)
    val selectedEffect: LiveData<String?> = _selectedEffect

    private val _currentTrack = MutableLiveData<MusicModel?>(null)
    val currentTrack: LiveData<MusicModel?> = _currentTrack

    private val _isPlaying = MutableLiveData(false)
    val isPlaying: LiveData<Boolean> = _isPlaying

    private val _isIntelligentAudioEnabled = MutableLiveData(false)
    val isIntelligentAudioEnabled: LiveData<Boolean> = _isIntelligentAudioEnabled

    fun setMicVolume(volume: Int) { _micVolume.value = volume.coerceIn(0, 100) }
    fun setMusicVolume(volume: Int) { _musicVolume.value = volume.coerceIn(0, 100) }

    fun increasePitch() {
        val current = _pitchLevel.value ?: 0
        if (current < 4) _pitchLevel.value = current + 1
    }

    fun decreasePitch() {
        val current = _pitchLevel.value ?: 0
        if (current > -4) _pitchLevel.value = current - 1
    }

    fun selectEffect(effect: String?) {
        // Tapping the same effect deselects it
        _selectedEffect.value = if (_selectedEffect.value == effect) null else effect
    }

    fun setCurrentTrack(track: MusicModel?) { _currentTrack.value = track }
    fun setPlaying(playing: Boolean) { _isPlaying.value = playing }
    fun togglePlaying() { _isPlaying.value = !(_isPlaying.value ?: false) }
    fun setIntelligentAudio(enabled: Boolean) { _isIntelligentAudioEnabled.value = enabled }
}

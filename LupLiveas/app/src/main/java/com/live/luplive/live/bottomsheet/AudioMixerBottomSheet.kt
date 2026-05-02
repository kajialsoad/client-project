package com.live.luplive.live.bottomsheet

import android.Manifest
import android.animation.ObjectAnimator
import android.content.pm.PackageManager
import android.content.res.ColorStateList
import android.graphics.Color
import android.os.Build
import android.os.Bundle
import android.provider.MediaStore
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.view.animation.LinearInterpolator
import android.widget.*
import androidx.core.app.ActivityCompat
import androidx.core.content.ContextCompat
import androidx.fragment.app.activityViewModels
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import com.google.android.material.bottomsheet.BottomSheetBehavior
import com.google.android.material.bottomsheet.BottomSheetDialog
import com.google.android.material.bottomsheet.BottomSheetDialogFragment
import com.live.luplive.R
import com.live.luplive.live.adapter.MusicEffectAdapter
import com.live.luplive.live.adapter.MusicPlaylistAdapter
import com.live.luplive.live.model.MusicModel
import com.live.luplive.live.viewModel.AudioMixerViewModel

// ── Java-interoperable SAM interfaces ───────────────────────────────────────
fun interface OnTrackActionListener  { fun onAction(music: MusicModel?) }
fun interface OnVolumeChangedListener { fun onChanged(volume: Int) }
fun interface OnEffectPickedListener  { fun onPicked(effectName: String?) }
fun interface OnSimpleActionListener   { fun onAction() }
fun interface OnSeekListener           { fun onSeek(progress: Int) }
fun interface OnToggleListener         { fun onToggled(enabled: Boolean) }
fun interface OnPitchChangedListener   { fun onChanged(pitch: Int) }

class AudioMixerBottomSheet : BottomSheetDialogFragment() {

    private val viewModel: AudioMixerViewModel by activityViewModels()

    fun interface OnMusicPickedListener { fun onPicked(music: MusicModel) }
    
    var onPlayPauseClicked: OnTrackActionListener? = null
    var onPlayNextClicked: OnSimpleActionListener? = null
    var onPlayPreviousClicked: OnSimpleActionListener? = null
    var onAddMusicClicked: OnSimpleActionListener? = null
    var onSeekToRequested: OnSeekListener? = null
    var onMusicPicked: OnMusicPickedListener? = null
    
    var onMicVolumeChanged: OnVolumeChangedListener? = null
    var onMusicVolumeChanged: OnVolumeChangedListener? = null
    var onEffectSelected: OnEffectPickedListener? = null
    var onIntelligentAudioToggled: OnToggleListener? = null
    var onPitchChanged: OnPitchChangedListener? = null
    var musicList: List<MusicModel> = emptyList()

    private lateinit var playlistAdapter: MusicPlaylistAdapter
    private lateinit var effectAdapter: MusicEffectAdapter

    // ViewFlipper views
    private lateinit var viewFlipper: ViewFlipper
    private lateinit var btnToggleView: ImageView
    private lateinit var btnPlaylistClose: ImageView
    private lateinit var btnMixerClose2: ImageView
    private lateinit var btnGoToAddMusic: View
    private lateinit var btnAddMusicBack: View
    private lateinit var btnDoneAddMusic: View
    
    private lateinit var sbMicVolume: SeekBar
    private lateinit var sbMusicVolume: SeekBar
    private lateinit var tvMicVolumeValue: TextView
    private lateinit var tvMusicVolumeValue: TextView
    private lateinit var btnPitchMinus: View
    private lateinit var btnPitchPlus: View
    private lateinit var switchIntelligent: Switch
    private lateinit var rvEffects: RecyclerView
    private lateinit var rvPlaylist: RecyclerView
    private lateinit var rvLocalMusic: RecyclerView
    private lateinit var tvPlaylistEmpty: TextView
    private lateinit var tvLocalMusicEmpty: TextView
    private lateinit var etMusicSearch: android.widget.EditText

    private val MUSIC_PERMISSION_REQUEST_CODE = 1001
    
    private lateinit var btnPlayPause: ImageView
    private lateinit var btnPrevious: ImageView
    private lateinit var btnNext: ImageView
    
    private lateinit var tvCurrentTrack: TextView
    private lateinit var sbProgress: SeekBar
    private lateinit var tvCurrentTime: TextView
    private lateinit var tvTotalTime: TextView
    private lateinit var ivDisk: ImageView
    private lateinit var llNowPlayingBar: View
    private lateinit var llPitchBars: LinearLayout

    private lateinit var localMusicAdapter: com.live.luplive.live.adapter.MusicAdapter
    private var allLocalMusic: List<MusicModel> = emptyList()

    private var diskAnimator: ObjectAnimator? = null
    private var currentViewIndex = 0 // 0: Playlist, 1: Mixer, 2: AddMusic

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?, savedInstanceState: Bundle?
    ): View = inflater.inflate(R.layout.fragment_audio_mixer, container, false)

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        bindViews(view)
        setupBottomSheet()
        setupAnimations()
        setupRecyclerViews()
        setupListeners()
        observeViewModel()
    }

    private fun bindViews(view: View) {
        viewFlipper        = view.findViewById(R.id.viewFlipper)
        btnToggleView      = view.findViewById(R.id.btnMixerToggleView)
        btnPlaylistClose   = view.findViewById(R.id.btnPlaylistClose)
        btnMixerClose2     = view.findViewById(R.id.btnMixerClose2)
        btnGoToAddMusic    = view.findViewById(R.id.btnGoToAddMusic)
        btnAddMusicBack    = view.findViewById(R.id.btnAddMusicBack)
        btnDoneAddMusic    = view.findViewById(R.id.btnDoneAddMusic)

        sbMicVolume        = view.findViewById(R.id.sbMicVolume)
        sbMusicVolume      = view.findViewById(R.id.sbMusicVolume)
        tvMicVolumeValue   = view.findViewById(R.id.tvMicVolumeValue)
        tvMusicVolumeValue = view.findViewById(R.id.tvMusicVolumeValue)
        btnPitchMinus      = view.findViewById(R.id.btnPitchMinus)
        btnPitchPlus       = view.findViewById(R.id.btnPitchPlus)
        switchIntelligent  = view.findViewById(R.id.switchIntelligentAudio)
        rvEffects          = view.findViewById(R.id.rvMusicEffects)
        rvPlaylist         = view.findViewById(R.id.rvPlaylist)
        rvLocalMusic       = view.findViewById(R.id.rvLocalMusic)
        tvPlaylistEmpty    = view.findViewById(R.id.tvPlaylistEmpty)
        tvLocalMusicEmpty  = view.findViewById(R.id.tvLocalMusicEmpty)
        etMusicSearch      = view.findViewById(R.id.etMusicSearch)
        
        btnPlayPause       = view.findViewById(R.id.btnMixerPlayPause)
        btnPrevious        = view.findViewById(R.id.btnMixerPrevious)
        btnNext            = view.findViewById(R.id.btnMixerNext)
        
        tvCurrentTrack     = view.findViewById(R.id.tvMixerTrackName)
        sbProgress         = view.findViewById(R.id.sbMixerProgress)
        tvCurrentTime      = view.findViewById(R.id.tvMixerCurrentTime)
        tvTotalTime        = view.findViewById(R.id.tvMixerTotalTime)
        ivDisk             = view.findViewById(R.id.ivMixerDisk)
        llNowPlayingBar    = view.findViewById(R.id.llMixerNowPlaying)
        llPitchBars        = view.findViewById(R.id.llPitchBars)
    }

    private fun setupBottomSheet() {
        (dialog as? BottomSheetDialog)?.behavior?.apply {
            state = BottomSheetBehavior.STATE_EXPANDED
            skipCollapsed = true
            peekHeight = BottomSheetBehavior.PEEK_HEIGHT_AUTO
        }
    }

    private fun setupAnimations() {
        diskAnimator = ObjectAnimator.ofFloat(ivDisk, "rotation", 0f, 360f).apply {
            duration = 3000
            repeatCount = ObjectAnimator.INFINITE
            interpolator = LinearInterpolator()
        }
    }

    private fun setupRecyclerViews() {
        effectAdapter = MusicEffectAdapter { effect ->
            viewModel.selectEffect(effect?.name)
            onEffectSelected?.onPicked(effect?.name)
        }
        rvEffects.layoutManager = LinearLayoutManager(context, LinearLayoutManager.HORIZONTAL, false)
        rvEffects.adapter = effectAdapter

        playlistAdapter = MusicPlaylistAdapter { track ->
            viewModel.setCurrentTrack(track)
            onPlayPauseClicked?.onAction(track)
        }
        rvPlaylist.layoutManager = LinearLayoutManager(context)
        rvPlaylist.adapter = playlistAdapter

        localMusicAdapter = com.live.luplive.live.adapter.MusicAdapter { music, pos ->
            music?.let {
                // Toggle added state locally to update the UI
                it.isAdded = !it.isAdded
                // When clicked, add/remove from activity's music list
                onMusicPicked?.onPicked(it)
            }
        }
        rvLocalMusic.layoutManager = LinearLayoutManager(context)
        rvLocalMusic.adapter = localMusicAdapter
        
        updatePlaylistUI()
    }

    private fun setupListeners() {
        btnPlaylistClose.setOnClickListener { dismiss() }
        btnMixerClose2.setOnClickListener { dismiss() }
        
        btnGoToAddMusic.setOnClickListener {
            animateButton(it)
            switchToView(2)
            checkAndLoadLocalMusic()
        }

        btnAddMusicBack.setOnClickListener { switchToView(0) }
        btnDoneAddMusic.setOnClickListener { 
            switchToView(0)
        }

        etMusicSearch.addTextChangedListener(object : android.text.TextWatcher {
            override fun afterTextChanged(s: android.text.Editable?) { localMusicAdapter.filter(s.toString()) }
            override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
            override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {}
        })

        btnToggleView.setOnClickListener {
            animateButton(it)
            if (currentViewIndex == 1) {
                switchToView(0)
            } else {
                switchToView(1)
            }
        }

        sbMicVolume.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(s: SeekBar?, p: Int, f: Boolean) {
                tvMicVolumeValue.text = p.toString()
                onMicVolumeChanged?.onChanged(p)
                viewModel.setMicVolume(p)
            }
            override fun onStartTrackingTouch(s: SeekBar?) {}
            override fun onStopTrackingTouch(s: SeekBar?) {}
        })

        sbMusicVolume.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(s: SeekBar?, p: Int, f: Boolean) {
                tvMusicVolumeValue.text = p.toString()
                onMusicVolumeChanged?.onChanged(p)
                viewModel.setMusicVolume(p)
            }
            override fun onStartTrackingTouch(s: SeekBar?) {}
            override fun onStopTrackingTouch(s: SeekBar?) {}
        })

        switchIntelligent.setOnCheckedChangeListener { _, isChecked ->
            viewModel.setIntelligentAudio(isChecked)
            onIntelligentAudioToggled?.onToggled(isChecked)
        }

        btnPitchPlus.setOnClickListener {
            animateButton(it)
            viewModel.increasePitch()
            onPitchChanged?.onChanged(viewModel.pitchLevel.value ?: 0)
        }

        btnPitchMinus.setOnClickListener {
            animateButton(it)
            viewModel.decreasePitch()
            onPitchChanged?.onChanged(viewModel.pitchLevel.value ?: 0)
        }

        btnPlayPause.setOnClickListener { 
            animateButton(it)
            viewModel.togglePlaying()
            val current = viewModel.currentTrack.value
            if (current != null) {
                onPlayPauseClicked?.onAction(current)
            }
        }

        btnNext.setOnClickListener { animateButton(it); onPlayNextClicked?.onAction() }
        btnPrevious.setOnClickListener { animateButton(it); onPlayPreviousClicked?.onAction() }

        sbProgress.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
            override fun onProgressChanged(s: SeekBar?, p: Int, fromUser: Boolean) {
                if (fromUser) onSeekToRequested?.onSeek(p)
            }
            override fun onStartTrackingTouch(s: SeekBar?) {}
            override fun onStopTrackingTouch(s: SeekBar?) {}
        })
    }

    private fun updatePlaylistUI() {
        if (musicList.isEmpty()) {
            rvPlaylist.visibility = View.GONE
            tvPlaylistEmpty.visibility = View.VISIBLE
        } else {
            rvPlaylist.visibility = View.VISIBLE
            tvPlaylistEmpty.visibility = View.GONE
            playlistAdapter.submitList(ArrayList(musicList))
        }
    }


    private fun observeViewModel() {
        viewModel.micVolume.observe(viewLifecycleOwner) { vol ->
            sbMicVolume.progress = vol
            tvMicVolumeValue.text = "$vol"
        }
        viewModel.musicVolume.observe(viewLifecycleOwner) { vol ->
            sbMusicVolume.progress = vol
            tvMusicVolumeValue.text = "$vol"
        }
        viewModel.pitchLevel.observe(viewLifecycleOwner) { pitch ->
            updatePitchUI(pitch)
        }
        viewModel.selectedEffect.observe(viewLifecycleOwner) { effect ->
            effectAdapter.setSelectedEffect(effect)
        }
        viewModel.currentTrack.observe(viewLifecycleOwner) { track ->
            if (track != null) {
                llNowPlayingBar.visibility = View.VISIBLE
                tvCurrentTrack.text = track.getName()
                tvTotalTime.text = track.getDuration()
                playlistAdapter.setActiveTrack(track.getId())
            } else {
                llNowPlayingBar.visibility = View.GONE
                playlistAdapter.setActiveTrack(null)
                tvCurrentTrack.text = "No track playing"
                tvTotalTime.text = "00:00"
                tvCurrentTime.text = "00:00"
                sbProgress.progress = 0
            }
        }
        viewModel.isPlaying.observe(viewLifecycleOwner) { playing ->
            btnPlayPause.setImageResource(
                if (playing) R.drawable.ic_pause else R.drawable.ic_play
            )
            if (playing) {
                if (diskAnimator?.isStarted == false) diskAnimator?.start()
                else diskAnimator?.resume()
            } else {
                diskAnimator?.pause()
            }
        }
        viewModel.isIntelligentAudioEnabled.observe(viewLifecycleOwner) { enabled ->
            switchIntelligent.isChecked = enabled
        }
    }

    private fun updatePitchUI(pitch: Int) {
        llPitchBars.removeAllViews()
        val totalBars = 9
        val activeIndex = pitch + 4 // index 0..8
        val cyanColor = Color.parseColor("#03DAC6")
        for (i in 0 until totalBars) {
            val bar = View(requireContext())
            val params = LinearLayout.LayoutParams(12.dp, if (i == activeIndex) 28.dp else 18.dp)
            params.setMargins(3.dp, 0, 3.dp, 0)
            bar.layoutParams = params
            bar.setBackgroundResource(R.drawable.bg_pitch_bar)
            if (i <= activeIndex) {
                bar.backgroundTintList = ColorStateList.valueOf(cyanColor)
            } else {
                bar.backgroundTintList = ColorStateList.valueOf(Color.parseColor("#E0E0E0"))
            }
            llPitchBars.addView(bar)
        }
    }

    fun updateProgress(progress: Int, currentTimeStr: String, totalTimeStr: String) {
        sbProgress.progress = progress
        tvCurrentTime.text = currentTimeStr
        tvTotalTime.text = totalTimeStr
    }
    
    fun updatePlaylist(list: List<MusicModel>) {
        this.musicList = list
        if (::playlistAdapter.isInitialized) {
            updatePlaylistUI()
        }
    }

    fun setPlaying(playing: Boolean) {
        viewModel.setPlaying(playing)
    }

    fun setCurrentTrack(track: MusicModel?) {
        viewModel.setCurrentTrack(track)
        if (track != null) viewModel.setPlaying(true)
    }

    private fun switchToView(index: Int) {
        if (currentViewIndex == index) return
        currentViewIndex = index
        viewFlipper.displayedChild = index
        
        // Update header icons based on view
        when (index) {
            0 -> btnToggleView.setImageResource(R.drawable.ic_mixer_settings)
            1 -> btnToggleView.setImageResource(R.drawable.ic_playlist)
            2 -> { /* Add music view has its own header */ }
        }
    }

    // ── Permission helpers ───────────────────────────────────────────────────
    private fun hasMusicPermission(): Boolean {
        return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            ContextCompat.checkSelfPermission(
                requireContext(), Manifest.permission.READ_MEDIA_AUDIO
            ) == PackageManager.PERMISSION_GRANTED
        } else {
            ContextCompat.checkSelfPermission(
                requireContext(), Manifest.permission.READ_EXTERNAL_STORAGE
            ) == PackageManager.PERMISSION_GRANTED
        }
    }

    private fun checkAndLoadLocalMusic() {
        if (hasMusicPermission()) {
            loadLocalMusic()
        } else {
            val permission = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                Manifest.permission.READ_MEDIA_AUDIO
            } else {
                Manifest.permission.READ_EXTERNAL_STORAGE
            }
            requestPermissions(arrayOf(permission), MUSIC_PERMISSION_REQUEST_CODE)
        }
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == MUSIC_PERMISSION_REQUEST_CODE) {
            if (grantResults.isNotEmpty() && grantResults[0] == PackageManager.PERMISSION_GRANTED) {
                loadLocalMusic()
            } else {
                tvLocalMusicEmpty.text = "Storage permission denied.\nPlease allow from Settings."
                tvLocalMusicEmpty.visibility = View.VISIBLE
                rvLocalMusic.visibility = View.GONE
            }
        }
    }

    private fun loadLocalMusic() {
        val list = mutableListOf<MusicModel>()
        try {
            val projection = arrayOf(
                MediaStore.Audio.Media._ID,
                MediaStore.Audio.Media.DISPLAY_NAME,
                MediaStore.Audio.Media.DURATION,
                MediaStore.Audio.Media.DATA
            )
            val selection = "${MediaStore.Audio.Media.IS_MUSIC} != 0"
            val cursor = requireContext().contentResolver.query(
                MediaStore.Audio.Media.EXTERNAL_CONTENT_URI,
                projection, selection, null,
                "${MediaStore.Audio.Media.DATE_ADDED} DESC"
            )
            cursor?.use {
                val idCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media._ID)
                val nameCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DISPLAY_NAME)
                val durCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DURATION)
                val dataCol = it.getColumnIndexOrThrow(MediaStore.Audio.Media.DATA)
                while (it.moveToNext()) {
                    val id = it.getString(idCol) ?: ""
                    val name = it.getString(nameCol) ?: "Unknown"
                    val path = it.getString(dataCol) ?: ""
                    val durationMs = it.getLong(durCol)
                    if (durationMs < 30_000) continue // skip very short clips

                    val min = (durationMs / 1000) / 60
                    val sec = (durationMs / 1000) % 60
                    val durationStr = String.format(java.util.Locale.ENGLISH, "%02d:%02d", min, sec)

                    val model = MusicModel(id, name, path, durationStr, durationMs)
                    model.setAdded(musicList.any { m -> m.getId() == model.getId() })
                    list.add(model)
                }
            }
        } catch (e: Exception) {
            android.util.Log.e("AudioMixerBS", "Error loading music: ${e.message}", e)
        }

        allLocalMusic = list
        localMusicAdapter.setMusicList(list)

        // Show/hide empty state
        if (list.isEmpty()) {
            tvLocalMusicEmpty.text = "No music found on this device."
            tvLocalMusicEmpty.visibility = View.VISIBLE
            rvLocalMusic.visibility = View.GONE
        } else {
            tvLocalMusicEmpty.visibility = View.GONE
            rvLocalMusic.visibility = View.VISIBLE
        }
    }

    private fun animateButton(view: View) {
        view.animate().scaleX(0.85f).scaleY(0.85f).setDuration(80)
            .withEndAction { view.animate().scaleX(1f).scaleY(1f).setDuration(80).start() }
            .start()
    }

    private val Int.dp: Int get() = (this * resources.displayMetrics.density).toInt()

    companion object {
        const val TAG = "AudioMixerBottomSheet"
        fun newInstance(musicList: List<MusicModel>): AudioMixerBottomSheet {
            return AudioMixerBottomSheet().apply {
                this.musicList = musicList
            }
        }
    }
}

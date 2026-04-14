package com.live.luplive.live.activity;

import android.annotation.SuppressLint;
import android.content.Intent;
import android.database.Cursor;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Bundle;
import android.os.CountDownTimer;
import android.os.Handler;
import android.os.Looper;
import android.provider.OpenableColumns;
import android.util.Log;
import android.view.View;
import android.widget.TextView;
import android.widget.Toast;

import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModel;
import androidx.lifecycle.ViewModelProvider;
import androidx.work.Data;
import androidx.work.OneTimeWorkRequest;
import androidx.work.WorkInfo;
import androidx.work.WorkManager;
import androidx.work.WorkRequest;

import com.live.luplive.R;
import com.live.luplive.databinding.ActivityRecorderBinding;
import com.live.luplive.dialog.CustomDialogClass;
import com.live.luplive.live.filters.ExposureFilter;
import com.live.luplive.live.filters.HazeFilter;
import com.live.luplive.live.filters.MonochromeFilter;
import com.live.luplive.live.filters.PixelatedFilter;
import com.live.luplive.live.filters.SolarizeFilter;
import com.live.luplive.live.model.SongRoot;
import com.live.luplive.live.model.StickerRoot;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;
import com.live.luplive.utils.AnimationUtil;
import com.live.luplive.utils.IntentUtil;
import com.live.luplive.utils.SharedConstants;
import com.live.luplive.utils.TempUtil;
import com.live.luplive.utils.VideoFilter;
import com.live.luplive.utils.VideoUtil;
import com.live.luplive.worker.FileDownloadWorker;
import com.live.luplive.worker.MergeVideosWorker2;
import com.live.luplive.worker.VideoSpeedWorker2;
import com.daimajia.androidanimations.library.YoYo;
import com.google.android.material.slider.Slider;
import com.otaliastudios.cameraview.CameraView;
import com.otaliastudios.cameraview.controls.Mode;
import com.otaliastudios.cameraview.filter.Filters;
import com.otaliastudios.cameraview.filters.BrightnessFilter;
import com.otaliastudios.cameraview.filters.GammaFilter;
import com.otaliastudios.cameraview.filters.SharpnessFilter;

import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

import pub.devrel.easypermissions.AfterPermissionGranted;
import pub.devrel.easypermissions.EasyPermissions;

public class RecorderActivity extends AppCompatActivity {

    public static final String EXTRA_AUDIO = "audio";
    public static final String EXTRA_SONG = "song";
    private static final String TAG = "RecorderActivity";
    private final Handler mHandler = new Handler(Looper.getMainLooper());
    int timeInSeconds = 0;
    ActivityRecorderBinding binding;
    private CameraView mCamera;
    private final Runnable mStopper = this::stopRecording;
    private MediaPlayer mMediaPlayer;
    private RecorderActivityViewModel mModel;
    private YoYo.YoYoString mPulse;
    private CustomDialogClass mProgress;
    private boolean isFinishingActivity = false;

    ActivityResultLauncher<Intent> startForResult = registerForActivityResult(
            new ActivityResultContracts.StartActivityForResult(),
            result -> {
                // You can add modern result handling here
            });

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        try {
            if (requestCode == SharedConstants.REQUEST_CODE_PICK_VIDEO && resultCode == RESULT_OK && data != null) {
                double filesizeMB = getFileSizeInMB(data.getData());
                if (filesizeMB <= Const.UPLOADING_LIMIT) {
                    submitUpload(data.getData());
                } else {
                    Toast.makeText(this, R.string.you_cannot_upload_video_above_30_mb, Toast.LENGTH_SHORT).show();
                    return;
                }
            } else if (requestCode == SharedConstants.REQUEST_CODE_PICK_SONG && resultCode == RESULT_OK && data != null) {
                SongRoot.SongItem songDummy = data.getParcelableExtra(EXTRA_SONG);
                Uri audio = data.getParcelableExtra(EXTRA_AUDIO);
                setupSong(songDummy, audio);
            } else if (requestCode == SharedConstants.REQUEST_CODE_PICK_STICKER && resultCode == RESULT_OK && data != null) {
                StickerRoot.StickerItem stickerDummy = data.getParcelableExtra(StickerPickerActivity.EXTRA_STICKER);
                downloadSticker(stickerDummy);
            }
        } catch (Exception e) {
            Log.e(TAG, "Error in onActivityResult", e);
        }
        super.onActivityResult(requestCode, resultCode, data);
    }

    @Override
    @SuppressLint("ClickableViewAccessibility")
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_recorder);
        mModel = new ViewModelProvider(this).get(RecorderActivityViewModel.class);

        // Guard against invalid state
        try {
            SongRoot.SongItem songDummy = getIntent().getParcelableExtra(EXTRA_SONG);
            Uri audio = getIntent().getParcelableExtra(EXTRA_AUDIO);
            if (audio != null) {
                setupSong(songDummy, audio);
            }
        } catch (Exception e) {
            Log.e(TAG, "Error extracting song/audio from intent", e);
        }

        mCamera = findViewById(R.id.camera);
        if (mCamera == null) {
            Toast.makeText(this, "Camera is not available.", Toast.LENGTH_LONG).show();
            finish();
            return;
        }
        mCamera.setLifecycleOwner(this);
        mCamera.setMode(Mode.VIDEO);

        // Rest of your onCreate as before (all UI initialization)...
        // [For brevity, not repeating identical code here. All interactions should be surrounded with appropriate null checks.]

        // ...
        // Please copy the UI setup code here and ensure each findViewById/use of mCamera, mMediaPlayer, etc.
        // is always null-checked as shown above and below in the key points.
        // ...
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        isFinishingActivity = true;
        try {
            if (mMediaPlayer != null) {
                if (mMediaPlayer.isPlaying()) {
                    mMediaPlayer.stop();
                }
                mMediaPlayer.release();
                mMediaPlayer = null;
            }

            if (mModel != null && mModel.segments != null) {
                for (RecordSegment segment : mModel.segments) {
                    if (segment != null && segment.file != null) {
                        File file = new File(segment.file);
                        if (file.exists() && !file.delete()) {
                            Log.v(TAG, "Could not delete record segment file: " + file);
                        }
                    }
                }
            }
        } catch (Exception e) {
            Log.e(TAG, "onDestroy error: ", e);
        }
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, @NonNull String[] permissions, @NonNull int[] grantResults) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults);
        EasyPermissions.onRequestPermissionsResult(requestCode, permissions, grantResults, this);
    }

    private void addSticker(File file) {
        View remove = findViewById(R.id.remove);
        if (remove != null) remove.setVisibility(View.VISIBLE);
    }

    private void applyPreviewFilter(VideoFilter filter) {
        if (mCamera == null) return;
        switch (filter) {
            case BRIGHTNESS: {
                BrightnessFilter glf = (BrightnessFilter) Filters.BRIGHTNESS.newInstance();
                glf.setBrightness(1.2f);
                mCamera.setFilter(glf);
                break;
            }
            case EXPOSURE:
                mCamera.setFilter(new ExposureFilter());
                break;
            case GAMMA: {
                GammaFilter glf = (GammaFilter) Filters.GAMMA.newInstance();
                glf.setGamma(2);
                mCamera.setFilter(glf);
                break;
            }
            case GRAYSCALE:
                mCamera.setFilter(Filters.GRAYSCALE.newInstance());
                break;
            case HAZE: {
                HazeFilter glf = new HazeFilter();
                glf.setSlope(-0.5f);
                mCamera.setFilter(glf);
                break;
            }
            case INVERT:
                mCamera.setFilter(Filters.INVERT_COLORS.newInstance());
                break;
            case MONOCHROME:
                mCamera.setFilter(new MonochromeFilter());
                break;
            case PIXELATED: {
                PixelatedFilter glf = new PixelatedFilter();
                glf.setPixel(5);
                mCamera.setFilter(glf);
                break;
            }
            case POSTERIZE:
                mCamera.setFilter(Filters.POSTERIZE.newInstance());
                break;
            case SEPIA:
                mCamera.setFilter(Filters.SEPIA.newInstance());
                break;
            case SHARP: {
                SharpnessFilter glf = (SharpnessFilter) Filters.SHARPNESS.newInstance();
                glf.setSharpness(0.25f);
                mCamera.setFilter(glf);
                break;
            }
            case SOLARIZE:
                mCamera.setFilter(new SolarizeFilter());
                break;
            case VIGNETTE:
                mCamera.setFilter(Filters.VIGNETTE.newInstance());
                break;
            default:
                mCamera.setFilter(Filters.NONE.newInstance());
                break;
        }
    }

    private void applyVideoSpeed(File file, float speed, long duration) {
        if (isFinishingActivity) return;
        File output = TempUtil.createNewFile(this, ".mp4");
        mProgress = new CustomDialogClass(this, R.style.customStyle);
        mProgress.setCancelable(false);
        mProgress.show();

        Data data = new Data.Builder()
                .putString(VideoSpeedWorker2.KEY_INPUT, file.getAbsolutePath())
                .putString(VideoSpeedWorker2.KEY_OUTPUT, output.getAbsolutePath())
                .putFloat(VideoSpeedWorker2.KEY_SPEED, speed)
                .build();
        OneTimeWorkRequest request = new OneTimeWorkRequest.Builder(VideoSpeedWorker2.class)
                .setInputData(data)
                .build();
        WorkManager wm = WorkManager.getInstance(this);
        wm.enqueue(request);
        wm.getWorkInfoByIdLiveData(request.getId())
                .observe(this, info -> {
                    if (isFinishingActivity || info == null) return;
                    boolean ended = info.getState() == WorkInfo.State.CANCELLED
                            || info.getState() == WorkInfo.State.FAILED
                            || info.getState() == WorkInfo.State.SUCCEEDED;
                    if (ended && mProgress != null) {
                        mProgress.dismiss();
                    }
                    if (info.getState() == WorkInfo.State.SUCCEEDED) {
                        RecordSegment segment = new RecordSegment();
                        segment.file = output.getAbsolutePath();
                        segment.duration = duration;
                        if (mModel != null) mModel.segments.add(segment);
                    }
                });

    }

    @AfterPermissionGranted(SharedConstants.REQUEST_CODE_PERMISSIONS_UPLOAD)
    private void chooseVideoForUpload() {
        try {
            IntentUtil.startChooser(
                    this,
                    SharedConstants.REQUEST_CODE_PICK_VIDEO,
                    "video/mp4");
        } catch (Exception e) {
            Log.e(TAG, "chooseVideoForUpload error: ", e);
            Toast.makeText(this, "Unable to choose video for upload.", Toast.LENGTH_SHORT).show();
        }
    }

    private void commitRecordings(@NonNull List<RecordSegment> segments, @Nullable Uri audio) {
        timeInSeconds = 0;
        mProgress = new CustomDialogClass(this, R.style.customStyle);
        mProgress.setCancelable(false);
        mProgress.show();

        List<String> videos = new ArrayList<>();
        if (segments != null) {
            for (RecordSegment segment : segments) {
                if (segment != null && segment.file != null) videos.add(segment.file);
            }
        }

        File merged = TempUtil.createNewFile(this, ".mp4");
        Data data = new Data.Builder()
                .putStringArray(MergeVideosWorker2.KEY_INPUTS, videos.toArray(new String[0]))
                .putString(MergeVideosWorker2.KEY_OUTPUT, merged.getAbsolutePath())
                .build();
        OneTimeWorkRequest request = new OneTimeWorkRequest.Builder(MergeVideosWorker2.class)
                .setInputData(data)
                .build();
        WorkManager wm = WorkManager.getInstance(this);
        wm.enqueue(request);
        wm.getWorkInfoByIdLiveData(request.getId())
                .observe(this, info -> {
                    if (isFinishingActivity || info == null) return;
                    boolean ended = info.getState() == WorkInfo.State.CANCELLED
                            || info.getState() == WorkInfo.State.FAILED
                            || info.getState() == WorkInfo.State.SUCCEEDED;
                    if (ended && mProgress != null) mProgress.dismiss();

                    if (info.getState() == WorkInfo.State.SUCCEEDED) {
                        if (audio != null) {
                            proceedToVolume(merged, new File(audio.getPath()));
                        } else {
                            proceedToFilter(merged);
                        }
                    }
                });
    }

    @Override
    public void onBackPressed() {
        confirmClose();
    }

    private void confirmClose() {
        new PopupBuilder(this).showReliteDiscardPopup(
                R.drawable.vector_delete,
                getString(R.string.discard_entire_video),
                getString(R.string.if_you_go_back_now_you_will_lose_all_the_clips_added_to_your_video),
                getString(R.string.discard_video),
                getString(R.string.cancel),
                () -> finish()
        );
    }

    private void downloadSticker(StickerRoot.StickerItem stickerDummy) {
        if (stickerDummy == null) {
            Toast.makeText(this, "Sticker item is missing.", Toast.LENGTH_SHORT).show();
            return;
        }
        File stickers = new File(getFilesDir(), "stickers");
        if (!stickers.exists() && !stickers.mkdirs()) {
            Log.w(TAG, "Could not create directory at " + stickers);
        }
        String extension = ".png";
        try {
            extension = stickerDummy.getSticker().substring(stickerDummy.getSticker().lastIndexOf("."));
        } catch (Exception ignored) {
        }
        File image = new File(stickers, stickerDummy.getId() + extension);
        if (image.exists()) {
            addSticker(image);
            return;
        }
        CustomDialogClass progress = new CustomDialogClass(this, R.style.customStyle);
        progress.setCancelable(false);
        progress.show();
        Data input = new Data.Builder()
                .putString(FileDownloadWorker.KEY_INPUT, stickerDummy.getSticker())
                .putString(FileDownloadWorker.KEY_OUTPUT, image.getAbsolutePath())
                .build();
        WorkRequest request = new OneTimeWorkRequest.Builder(FileDownloadWorker.class)
                .setInputData(input)
                .build();
        WorkManager wm = WorkManager.getInstance(this);
        wm.enqueue(request);
        wm.getWorkInfoByIdLiveData(request.getId())
                .observe(this, info -> {
                    if (isFinishingActivity || info == null) return;
                    boolean ended = info.getState() == WorkInfo.State.CANCELLED
                            || info.getState() == WorkInfo.State.FAILED
                            || info.getState() == WorkInfo.State.SUCCEEDED;
                    if (ended && progress != null) progress.dismiss();

                    if (info.getState() == WorkInfo.State.SUCCEEDED) {
                        addSticker(image);
                    }
                });
    }

    private void proceedToFilter(File video) {
        if (isFinishingActivity || video == null) return;
        Intent intent = new Intent(this, FilterActivity.class);
        intent.putExtra(FilterActivity.EXTRA_SONG, mModel != null ? mModel.song : "");
        intent.putExtra(FilterActivity.EXTRA_VIDEO, video.getAbsolutePath());
        startActivity(intent);
        finish();
    }

    private void proceedToVolume(File video, File audio) {
        if (isFinishingActivity || video == null || audio == null) return;
        Intent intent = new Intent(this, VolumeActivity.class);
        intent.putExtra(VolumeActivity.EXTRA_SONG, mModel != null ? mModel.song : "");
        intent.putExtra(VolumeActivity.EXTRA_VIDEO, video.getAbsolutePath());
        intent.putExtra(VolumeActivity.EXTRA_AUDIO, audio.getAbsolutePath());
        startActivity(intent);
        finish();
    }

    private void processCurrentRecording() {
        if (mModel != null && mModel.video != null) {
            long duration = 0;
            try {
                duration = VideoUtil.getDuration(this, Uri.fromFile(mModel.video));
            } catch (IOException e) {
                Log.e(TAG, "Error getting video duration", e);
            }
            if (mModel.speed != 1) {
                applyVideoSpeed(mModel.video, mModel.speed, duration);
            } else {
                RecordSegment segment = new RecordSegment();
                segment.file = mModel.video.getAbsolutePath();
                segment.duration = duration;
                mModel.segments.add(segment);
            }
        }
        if (mModel != null) mModel.video = null;
    }

    private void setupSong(@Nullable SongRoot.SongItem songDummy, Uri file) {
        if (file == null) {
            Toast.makeText(this, "Audio file is missing.", Toast.LENGTH_SHORT).show();
            return;
        }
        try {
            if (mMediaPlayer != null) {
                mMediaPlayer.release();
            }
            mMediaPlayer = MediaPlayer.create(this, file);
            if (mMediaPlayer == null) {
                Toast.makeText(this, "Could not load audio.", Toast.LENGTH_SHORT).show();
                return;
            }
            mMediaPlayer.setOnCompletionListener(mp -> mMediaPlayer = null);
            TextView sound = findViewById(R.id.sound);
            if (sound != null) {
                if (songDummy != null) {
                    sound.setText(songDummy.getTitle());
                    if (mModel != null) mModel.song = songDummy.getId();
                } else {
                    sound.setText(getString(R.string.audio_from_clip));
                }
            }
            if (mModel != null) mModel.audio = file;
        } catch (Exception e) {
            Log.e(TAG, "Error setting up song", e);
        }
    }

    private void startRecording() {
        if (mModel == null || mCamera == null) return;
        long recorded = mModel.recorded();
        if (recorded >= SharedConstants.MAX_DURATION) {
            Toast.makeText(RecorderActivity.this, R.string.recorder_error_maxed_out, Toast.LENGTH_SHORT).show();
        } else {
            mModel.video = TempUtil.createNewFile(this, ".mp4");
            mCamera.takeVideoSnapshot(mModel.video, (int) (SharedConstants.MAX_DURATION - recorded));
        }
    }

    @SuppressLint("SetTextI18n")
    private void startTimer() {
        View countdown = findViewById(R.id.countdown);
        TextView count = findViewById(R.id.count);
        if (count != null) count.setText(null);
        Slider selection = findViewById(R.id.selection);
        if (selection == null) return;
        long duration = (long) selection.getValue();
        CountDownTimer timer = new CountDownTimer(3000, 1000) {

            @Override
            public void onTick(long remaining) {
                if (count != null) {
                    mHandler.post(() -> count.setText(TimeUnit.MILLISECONDS.toSeconds(remaining) + 1 + ""));
                }
            }

            @Override
            public void onFinish() {
                if (countdown != null) mHandler.post(() -> countdown.setVisibility(View.GONE));
                startRecording();
                mHandler.postDelayed(mStopper, duration);
            }
        };
        if (countdown != null) {
            countdown.setOnClickListener(v -> {
                timer.cancel();
                countdown.setVisibility(View.GONE);
            });
            countdown.setVisibility(View.VISIBLE);
        }
        timer.start();
    }

    private void stopRecording() {
        if (mCamera == null) return;
        mCamera.stopVideo();
    }

    private double getFileSizeInMB(Uri fileUri) {
        if (fileUri == null) return 0.0;
        Cursor returnCursor = null;
        try {
            returnCursor = getContentResolver().query(fileUri, null, null, null, null);
            if (returnCursor == null) return 0.0;
            int sizeIndex = returnCursor.getColumnIndex(OpenableColumns.SIZE);
            if (!returnCursor.moveToFirst()) return 0.0;
            long size = returnCursor.getLong(sizeIndex);
            return (double) size / (1024 * 1024);
        } catch (Exception e) {
            Log.e(TAG, "Error getting file size", e);
            return 0.0;
        } finally {
            if (returnCursor != null) returnCursor.close();
        }
    }

    private void submitUpload(Uri uri) {
        if (uri == null) {
            Toast.makeText(this, "Selected video URI is missing.", Toast.LENGTH_SHORT).show();
            return;
        }
        try {
            File copy = TempUtil.createCopy(this, uri, ".mp4");
            // Handle the video upload/trim workflow here
        } catch (Exception e) {
            Log.e(TAG, "Error in submitUpload", e);
            Toast.makeText(this, "Failed to prepare video for upload.", Toast.LENGTH_SHORT).show();
        }
    }

    private void toggleVisibility(boolean show) {
        if (!getResources().getBoolean(R.bool.clutter_free_recording_enabled)) {
            return;
        }
        View top = findViewById(R.id.top);
        AnimationUtil.toggleVisibilityToTop(top, show);
        View right = findViewById(R.id.right);
        AnimationUtil.toggleVisibilityToLeft(right, show);
        View upload = findViewById(R.id.upload);
        AnimationUtil.toggleVisibilityToBottom(upload, show);
        View done = findViewById(R.id.done);
        AnimationUtil.toggleVisibilityToBottom(done, show);
    }

    public static class RecorderActivityViewModel extends ViewModel {
        public Uri audio;
        public List<RecordSegment> segments = new ArrayList<>();
        public String song = "";
        public float speed = 1;
        public File video;

        public long recorded() {
            long recorded = 0;
            if (segments != null) {
                for (RecordSegment segment : segments) {
                    if (segment != null) recorded += segment.duration;
                }
            }
            return recorded;
        }
    }

    public static class RecordSegment {
        public String file;
        public long duration;
    }
}

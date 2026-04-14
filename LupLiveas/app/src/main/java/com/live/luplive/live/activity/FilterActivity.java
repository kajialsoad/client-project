package com.live.luplive.live.activity;

import android.content.Context;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.Log;
import android.util.Size;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.databinding.DataBindingUtil;
import androidx.lifecycle.ViewModel;
import androidx.lifecycle.ViewModelProvider;

import com.live.luplive.R;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.databinding.ActivityFilterBinding;
import com.live.luplive.dialog.CustomDialogClass;
import com.live.luplive.live.adapter.FilterAdapter;
import com.live.luplive.utils.BitmapUtil;
import com.live.luplive.utils.SharedConstants;
import com.live.luplive.utils.TempUtil;
import com.live.luplive.utils.VideoFilter;
import com.live.luplive.utils.VideoUtil;
import com.daasuu.gpuv.composer.FillMode;
import com.daasuu.gpuv.composer.GPUMp4Composer;
import com.daasuu.gpuv.egl.filter.GlBrightnessFilter;
import com.daasuu.gpuv.egl.filter.GlExposureFilter;
import com.daasuu.gpuv.egl.filter.GlFilter;
import com.daasuu.gpuv.egl.filter.GlGammaFilter;
import com.daasuu.gpuv.egl.filter.GlGrayScaleFilter;
import com.daasuu.gpuv.egl.filter.GlHazeFilter;
import com.daasuu.gpuv.egl.filter.GlInvertFilter;
import com.daasuu.gpuv.egl.filter.GlMonochromeFilter;
import com.daasuu.gpuv.egl.filter.GlPixelationFilter;
import com.daasuu.gpuv.egl.filter.GlPosterizeFilter;
import com.daasuu.gpuv.egl.filter.GlSepiaFilter;
import com.daasuu.gpuv.egl.filter.GlSharpenFilter;
import com.daasuu.gpuv.egl.filter.GlSolarizeFilter;
import com.daasuu.gpuv.egl.filter.GlVignetteFilter;
import com.google.android.exoplayer2.ExoPlayer;
import com.google.android.exoplayer2.SimpleExoPlayer;
import com.google.android.exoplayer2.source.ProgressiveMediaSource;
import com.google.android.exoplayer2.upstream.DefaultDataSourceFactory;

import java.io.File;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

public class FilterActivity extends BaseActivity {

    public static final String EXTRA_SONG = "song";
    public static final String EXTRA_VIDEO = "video";
    private static final String TAG = "FilterActivity";
    public static final String EXTRA_AUDIO = "audio";
    private FilterActivityViewModel mModel;
    private SimpleExoPlayer mVideoPlayer;
    private SimpleExoPlayer mAudioPlayer;
    private String mAudio;
    private String mSong;
    private String mVideo;
    ActivityFilterBinding binding;
    private CustomDialogClass progress;

    // Video filter executor and handler for UI callbacks
    private final ExecutorService filterExecutor = Executors.newSingleThreadExecutor();
    private final Handler mainHandler = new Handler(Looper.getMainLooper());

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        binding = DataBindingUtil.setContentView(this, R.layout.activity_filter);
        getWindow().setStatusBarColor(Color.parseColor("#360D46"));

        mModel = new ViewModelProvider(this).get(FilterActivityViewModel.class);

        mAudio = getIntent().getStringExtra(EXTRA_AUDIO);
        mSong = getIntent().getStringExtra(EXTRA_SONG);
        mVideo = getIntent().getStringExtra(EXTRA_VIDEO);
        Log.d(TAG, "onCreate:songid " + mSong);

        Bitmap frame = VideoUtil.getFrameAtTime(mVideo, TimeUnit.SECONDS.toMicros(3));
        if (frame != null) {
            Bitmap square = BitmapUtil.getSquareThumbnail(frame, 250);
            frame.recycle();
            Bitmap rounded = BitmapUtil.addRoundCorners(square, 25);
            square.recycle();
            FilterAdapter adapter = new FilterAdapter(this, rounded);
            adapter.setListener(this::applyFilter);
            binding.filters.setAdapter(adapter);
        } else {
            Toast.makeText(this, getString(R.string.cannot_load_video_preview), Toast.LENGTH_SHORT).show();
        }

        binding.btnDone.setOnClickListener(v -> submitForFilter());
    }

    @Override
    protected void onPause() {
        super.onPause();
        binding.player.onPause();
        if (mVideoPlayer != null) {
            mVideoPlayer.setPlayWhenReady(false);
            mVideoPlayer.stop(true);
        }
        if (mAudioPlayer != null) {
            mAudioPlayer.setPlayWhenReady(false);
            mAudioPlayer.stop(true);
        }
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (mVideoPlayer != null) {
            mVideoPlayer.release();
            mVideoPlayer = null;
        }
        if (mAudioPlayer != null) {
            mAudioPlayer.release();
            mAudioPlayer = null;
        }
    }



    @Override
    protected void onResume() {
        super.onResume();

        if (mVideoPlayer == null && mVideo != null) {
            mVideoPlayer = new SimpleExoPlayer.Builder(this).build();
            mVideoPlayer.setRepeatMode(ExoPlayer.REPEAT_MODE_OFF);
            mVideoPlayer.setThrowsWhenUsingWrongThread(false);
            File videoFile = new File(mVideo);
            if (videoFile.exists()) {
                DefaultDataSourceFactory factory = new DefaultDataSourceFactory(this, getString(R.string.app_name));
                ProgressiveMediaSource videoSource = new ProgressiveMediaSource.Factory(factory)
                        .createMediaSource(Uri.fromFile(videoFile));
                mVideoPlayer.setMediaSource(videoSource);
                mVideoPlayer.prepare();
                mVideoPlayer.setPlayWhenReady(true);
                mVideoPlayer.setVolume(1f);

                 /* if (mAudio != null && !mAudio.isEmpty()) {
                    mPlayer.setVolume(0f); // mute video audio if external music exists
                } else {
                    mPlayer.setVolume(1f); // keep original video sound if no music
                }*/

                // Sync the audio with the video
                mVideoPlayer.addListener(new ExoPlayer.EventListener() {
                    @Override
                    public void onPlayerStateChanged(boolean playWhenReady, int playbackState) {
                        // When video is playing, play the audio
                        if (playbackState == ExoPlayer.STATE_READY && playWhenReady) {
                            if (mAudioPlayer != null) {
                                mAudioPlayer.setPlayWhenReady(true);
                            }
                        } else {
                            // Pause the audio when video is paused or stopped
                            if (mAudioPlayer != null) {
                                mAudioPlayer.setPlayWhenReady(false);
                            }
                        }
                    }
                });

                binding.player.setSimpleExoPlayer(mVideoPlayer);
                binding.player.onResume();
            } else {
                Toast.makeText(this, getString(R.string.video_file_missing), Toast.LENGTH_SHORT).show();
            }
        }

        if (mAudioPlayer == null && mAudio != null && !mAudio.isEmpty()) {
            File audioFile = new File(mAudio);
            if (audioFile.exists()) {
                mAudioPlayer = new SimpleExoPlayer.Builder(this).build();
                DefaultDataSourceFactory factory = new DefaultDataSourceFactory(this, getString(R.string.app_name));
                ProgressiveMediaSource audioSource = new ProgressiveMediaSource.Factory(factory)
                        .createMediaSource(Uri.fromFile(audioFile));
                mAudioPlayer.setMediaSource(audioSource);
                mAudioPlayer.prepare();
                mAudioPlayer.setPlayWhenReady(false);  // Start paused initially
                mAudioPlayer.setVolume(1f);  // Adjust volume as required
            } else {
                Toast.makeText(this, getString(R.string.audio_file_missing), Toast.LENGTH_SHORT).show();
            }
        }
    }


    public void applyFilter(VideoFilter filter) {
        Log.d(TAG, "User wants to apply " + filter.name() + " filter.");
        mModel.filter = filter;
        GlFilter glFilter;
        switch (filter) {
            case BRIGHTNESS:
                GlBrightnessFilter glBrightness = new GlBrightnessFilter();
                glBrightness.setBrightness(0.2f);
                glFilter = glBrightness;
                break;
            case EXPOSURE:
                glFilter = new GlExposureFilter();
                break;
            case GAMMA:
                GlGammaFilter glGamma = new GlGammaFilter();
                glGamma.setGamma(2f);
                glFilter = glGamma;
                break;
            case GRAYSCALE:
                glFilter = new GlGrayScaleFilter();
                break;
            case HAZE:
                GlHazeFilter glHaze = new GlHazeFilter();
                glHaze.setSlope(-0.5f);
                glFilter = glHaze;
                break;
            case INVERT:
                glFilter = new GlInvertFilter();
                break;
            case MONOCHROME:
                glFilter = new GlMonochromeFilter();
                break;
            case PIXELATED:
                GlPixelationFilter glPixelation = new GlPixelationFilter();
                glPixelation.setPixel(5);
                glFilter = glPixelation;
                break;
            case POSTERIZE:
                glFilter = new GlPosterizeFilter();
                break;
            case SEPIA:
                glFilter = new GlSepiaFilter();
                break;
            case SHARP:
                GlSharpenFilter glSharpen = new GlSharpenFilter();
                glSharpen.setSharpness(1f);
                glFilter = glSharpen;
                break;
            case SOLARIZE:
                glFilter = new GlSolarizeFilter();
                break;
            case VIGNETTE:
                glFilter = new GlVignetteFilter();
                break;
            default:
                glFilter = new GlFilter();
        }
        binding.player.setGlFilter(glFilter);
    }

    private void closeFinally(File clip) {
        Intent intent = new Intent(FilterActivity.this, UploadActivity.class);
        intent.putExtra(UploadActivity.EXTRA_SONG, mSong);
        intent.putExtra(UploadActivity.EXTRA_VIDEO, clip.getAbsolutePath());
        startActivity(intent);
        finish();
    }

    private void submitForFilter() {
        Log.d(TAG, "submitForFilter: ");
        if (mVideoPlayer != null) mVideoPlayer.setPlayWhenReady(false);

        if (progress != null && progress.isShowing()) progress.dismiss();
        progress = new CustomDialogClass(this, R.style.customStyle);
        progress.setCancelable(false);
        progress.show();

        File filtered = TempUtil.createNewFile(this, ".mp4");
        String inputPath = mVideo;
        String outputPath = filtered.getAbsolutePath();
        String filterName = mModel.filter != null ? mModel.filter.name() : VideoFilter.NONE.name();

        filterExecutor.submit(() -> {
            boolean result = processVideoFilter(this, filterName, inputPath, outputPath, filtered);
            mainHandler.post(() -> {
                if (progress != null && progress.isShowing()) progress.dismiss();
                if (result) {
                    closeFinally(filtered);
                } else {
                    Toast.makeText(this, getString(R.string.failed_to_process_video), Toast.LENGTH_SHORT).show();
                    Log.e(TAG, "Merging video files failed.");
                }
            });
        });
    }

    /**
     * Runs video filtering, blocking. Called from background thread.
     */
    private boolean processVideoFilter(Context context, String filter, String inputPath, String outputPath, File filteredFile) {
        try {
            File input = new File(inputPath);
            File output = new File(outputPath);
            Size size = VideoUtil.getDimensions(input.getAbsolutePath());
            int width = size.getWidth();
            int height = size.getHeight();
            if (width > SharedConstants.MAX_RESOLUTION || height > SharedConstants.MAX_RESOLUTION) {
                if (width > height) {
                    height = SharedConstants.MAX_RESOLUTION * height / width;
                    width = SharedConstants.MAX_RESOLUTION;
                } else {
                    width = SharedConstants.MAX_RESOLUTION * width / height;
                    height = SharedConstants.MAX_RESOLUTION;
                }
            }
            if (width % 2 != 0) width += 1;
            if (height % 2 != 0) height += 1;

            Log.v(TAG, "Original: " + width + "x" + height + "px; scaled: " + width + "x" + height + "px");
            GPUMp4Composer composer = new GPUMp4Composer(input.getAbsolutePath(), output.getAbsolutePath());
            composer.videoBitrate((int) (.07 * 30 * width * height));
            composer.fillMode(FillMode.PRESERVE_ASPECT_FIT);
            composer.size(width, height);

            VideoFilter videoFilter = VideoFilter.valueOf(filter);
            Log.d(TAG, "doActualWork: filtername " + videoFilter.name());
            switch (videoFilter) {
                case BRIGHTNESS:
                    GlBrightnessFilter glf = new GlBrightnessFilter();
                    glf.setBrightness(0.2f);
                    composer.filter(glf);
                    break;
                case EXPOSURE:
                    composer.filter(new GlExposureFilter());
                    break;
                case GAMMA:
                    GlGammaFilter glf2 = new GlGammaFilter();
                    glf2.setGamma(2f);
                    composer.filter(glf2);
                    break;
                case GRAYSCALE:
                    composer.filter(new GlGrayScaleFilter());
                    break;
                case HAZE:
                    GlHazeFilter glf3 = new GlHazeFilter();
                    glf3.setSlope(-0.5f);
                    composer.filter(glf3);
                    break;
                case INVERT:
                    composer.filter(new GlInvertFilter());
                    break;
                case MONOCHROME:
                    composer.filter(new GlMonochromeFilter());
                    break;
                case PIXELATED:
                    composer.filter(new GlPixelationFilter());
                    break;
                case POSTERIZE:
                    composer.filter(new GlPosterizeFilter());
                    break;
                case SEPIA:
                    composer.filter(new GlSepiaFilter());
                    break;
                case SHARP:
                    GlSharpenFilter glf4 = new GlSharpenFilter();
                    glf4.setSharpness(1f);
                    composer.filter(glf4);
                    break;
                case SOLARIZE:
                    composer.filter(new GlSolarizeFilter());
                    break;
                case VIGNETTE:
                    composer.filter(new GlVignetteFilter());
                    break;
                default:
                    break;
            }

            final Object lock = new Object();
            final boolean[] success = {false};
            final boolean[] errorOrCanceled = {false};

            composer.listener(new GPUMp4Composer.Listener() {
                @Override
                public void onProgress(double progress) {
                }

                @Override
                public void onCompleted() {
                    Log.d(TAG, "MP4 composition has finished.");
                    synchronized (lock) {
                        success[0] = true;
                        lock.notify();
                    }
                }

                @Override
                public void onCanceled() {
                    Log.d(TAG, "MP4 composition was cancelled.");
                    errorOrCanceled[0] = true;
                    if (!output.delete())
                        Log.w(TAG, "Could not delete failed output file: " + output);
                    synchronized (lock) {
                        lock.notify();
                    }
                }

                @Override
                public void onFailed(Exception e) {
                    Log.d(TAG, "MP4 composition failed with error.", e);
                    errorOrCanceled[0] = true;
                    if (!output.delete())
                        Log.w(TAG, "Could not delete failed output file: " + output);
                    synchronized (lock) {
                        lock.notify();
                    }
                }
            });

            composer.start();

            // Wait for completion or failure
            synchronized (lock) {
                while (!success[0] && !errorOrCanceled[0]) {
                    lock.wait();
                }
            }
            return success[0];
        } catch (Exception e) {
            Log.e(TAG, "Exception processing video filter: " + e.getMessage(), e);
            return false;
        }
    }

    public static class FilterActivityViewModel extends ViewModel {
        public VideoFilter filter = VideoFilter.NONE;
    }
}

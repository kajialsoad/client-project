package com.live.luplive.agora;

import android.content.Context;
import android.content.Intent;
import android.content.res.AssetFileDescriptor;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.net.Uri;
import android.os.Bundle;
import android.provider.Settings;
import android.util.Log;
import android.view.SurfaceView;

import androidx.annotation.Nullable;

import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.agora.rtc.Constants;
import com.live.luplive.agora.rtc.EngineConfig;
import com.live.luplive.agora.rtc.EventHandler;
import com.live.luplive.agora.stats.StatsManager;
import com.live.luplive.popups.PopupBuilder;
import com.live.luplive.retrofit.Const;

import org.json.JSONException;
import org.json.JSONObject;

import java.io.IOException;
import java.net.URI;

import io.agora.rtc2.RtcEngine;
import io.agora.rtc2.video.VideoCanvas;
import io.agora.rtc2.video.VideoEncoderConfiguration;
import io.socket.client.IO;
import io.socket.client.Socket;
import io.socket.client.SocketOptionBuilder;
import io.socket.engineio.client.transports.Polling;
import io.socket.engineio.client.transports.WebSocket;

/**
 * Base activity for Agora RTC.
 * NOTE: All audio routing (Bluetooth, headphones, speaker) is handled by
 * AudioRouteManager in the child activities. Do NOT add audio routing here.
 */
public abstract class AgoraBaseActivity extends BaseActivity implements EventHandler {
    private static final String TAG = "AgoraBaseActivity";
    SessionManager sessionManager;

    private Socket socket;
    private MediaPlayer player2;
    public AudioManager audioManager;

    public Socket getSocket() {
        return socket;
    }

    @Override
    protected void onCreate(@Nullable Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        sessionManager = new SessionManager(this);
        registerRtcEventHandler(this);
        audioManager = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
        // Audio mode set here; actual routing (BT/headphone/speaker)
        // is handled by AudioRouteManager in child activities.
        audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
    }

    public void initSoketIo(String tkn, boolean ishost) {

        JSONObject jsonObject = new JSONObject();
        try {
            jsonObject.put("liveRoom", tkn);
            if (ishost) {
                jsonObject.put("liveHostRoom", sessionManager.getUser().getId());
            }
        } catch (JSONException e) {
            e.printStackTrace();
        }
        Log.d(TAG, "initSoketIo: live rid " + tkn);
        SocketOptionBuilder optionsBuilder = IO.Options.builder()
                // IO factory options
                .setForceNew(false)
                .setMultiplex(true)

                // low-level engine options
                .setTransports(new String[]{Polling.NAME, WebSocket.NAME})
                .setUpgrade(true)
                .setRememberUpgrade(false)
                .setPath("/socket.io/")
                .setQuery("obj=" + jsonObject + "")
                .setExtraHeaders(null)
                // Manager options
                .setReconnection(true)
                .setReconnectionAttempts(Integer.MAX_VALUE)
                .setReconnectionDelay(1_000)
                .setReconnectionDelayMax(5_000)
                .setRandomizationFactor(0.5)
                .setTimeout(20_000)
                // Socket options
                .setAuth(null);

        Log.d(TAG, "initSoketIo: ");
       /* if (ishost) {
            optionsBuilder.setQuery("liveHostRoom=" + tkn + "");
        }*/
        //   optionsBuilder.setQuery("liveRoom=" + tkn + "");
        IO.Options options = optionsBuilder.build();

        URI uri = URI.create(BuildConfig.BASE_URL);
        socket = IO.socket(uri, options);
        Log.d("TAG", "onCreate: " + socket.id());
        socket.connect();
        Log.d("TAG", "soket: " + socket.connected());
        socket.on("connection", args -> {
            Log.d("TAG", "onCreate: socket ");
        });
        socket.on(Socket.EVENT_CONNECT, args -> {
            Log.d("TAG", "initSoketIo: connect ");
            socket.on(Const.EVENT_PK_END, args1 -> {
                Log.d(TAG, "initSoketIo: pk end listener");
            });
        });
    }

    public void makeSound() {
        if (player2 != null) {
            player2.release();
            player2 = null;
        }
        try {
            player2 = new MediaPlayer();
            try {
                AssetFileDescriptor afd2 = getAssets().openFd("pop.mp3");
                player2.setDataSource(afd2.getFileDescriptor(), afd2.getStartOffset(), afd2.getLength());
                player2.prepare();
                player2.start();
            } catch (IOException e) {
                Log.d(TAG, "initUI: " + e.getMessage());
                e.printStackTrace();
            }
        } catch (Exception e) {
            e.printStackTrace();
            Log.d(TAG, "initUI: errrr " + e.getMessage());
        }
    }


    protected MainApplication application() {
        return (MainApplication) getApplication();
    }

    protected StatsManager statsManager() {
        return application().statsManager();
    }

    protected RtcEngine rtcEngine() {
        return application().rtcEngine();
    }

    public void configVideo() {
        VideoEncoderConfiguration configuration = new VideoEncoderConfiguration(
                Constants.VIDEO_DIMENSIONS[config().getVideoDimenIndex()],
                VideoEncoderConfiguration.FRAME_RATE.FRAME_RATE_FPS_15,
                VideoEncoderConfiguration.STANDARD_BITRATE,
                VideoEncoderConfiguration.ORIENTATION_MODE.ORIENTATION_MODE_FIXED_PORTRAIT
        );
        configuration.mirrorMode = VideoEncoderConfiguration.MIRROR_MODE_TYPE.MIRROR_MODE_AUTO;
        if (rtcEngine() != null) {
            rtcEngine().setVideoEncoderConfiguration(configuration);
        }
    }

    protected SurfaceView prepareRtcVideo(int uid, boolean local) {
        // Render local/remote video on a SurfaceView

        SurfaceView surface = RtcEngine.CreateRendererView(getApplicationContext());
        if (rtcEngine() != null) {
            if (local) {
                rtcEngine().setupLocalVideo(
                        new VideoCanvas(
                                surface,
                                VideoCanvas.RENDER_MODE_HIDDEN,
                                0,
                                Constants.VIDEO_MIRROR_MODES[config().getMirrorLocalIndex()]
                        )
                );
            } else {
                rtcEngine().setupRemoteVideo(
                        new VideoCanvas(
                                surface,
                                VideoCanvas.RENDER_MODE_HIDDEN,
                                uid,
                                Constants.VIDEO_MIRROR_MODES[config().getMirrorRemoteIndex()]
                        )
                );
            }
        }

        return surface;
    }

    protected EngineConfig config() {
        return application().engineConfig();
    }

    protected void removeRtcVideo(int uid, boolean local) {
        if (rtcEngine() != null) {
            if (local) {
                rtcEngine().setupLocalVideo(null);
            } else {
                rtcEngine().setupRemoteVideo(new VideoCanvas(null, VideoCanvas.RENDER_MODE_HIDDEN, uid));
            }
        }

    }

    public boolean checkOverlayDisplayPermission() {
        return Settings.canDrawOverlays(this);
    }

    public void requestOverlayDisplayPermission() {

        new PopupBuilder(this).showReliteDiscardPopup(R.drawable.vector_info, getString(R.string.screen_overlay_permission_needed), getString(R.string.enable_display_over_other_apps_from_system_settings), "Open Settings", "cancel", new PopupBuilder.OnPopupClickListener() {
            @Override
            public void onClickContinue() {
                Intent intent = new Intent(Settings.ACTION_MANAGE_OVERLAY_PERMISSION, Uri.parse("package:" + getPackageName()));
                startActivityForResult(intent, RESULT_OK);
            }
        });
    }


    @Override
    protected void onDestroy() {
        super.onDestroy();
        removeRtcEventHandler(this);
    }

}

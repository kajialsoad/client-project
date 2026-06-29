package com.live.luplive;

import android.Manifest;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothHeadset;
import android.bluetooth.BluetoothProfile;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageManager;
import android.media.AudioDeviceCallback;
import android.media.AudioDeviceInfo;
import android.media.AudioManager;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import android.util.Log;

import androidx.annotation.RequiresPermission;
import androidx.core.app.ActivityCompat;

public class AudioRouteManager {

    private static final String TAG = "AudioRouteManager";
    private static final int STABILIZATION_DELAY_MS = 300;
    private static final int ROUTE_EVENT_DEBOUNCE_MS = 600;
    private static final String ACTION_BLUETOOTH_ACTIVE_DEVICE_CHANGED =
            "android.bluetooth.headset.profile.action.ACTIVE_DEVICE_CHANGED";

    private final Context context;
    private final AudioManager audioManager;
    private final AudioRouteListener listener;
    private final Handler handler = new Handler(Looper.getMainLooper());

    private BroadcastReceiver audioDeviceReceiver;
    private AudioDeviceCallback audioDeviceCallback;
    private BluetoothHeadset bluetoothHeadset;

    private boolean isBluetoothConnected = false;
    private boolean isHeadphonesConnected = false;
    private Runnable pendingRouteChange;
    private long lastBtDisconnectMs = 0;
    private long lastHeadphoneDisconnectMs = 0;

    public interface AudioRouteListener {
        void onBluetoothConnected(String name);
        void onBluetoothDisconnected();
        void onHeadphonesConnected();
        void onHeadphonesDisconnected();
        void onSpeakerMode();
    }

    public AudioRouteManager(Context ctx, AudioRouteListener listener) {
        this.context = ctx;
        this.listener = listener;
        this.audioManager = (AudioManager) ctx.getSystemService(Context.AUDIO_SERVICE);

        initBluetoothProfile();
        initReceiver();
        initAudioDeviceCallback();
    }

    private void initAudioDeviceCallback() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.M) {
            return;
        }

        audioDeviceCallback = new AudioDeviceCallback() {
            @Override
            public void onAudioDevicesAdded(AudioDeviceInfo[] addedDevices) {
                scheduleRouteChange(AudioRouteManager.this::checkInitialRoute);
            }

            @Override
            public void onAudioDevicesRemoved(AudioDeviceInfo[] removedDevices) {
                boolean bluetoothRemoved = false;
                boolean wiredRemoved = false;
                for (AudioDeviceInfo device : removedDevices) {
                    int type = device.getType();
                    if (type == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP
                            || type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                            || type == AudioDeviceInfo.TYPE_BLE_HEADSET
                            || type == AudioDeviceInfo.TYPE_BLE_SPEAKER) {
                        bluetoothRemoved = true;
                    }
                    if (type == AudioDeviceInfo.TYPE_WIRED_HEADSET
                            || type == AudioDeviceInfo.TYPE_WIRED_HEADPHONES
                            || type == AudioDeviceInfo.TYPE_USB_HEADSET) {
                        wiredRemoved = true;
                    }
                }

                if (bluetoothRemoved) {
                    scheduleRouteChange(() -> {
                        if (!hasBluetoothAudioOutput()) {
                            Log.d(TAG, "Bluetooth audio device removed");
                            handleBluetoothDisconnected();
                        } else {
                            checkInitialRoute();
                        }
                    });
                } else if (wiredRemoved) {
                    scheduleRouteChange(() -> {
                        if (!isWiredHeadsetPresent()) {
                            Log.d(TAG, "Wired headphone device removed");
                            handleWiredHeadset(false);
                        } else {
                            checkInitialRoute();
                        }
                    });
                } else {
                    scheduleRouteChange(AudioRouteManager.this::checkInitialRoute);
                }
            }
        };
    }

    // ----------------------------
    // RECEIVER
    // ----------------------------

    private void initReceiver() {
        audioDeviceReceiver = new BroadcastReceiver() {
            @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
            @Override
            public void onReceive(Context ctx, Intent intent) {
                String action = intent.getAction();

                if (AudioManager.ACTION_HEADSET_PLUG.equals(action)) {
                    int state = intent.getIntExtra("state", -1);
                    scheduleRouteChange(() -> handleWiredHeadset(state == 1));
                }

                else if (BluetoothHeadset.ACTION_CONNECTION_STATE_CHANGED.equals(action)) {
                    int state = intent.getIntExtra(BluetoothProfile.EXTRA_STATE, -1);
                    scheduleRouteChange(() -> handleBluetoothConnectionState(state));
                }

                else if (ACTION_BLUETOOTH_ACTIVE_DEVICE_CHANGED.equals(action)) {
                    scheduleRouteChange(AudioRouteManager.this::checkInitialRoute);
                }

                else if (BluetoothAdapter.ACTION_STATE_CHANGED.equals(action)) {
                    int state = intent.getIntExtra(BluetoothAdapter.EXTRA_STATE, -1);
                    if (state == BluetoothAdapter.STATE_OFF) {
                        scheduleRouteChange(AudioRouteManager.this::handleBluetoothDisconnected);
                    }
                }

                else if (AudioManager.ACTION_SCO_AUDIO_STATE_UPDATED.equals(action)) {
                    int state = intent.getIntExtra(AudioManager.EXTRA_SCO_AUDIO_STATE, -1);
                    if (state == AudioManager.SCO_AUDIO_STATE_CONNECTED) {
                        isBluetoothConnected = true;
                        Log.d(TAG, "Bluetooth SCO connected");
                    } else if (state == AudioManager.SCO_AUDIO_STATE_DISCONNECTED && !hasBluetoothAudioOutput()) {
                        scheduleRouteChange(AudioRouteManager.this::handleBluetoothDisconnected);
                    }
                }
            }
        };
    }

    public void registerReceivers() {
        IntentFilter filter = new IntentFilter();
        filter.addAction(AudioManager.ACTION_HEADSET_PLUG);
        filter.addAction(BluetoothHeadset.ACTION_CONNECTION_STATE_CHANGED);
        filter.addAction(ACTION_BLUETOOTH_ACTIVE_DEVICE_CHANGED);
        filter.addAction(BluetoothAdapter.ACTION_STATE_CHANGED);
        filter.addAction(AudioManager.ACTION_SCO_AUDIO_STATE_UPDATED);

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            // System Bluetooth broadcasts require RECEIVER_EXPORTED on Android 13+
            context.registerReceiver(audioDeviceReceiver, filter, Context.RECEIVER_EXPORTED);
        } else {
            context.registerReceiver(audioDeviceReceiver, filter);
        }

        if (audioDeviceCallback != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            audioManager.registerAudioDeviceCallback(audioDeviceCallback, handler);
        }

        handler.postDelayed(this::checkInitialRoute, 400);
    }

    public void unregisterReceivers() {
        try {
            handler.removeCallbacksAndMessages(null);
            if (audioDeviceCallback != null && Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
                audioManager.unregisterAudioDeviceCallback(audioDeviceCallback);
            }
            context.unregisterReceiver(audioDeviceReceiver);
        } catch (Exception ignore) {}
    }

    // ----------------------------
    // DEBOUNCE ROUTE CHANGES
    // ----------------------------

    private void scheduleRouteChange(Runnable routeChange) {
        if (pendingRouteChange != null) handler.removeCallbacks(pendingRouteChange);

        pendingRouteChange = routeChange;
        handler.postDelayed(routeChange, STABILIZATION_DELAY_MS);
    }

    // ----------------------------
    // INITIAL ROUTE CHECK
    // ----------------------------

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    private void checkInitialRoute() {
        boolean wired = isWiredHeadsetPresent();

        if (wired) {
            handleWiredHeadset(true);
            return;
        }

        if (hasBluetoothAudioOutput()) {
            handleBluetoothConnected(getConnectedBluetoothName());
            return;
        }

        checkBluetoothConnection();
    }

    private boolean hasBluetoothAudioOutput() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            for (AudioDeviceInfo device : audioManager.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
                int type = device.getType();
                if (type == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP
                        || type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                        || type == AudioDeviceInfo.TYPE_BLE_HEADSET
                        || type == AudioDeviceInfo.TYPE_BLE_SPEAKER) {
                    return true;
                }
            }
        }
        return audioManager.isBluetoothA2dpOn() || audioManager.isBluetoothScoOn();
    }

    private boolean isWiredHeadsetPresent() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) {
            for (AudioDeviceInfo d : audioManager.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
                int type = d.getType();
                if (type == AudioDeviceInfo.TYPE_WIRED_HEADSET ||
                        type == AudioDeviceInfo.TYPE_WIRED_HEADPHONES ||
                        type == AudioDeviceInfo.TYPE_USB_HEADSET) {
                    return true;
                }
            }
        }
        return false;
    }

    // ----------------------------
    // WIRED HEADSET LOGIC
    // ----------------------------

    private void handleWiredHeadset(boolean connected) {
        isHeadphonesConnected = connected;

        if (connected) {
            Log.d(TAG, "Wired headphones connected");

            // Stop Bluetooth SCO if it was active
            if (isBluetoothConnected) {
                audioManager.stopBluetoothSco();
                audioManager.setBluetoothScoOn(false);
            }

            // ✅ CRITICAL FIX: Explicitly disable speakerphone for wired headphones
            audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
            clearCommunicationDevice();
            audioManager.setSpeakerphoneOn(false);  // This routes audio to headphones

            // Small delay to ensure routing is stable
            new android.os.Handler(android.os.Looper.getMainLooper()).postDelayed(() -> {
                audioManager.setSpeakerphoneOn(false);
            }, 100);

            if (listener != null) listener.onHeadphonesConnected();
        } else {
            isHeadphonesConnected = false;
            clearCommunicationDevice();
            long now = SystemClock.elapsedRealtime();
            if (now - lastHeadphoneDisconnectMs < ROUTE_EVENT_DEBOUNCE_MS) {
                return;
            }
            lastHeadphoneDisconnectMs = now;
            Log.d(TAG, "Wired headphones disconnected");
            if (listener != null) {
                listener.onHeadphonesDisconnected();
            }
        }
    }

    // ----------------------------
    // BLUETOOTH LOGIC
    // ----------------------------

    private void initBluetoothProfile() {
        BluetoothAdapter adapter = BluetoothAdapter.getDefaultAdapter();
        if (adapter == null) return;

        if (ActivityCompat.checkSelfPermission(context, Manifest.permission.BLUETOOTH_CONNECT) != PackageManager.PERMISSION_GRANTED)
            return;

        adapter.getProfileProxy(context, new BluetoothProfile.ServiceListener() {
            @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
            @Override
            public void onServiceConnected(int profile, BluetoothProfile proxy) {
                if (profile == BluetoothProfile.HEADSET) {
                    bluetoothHeadset = (BluetoothHeadset) proxy;
                    checkBluetoothConnection();
                }
            }

            @Override
            public void onServiceDisconnected(int profile) {
                if (profile == BluetoothProfile.HEADSET)
                    bluetoothHeadset = null;
            }
        }, BluetoothProfile.HEADSET);
    }

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    private void checkBluetoothConnection() {
        if (bluetoothHeadset != null &&
                !bluetoothHeadset.getConnectedDevices().isEmpty()) {

            String name = bluetoothHeadset.getConnectedDevices().get(0).getName();
            handleBluetoothConnected(name);
        }
    }

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    private void handleBluetoothConnectionState(int state) {
        if (state == BluetoothProfile.STATE_CONNECTED) {
            String name = getConnectedBluetoothName();
            handleBluetoothConnected(name);
        } else if (state == BluetoothProfile.STATE_DISCONNECTED) {
            handleBluetoothDisconnected();
        }
    }

    private void handleBluetoothConnected(String deviceName) {
        isBluetoothConnected = true;

        Log.d(TAG, "Bluetooth connected: " + deviceName);

        if (isHeadphonesConnected) {
            // Wired takes priority - do NOT start SCO
            return;
        }

        // Seamless routing: if the SCO link is already up and routed to a
        // Bluetooth device, do NOT restart it. Re-running startBluetoothSco()
        // after a stop, or re-selecting the device, can tear the link down and
        // rebuild it, which the user hears as a disconnect/reconnect whenever
        // a route event fires (e.g. minimize/resume). Just notify the listener.
        if (isBluetoothScoEstablished()) {
            audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
            audioManager.setSpeakerphoneOn(false);
            if (listener != null)
                listener.onBluetoothConnected(deviceName);
            return;
        }

        audioManager.setMode(AudioManager.MODE_IN_COMMUNICATION);
        audioManager.setSpeakerphoneOn(false);
        audioManager.startBluetoothSco();
        audioManager.setBluetoothScoOn(true);
        selectBluetoothCommunicationDevice();
        handler.postDelayed(this::selectBluetoothCommunicationDevice, 200);

        if (listener != null)
            listener.onBluetoothConnected(deviceName);
    }

    /**
     * Returns true when a Bluetooth SCO link is already established and routed
     * to a Bluetooth device, so it does not need to be torn down and rebuilt.
     */
    private boolean isBluetoothScoEstablished() {
        if (!audioManager.isBluetoothScoOn()) {
            return false;
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            AudioDeviceInfo current = audioManager.getCommunicationDevice();
            if (current == null) {
                return false;
            }
            int type = current.getType();
            return type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                    || type == AudioDeviceInfo.TYPE_BLE_HEADSET
                    || type == AudioDeviceInfo.TYPE_BLE_SPEAKER;
        }
        return true;
    }

    private void handleBluetoothDisconnected() {
        if (!hasBluetoothAudioOutput() && !isBluetoothConnected) {
            return;
        }

        long now = SystemClock.elapsedRealtime();
        if (now - lastBtDisconnectMs < ROUTE_EVENT_DEBOUNCE_MS) {
            return;
        }
        lastBtDisconnectMs = now;

        isBluetoothConnected = false;
        audioManager.stopBluetoothSco();
        audioManager.setBluetoothScoOn(false);
        clearCommunicationDevice();
        Log.d(TAG, "Bluetooth disconnected");

        if (!isHeadphonesConnected() && listener != null) {
            listener.onBluetoothDisconnected();
        }
    }

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    private String getConnectedBluetoothName() {
        if (bluetoothHeadset != null &&
                !bluetoothHeadset.getConnectedDevices().isEmpty()) {
            return bluetoothHeadset.getConnectedDevices().get(0).getName();
        }
        return "Bluetooth";
    }

    // ----------------------------
    // PUBLIC HELPERS
    // ----------------------------

    public boolean isBluetoothConnected() {
        boolean hardwareBt = hasBluetoothAudioOutput();
        if (!hardwareBt) {
            isBluetoothConnected = false;
        }
        return hardwareBt;
    }

    public boolean isHeadphonesConnected() {
        boolean hardwareWired = isWiredHeadsetPresent();
        isHeadphonesConnected = hardwareWired;
        return hardwareWired;
    }

    private void selectBluetoothCommunicationDevice() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return;

        try {
            for (AudioDeviceInfo deviceInfo : audioManager.getAvailableCommunicationDevices()) {
                int type = deviceInfo.getType();
                if (type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO
                        || type == AudioDeviceInfo.TYPE_BLE_HEADSET
                        || type == AudioDeviceInfo.TYPE_BLE_SPEAKER) {
                    boolean selected = audioManager.setCommunicationDevice(deviceInfo);
                    Log.d(TAG, "Bluetooth communication device selected=" + selected + " type=" + type);
                    if (selected) {
                        return;
                    }
                }
            }
        } catch (Exception e) {
            Log.w(TAG, "Unable to select bluetooth communication device", e);
        }
    }

    private void clearCommunicationDevice() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return;

        try {
            audioManager.clearCommunicationDevice();
        } catch (Exception e) {
            Log.w(TAG, "Unable to clear communication device", e);
        }
    }

    @RequiresPermission(Manifest.permission.BLUETOOTH_CONNECT)
    public String getCurrentRoute() {
        if (isHeadphonesConnected) return "Wired Headphones";
        if (isBluetoothConnected) return "Bluetooth: " + getConnectedBluetoothName();
        return "Speaker";
    }

    public void refresh() {
        handler.post(this::checkInitialRoute);
    }
}

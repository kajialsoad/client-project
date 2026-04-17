package com.live.luplive.live.bottomsheet;

import android.content.Context;
import android.util.Log;
import android.view.LayoutInflater;
import android.widget.FrameLayout;

import androidx.annotation.NonNull;
import androidx.databinding.DataBindingUtil;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.BottomSheetGameListBinding;
import com.live.luplive.live.adapter.GameListAdapter;
import com.live.luplive.profile.modelclass.SettingRoot;
import com.google.android.material.bottomsheet.BottomSheetBehavior;
import com.google.android.material.bottomsheet.BottomSheetDialog;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.google.gson.JsonObject;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class BottomSheetGameList {

    private static final String TAG = "BottomSheetGameList";
    private final SessionManager sessionManager;
    private BottomSheetDialog bottomSheetDialog;

    public BottomSheetGameList(@NonNull Context context, @NonNull OnGameListLister gameListLister) {
        sessionManager = new SessionManager(context);

        bottomSheetDialog = new BottomSheetDialog(context, R.style.CustomBottomSheetDialogTheme);
        if (bottomSheetDialog.getWindow() != null) {
            bottomSheetDialog.getWindow().setBackgroundDrawableResource(android.R.color.transparent);
        }

        bottomSheetDialog.setOnShowListener(dialog -> {
            BottomSheetDialog d = (BottomSheetDialog) dialog;
            FrameLayout bottomSheet = d.findViewById(com.google.android.material.R.id.design_bottom_sheet);
            if (bottomSheet != null) {
                BottomSheetBehavior.from(bottomSheet).setState(BottomSheetBehavior.STATE_EXPANDED);
            }
        });

        BottomSheetGameListBinding sheetDialogBinding = DataBindingUtil.inflate(
                LayoutInflater.from(context),
                R.layout.bottom_sheet_game_list,
                null,
                false
        );
        bottomSheetDialog.setContentView(sheetDialogBinding.getRoot());

        GameListAdapter gameListAdapter = new GameListAdapter();
        sheetDialogBinding.rvGameList.setAdapter(gameListAdapter);

        List<SettingRoot.Game> games = new ArrayList<>();
        try {
            if (sessionManager.getSetting() != null && sessionManager.getSetting().getGame() != null) {
                games.addAll(sessionManager.getSetting().getGame());
            }
        } catch (Exception e) {
            Log.e(TAG, "Error getting game list from SessionManager", e);
        }

        int size = games.size();
        Log.d(TAG, "BottomSheetGameList: getGame == " + size);

        if (!games.isEmpty()) {
            gameListAdapter.submitList(new ArrayList<>(games));
            gameListAdapter.setClickGameList((gameItem, position) -> {
                if (gameListLister != null && gameItem != null) {
                    gameListLister.onClickGame(gameItem, position);
                }
                dismiss();
            });
        }

        // Fetch external games
        RetrofitBuilder.create().getExternalGames("https://funint.site/api/games")
            .enqueue(new Callback<JsonObject>() {
                @Override
                public void onResponse(@NonNull Call<JsonObject> call, @NonNull Response<JsonObject> response) {
                    if (response.isSuccessful() && response.body() != null) {
                        JsonObject body = response.body();
                        if (body.has("status") && body.get("status").getAsBoolean() && body.has("data")) {
                            JsonArray dataArray = body.getAsJsonArray("data");
                            for (JsonElement element : dataArray) {
                                JsonObject gameObj = element.getAsJsonObject();
                                SettingRoot.Game externalGame = new SettingRoot().new Game();
                                externalGame.setId(gameObj.has("id") ? gameObj.get("id").getAsString() : "");
                                externalGame.setName(gameObj.has("name") ? gameObj.get("name").getAsString() : "");
                                externalGame.setLink(gameObj.has("curl") ? gameObj.get("curl").getAsString() : "");
                                externalGame.setImage("https://raw.githubusercontent.com/kajialsoad/LUP-MAIN-UPDATE-/master/LupLiveas/app/src/main/res/drawable-xxhdpi/ic_launcher.png"); // Using a valid fallback image
                                games.add(externalGame);
                            }
                            gameListAdapter.submitList(new ArrayList<>(games));
                            gameListAdapter.setClickGameList((gameItem, position) -> {
                                if (gameListLister != null && gameItem != null) {
                                    gameListLister.onClickGame(gameItem, position);
                                }
                                dismiss();
                            });
                        }
                    }
                }

                @Override
                public void onFailure(@NonNull Call<JsonObject> call, @NonNull Throwable t) {
                    Log.e(TAG, "Failed to fetch external games", t);
                }
            });

        sheetDialogBinding.btnClose.setOnClickListener(v -> bottomSheetDialog.dismiss());

        bottomSheetDialog.show();
    }

    private void dismiss() {
        if (bottomSheetDialog != null && bottomSheetDialog.isShowing()) {
            bottomSheetDialog.dismiss();
        }
    }

    public interface OnGameListLister {
        void onClickGame(SettingRoot.Game gameItem, int position);
    }
}

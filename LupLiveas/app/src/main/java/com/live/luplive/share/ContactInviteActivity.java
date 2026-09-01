package com.live.luplive.share;

import android.Manifest;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.database.Cursor;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.ContactsContract;
import android.text.Editable;
import android.text.TextWatcher;
import android.util.Log;
import android.view.View;
import android.widget.EditText;
import android.widget.TextView;
import android.widget.Toast;

import androidx.core.content.ContextCompat;
import androidx.recyclerview.widget.RecyclerView;

import com.google.gson.JsonObject;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.activity.BaseActivity;
import com.live.luplive.modelclass.RestResponse;
import com.live.luplive.retrofit.RetrofitBuilder;
import com.live.luplive.share.adapter.PhoneContactsAdapter;
import com.live.luplive.share.model.PhoneContact;
import com.live.luplive.share.model.SentPhonesRoot;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class ContactInviteActivity extends BaseActivity {
    private static final String TAG = "ContactInviteActivity";

    private SessionManager sessionManager;
    private PhoneContactsAdapter adapter;
    private TextView tvEmptyContacts;

    private final List<PhoneContact> allContacts = new ArrayList<>();
    private final Set<String> invitedPhones = new HashSet<>();
    private String inviteLink = "";
    private String inviteCode = "";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_contact_invite);

        sessionManager = new SessionManager(this);
        inviteLink = getIntent().getStringExtra("inviteLink");
        inviteCode = getIntent().getStringExtra("inviteCode");
        if (inviteLink == null) inviteLink = "";
        if (inviteCode == null) inviteCode = "";

        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
        tvEmptyContacts = findViewById(R.id.tvEmptyContacts);

        RecyclerView rvContacts = findViewById(R.id.rvContacts);
        adapter = new PhoneContactsAdapter(this::sendContactInvite);
        rvContacts.setAdapter(adapter);

        EditText etSearch = findViewById(R.id.etSearchContact);
        etSearch.addTextChangedListener(new TextWatcher() {
            @Override
            public void beforeTextChanged(CharSequence s, int start, int count, int after) {}

            @Override
            public void onTextChanged(CharSequence s, int start, int before, int count) {
                filterContacts(s.toString());
            }

            @Override
            public void afterTextChanged(Editable s) {}
        });

        if (ContextCompat.checkSelfPermission(this, Manifest.permission.READ_CONTACTS)
                != PackageManager.PERMISSION_GRANTED) {
            Toast.makeText(this, "Contact permission is required", Toast.LENGTH_SHORT).show();
            finish();
            return;
        }

        loadSentPhonesThenContacts();
    }

    private void loadSentPhonesThenContacts() {
        String userId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        if (userId.isEmpty()) {
            loadDeviceContacts();
            return;
        }

        RetrofitBuilder.create().getSentInvitePhones(userId).enqueue(new Callback<SentPhonesRoot>() {
            @Override
            public void onResponse(Call<SentPhonesRoot> call, Response<SentPhonesRoot> response) {
                if (response.isSuccessful() && response.body() != null && response.body().isStatus()) {
                    invitedPhones.clear();
                    invitedPhones.addAll(response.body().getData());
                }
                loadDeviceContacts();
            }

            @Override
            public void onFailure(Call<SentPhonesRoot> call, Throwable t) {
                Log.e(TAG, "getSentInvitePhones failed", t);
                loadDeviceContacts();
            }
        });
    }

    private void loadDeviceContacts() {
        new Thread(() -> {
            List<PhoneContact> loaded = new ArrayList<>();
            Set<String> seen = new HashSet<>();

            try (Cursor cursor = getContentResolver().query(
                    ContactsContract.CommonDataKinds.Phone.CONTENT_URI,
                    new String[]{
                            ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME,
                            ContactsContract.CommonDataKinds.Phone.NUMBER
                    },
                    null,
                    null,
                    ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME + " ASC"
            )) {
                if (cursor != null) {
                    int nameIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.DISPLAY_NAME);
                    int phoneIdx = cursor.getColumnIndex(ContactsContract.CommonDataKinds.Phone.NUMBER);
                    while (cursor.moveToNext()) {
                        String name = nameIdx >= 0 ? cursor.getString(nameIdx) : "";
                        String phone = phoneIdx >= 0 ? cursor.getString(phoneIdx) : "";
                        String normalized = normalizePhone(phone);
                        if (normalized.isEmpty() || seen.contains(normalized)) {
                            continue;
                        }
                        seen.add(normalized);
                        PhoneContact contact = new PhoneContact(name, phone, normalized);
                        contact.setInvited(invitedPhones.contains(normalized));
                        loaded.add(contact);
                    }
                }
            } catch (SecurityException e) {
                Log.e(TAG, "Contact read denied", e);
                new Handler(Looper.getMainLooper()).post(() -> {
                    Toast.makeText(this, "Contact permission is required", Toast.LENGTH_SHORT).show();
                    finish();
                });
                return;
            }

            new Handler(Looper.getMainLooper()).post(() -> {
                allContacts.clear();
                allContacts.addAll(loaded);
                filterContacts("");
            });
        }).start();
    }

    private void filterContacts(String query) {
        String q = query == null ? "" : query.trim().toLowerCase();
        List<PhoneContact> filtered = new ArrayList<>();
        for (PhoneContact contact : allContacts) {
            if (q.isEmpty()
                    || contact.getName().toLowerCase().contains(q)
                    || contact.getPhone().contains(q)
                    || contact.getNormalizedPhone().contains(q)) {
                filtered.add(contact);
            }
        }
        adapter.setData(filtered);
        tvEmptyContacts.setVisibility(filtered.isEmpty() ? View.VISIBLE : View.GONE);
    }

    private void sendContactInvite(PhoneContact contact, int position) {
        String userId = sessionManager.getUser() != null ? sessionManager.getUser().getId() : "";
        if (userId.isEmpty()) {
            Toast.makeText(this, "Please login first", Toast.LENGTH_SHORT).show();
            return;
        }

        JsonObject json = new JsonObject();
        json.addProperty("userId", userId);
        json.addProperty("receiverPhone", contact.getNormalizedPhone());
        json.addProperty("receiverName", contact.getName());
        json.addProperty("source", "contacts");

        RetrofitBuilder.create().sendContactInvite(json).enqueue(new Callback<RestResponse>() {
            @Override
            public void onResponse(Call<RestResponse> call, Response<RestResponse> response) {
                RestResponse body = response.body();
                if (body != null && body.isStatus()) {
                    invitedPhones.add(contact.getNormalizedPhone());
                    adapter.markInvited(position);
                    openSmsInvite(contact);
                    Toast.makeText(ContactInviteActivity.this, "Invitation sent to " + contact.getName(), Toast.LENGTH_SHORT).show();
                    return;
                }
                String message = body != null && body.getMessage() != null ? body.getMessage() : "Could not send invite";
                Toast.makeText(ContactInviteActivity.this, message, Toast.LENGTH_SHORT).show();
            }

            @Override
            public void onFailure(Call<RestResponse> call, Throwable t) {
                Toast.makeText(ContactInviteActivity.this, "Could not send invite", Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void openSmsInvite(PhoneContact contact) {
        String body = "🎉 Join Lov Life with me!\nLive, Voice Room, Chat, Gifts and Entertainment all in one place!\n\nJoin Now: " + inviteLink;
        if (inviteCode != null && !inviteCode.isEmpty()) {
            body += "\nInvite Code: " + inviteCode;
        }
        try {
            Intent smsIntent = new Intent(Intent.ACTION_VIEW);
            smsIntent.setData(Uri.parse("smsto:" + contact.getPhone()));
            smsIntent.putExtra("sms_body", body);
            startActivity(smsIntent);
        } catch (Exception e) {
            Log.e(TAG, "SMS app not available", e);
        }
    }

    static String normalizePhone(String phone) {
        if (phone == null) return "";
        String digits = phone.replaceAll("\\D", "");
        if (digits.length() > 10) {
            return digits.substring(digits.length() - 10);
        }
        return digits;
    }
}

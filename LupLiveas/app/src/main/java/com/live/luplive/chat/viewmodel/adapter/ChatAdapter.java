package com.live.luplive.chat.viewmodel.adapter;

import android.content.Context;
import android.content.res.ColorStateList;
import android.util.Log;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.appcompat.widget.AppCompatImageView;
import androidx.core.content.ContextCompat;
import androidx.core.view.ViewCompat;
import androidx.recyclerview.widget.RecyclerView;

import com.bumptech.glide.Glide;
import com.live.luplive.BuildConfig;
import com.live.luplive.MainApplication;
import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.chat.modelclass.ChatItem;
import com.live.luplive.databinding.ItemChatGiftBinding;
import com.live.luplive.databinding.ItemChatImageBinding;
import com.live.luplive.databinding.ItemChatRelationshipBinding;
import com.live.luplive.databinding.ItemChatStikerBinding;
import com.live.luplive.databinding.ItemChatTextBinding;
import com.live.luplive.socket.MySocketManager;

import org.json.JSONException;
import org.json.JSONObject;

import android.text.SpannableString;
import android.text.Spanned;
import android.text.style.ForegroundColorSpan;
import android.text.style.UnderlineSpan;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public class ChatAdapter extends RecyclerView.Adapter<RecyclerView.ViewHolder> {

    private static final int PHOTO_TYPE = 1;
    private static final int EMOJI_TYPE = 2;
    private static final int TEXT_TYPE = 3;
    private static final int GIFT_TYPE = 4;
    private static final int RELATIONSHIP_TYPE = 5;
    private static final String TAG = "ChatAdapter";
    private Context context;
    String localUserId = "";
    private List<ChatItem> chatDummyList = new ArrayList<>();
    private String guestUserName;
    private String guestUserImage;
    private String localUserName;
    private String localUserImage;
    private String guestUserAvatarImage;
    private String localUserAvatarImage;

    OnChatItemClickLister onChatItemClickLister;
    private SessionManager sessionManager;

    public OnChatItemClickLister getOnChatItemClickLister() {
        return onChatItemClickLister;
    }

    public void setOnChatItemClickLister(OnChatItemClickLister onChatItemClickLister) {
        this.onChatItemClickLister = onChatItemClickLister;
    }

    @Override
    public int getItemViewType(int position) {
//        Log.d("TAG", "getItemViewType: " + chatDummyList.get(position).getMessageType());

        ChatItem item = chatDummyList.get(position);
        String type = item.getMessageType();
        if (type == null) return TEXT_TYPE;

        switch (type) {
            case "message":
                return TEXT_TYPE;
            case "image":
                return PHOTO_TYPE;
            case "sticker":
            case "emoji":
                return EMOJI_TYPE;
            case "chatGift":     // NEW
                return GIFT_TYPE;
            case "relationship":
                return RELATIONSHIP_TYPE;
            default:
                return TEXT_TYPE;
        }
    }

    @Override
    public RecyclerView.ViewHolder onCreateViewHolder(ViewGroup parent, int viewType) {
        context = parent.getContext();
        if (sessionManager == null) {
            sessionManager = new SessionManager(context.getApplicationContext());
        }
        LayoutInflater inflater = LayoutInflater.from(parent.getContext());

        if (viewType == TEXT_TYPE) {
            return new ChatTextViewHolder(inflater.inflate(R.layout.item_chat_text, parent, false));
        } else if (viewType == PHOTO_TYPE) {
            return new ChatImageViewHolder(inflater.inflate(R.layout.item_chat_image, parent, false));
        } else if (viewType == EMOJI_TYPE) {
            return new ChatStikerViewHolder(inflater.inflate(R.layout.item_chat_stiker, parent, false));
        } else if (viewType == GIFT_TYPE) { // NEW
            return new ChatGiftViewHolder(inflater.inflate(R.layout.item_chat_gift, parent, false));
        } else if (viewType == RELATIONSHIP_TYPE) {
            return new ChatRelationshipViewHolder(inflater.inflate(R.layout.item_chat_relationship, parent, false));
        } else {
            // Fallback
            return new ChatTextViewHolder(inflater.inflate(R.layout.item_chat_text, parent, false));
        }
    }

    @Override
    public void onBindViewHolder(RecyclerView.ViewHolder holder, int position) {

        ChatItem chatItem = chatDummyList.get(position);
        int vt = getItemViewType(position);
        if (vt == TEXT_TYPE) {
            ((ChatTextViewHolder) holder).setData(position);
        } else if (vt == PHOTO_TYPE) {
            ((ChatImageViewHolder) holder).setData(position);
        } else if (vt == EMOJI_TYPE) {
            ((ChatStikerViewHolder) holder).setData(position);
        } else if (vt == GIFT_TYPE) {  // NEW
            ((ChatGiftViewHolder) holder).setData(position);
        } else if (vt == RELATIONSHIP_TYPE) {
            ((ChatRelationshipViewHolder) holder).setData(position);
        }

        emitMessageReadStatus(chatItem.getId());
    }

    @Override
    public int getItemCount() {
        return chatDummyList.size();
    }

    public void addData(List<ChatItem> chatDummyList) {
        int start = this.chatDummyList.size();
        this.chatDummyList.addAll(chatDummyList);
        notifyItemRangeInserted(start, chatDummyList.size());
    }

    public void initGuestUser(String guestUserName, String guestUserDummy, String guestAvatarImage) {
        Log.d("TAG", "initGuestUserImage: " + guestUserDummy);
        this.guestUserName = guestUserName;
        this.guestUserImage = guestUserDummy;
        this.guestUserAvatarImage = guestAvatarImage;
    }

    public void initLocalUser(String localUserName, String userDummy, String userAvatarImage) {
        this.localUserName = localUserName;
        this.localUserAvatarImage = userAvatarImage;
        this.localUserImage = userDummy;
    }

    public void initLocalUserId(String localUserId) {
        this.localUserId = localUserId;
    }

    public void addSingleChat(ChatItem chatUserItem) {
        if (chatUserItem == null) return;

        // Drop duplicates: server now sends a stable _id, but echoes, reloads
        // and re-registered socket handlers could still re-deliver the same
        // message. Guard by _id first, then fall back to a content match on the
        // most recent items (covers payloads that still lack an _id).
        if (isDuplicateChat(chatUserItem)) {
            Log.d(TAG, "addSingleChat: duplicate skipped");
            return;
        }

        chatDummyList.add(0, chatUserItem);
        notifyItemInserted(0);

    }

    private boolean isDuplicateChat(ChatItem candidate) {
        String candidateId = candidate.getId();

        if (candidateId != null && !candidateId.isEmpty()) {
            for (ChatItem existing : chatDummyList) {
                if (candidateId.equals(existing.getId())) {
                    return true;
                }
            }
            return false;
        }

        // No id available: only de-duplicate plain text/image messages, which
        // are the ones that can be echoed without an _id. Gifts, relationship
        // cards and other special items must NEVER be content-deduped here
        // (e.g. sending the same gift twice in a row is perfectly valid and
        // those items carry no message/date to compare).
        String type = candidate.getMessageType();
        boolean dedupableType = "message".equals(type) || "image".equals(type);
        if (!dedupableType) {
            return false;
        }

        int checkLimit = Math.min(chatDummyList.size(), 5);
        for (int i = 0; i < checkLimit; i++) {
            ChatItem existing = chatDummyList.get(i);
            if (existing.getId() != null && !existing.getId().isEmpty()) {
                continue;
            }
            if (sameValue(existing.getSenderId(), candidate.getSenderId())
                    && sameValue(existing.getMessageType(), candidate.getMessageType())
                    && sameValue(existing.getMessage(), candidate.getMessage())
                    && sameValue(existing.getImage(), candidate.getImage())
                    && sameValue(existing.getDate(), candidate.getDate())) {
                return true;
            }
        }
        return false;
    }

    private boolean sameValue(String a, String b) {
        if (a == null) return b == null;
        return a.equals(b);
    }

    public void removeSingleItem(int position) {
        chatDummyList.remove(chatDummyList.get(position));
        notifyDataSetChanged();
    }

    public void clear() {
        chatDummyList.clear();
        notifyDataSetChanged();
    }

    public void notifySingleItemChanged(int position) {
        if (position >= 0 && position < chatDummyList.size()) {
            notifyItemChanged(position);
        }
    }

    public void syncRelationshipCardState(String requestId, String status, boolean canRespond) {
        if (requestId == null || requestId.trim().isEmpty()) {
            return;
        }

        String safeRequestId = requestId.trim();
        for (int i = 0; i < chatDummyList.size(); i++) {
            ChatItem item = chatDummyList.get(i);
            ChatItem.RelationshipMeta meta = item.getRelationshipMeta();
            if (meta == null || meta.getRequestId() == null) {
                continue;
            }

            if (safeRequestId.equals(meta.getRequestId().trim())) {
                meta.setStatus(status);
                meta.setCanRespond(canRespond);
                notifyItemChanged(i);
            }
        }
    }

    public interface OnChatItemClickLister {
        void onLongPress(ChatItem chatDummy, int position);

        void onImageClick(ChatItem chatDummy, int position, AppCompatImageView mainImage);

        void onRelationshipAction(ChatItem chatDummy, int position, String action);

        void onRoomInviteClick(ChatItem chatDummy, String urlOrText);
    }

    public class ChatTextViewHolder extends RecyclerView.ViewHolder {
        ItemChatTextBinding binding;

        public ChatTextViewHolder(View itemView) {
            super(itemView);
            binding = ItemChatTextBinding.bind(itemView);
        }

        public void setData(int position) {
            ChatItem chatDummy = chatDummyList.get(position);
            binding.imgUser1.setUserImage(guestUserImage, guestUserAvatarImage, 10);
            binding.imgUser2.setUserImage(localUserImage, localUserAvatarImage, 10);

            boolean isLocal = localUserId != null && localUserId.equals(chatDummy.getSenderId());
            if (isLocal) {  // match with local means sender is local user
                binding.imgUser1.setVisibility(View.INVISIBLE);
                binding.imgUser2.setVisibility(View.VISIBLE);
                binding.space2.setVisibility(View.GONE);
                binding.space1.setVisibility(View.VISIBLE);
                binding.tvText.setBackground(ContextCompat.getDrawable(context, R.drawable.bg_chat_right));
                binding.tvText.setTextColor(ContextCompat.getColor(context, R.color.white));
                binding.tvText.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.tintColor));
            } else {
                binding.imgUser2.setVisibility(View.INVISIBLE);
                binding.imgUser1.setVisibility(View.VISIBLE);
                binding.space1.setVisibility(View.GONE);
                binding.space2.setVisibility(View.VISIBLE);
                binding.tvText.setTextColor(ContextCompat.getColor(context, R.color.white));
                binding.tvText.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.pink));
                binding.tvText.setBackground(ContextCompat.getDrawable(context, R.drawable.bg_chat_left));
            }

            String rawMessage = chatDummy.getMessage() != null ? chatDummy.getMessage() : "";
            boolean isRoomInvite = rawMessage.contains("admin.luplive.com/invite")
                    || rawMessage.contains("luplive://room")
                    || rawMessage.contains("Join my Live Room")
                    || rawMessage.contains("Join Now:");

            if (isRoomInvite) {
                SpannableString spannable = new SpannableString(rawMessage);
                Pattern urlPattern = Pattern.compile("(https?://[\\w\\-._~:/?#\\[\\]@!$&'()*+,;=%]+|luplive://[\\w\\-._~:/?#\\[\\]@!$&'()*+,;=%]+)");
                Matcher matcher = urlPattern.matcher(rawMessage);
                while (matcher.find()) {
                    int start = matcher.start();
                    int end = matcher.end();
                    spannable.setSpan(new UnderlineSpan(), start, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                    spannable.setSpan(new ForegroundColorSpan(ContextCompat.getColor(context, R.color.yellow)), start, end, Spanned.SPAN_EXCLUSIVE_EXCLUSIVE);
                }
                binding.tvText.setText(spannable);

                View.OnClickListener inviteClickListener = v -> {
                    if (onChatItemClickLister != null) {
                        onChatItemClickLister.onRoomInviteClick(chatDummy, rawMessage);
                    }
                };
                binding.tvText.setOnClickListener(inviteClickListener);
                binding.getRoot().setOnClickListener(inviteClickListener);
            } else {
                binding.tvText.setText(rawMessage);
                binding.tvText.setOnClickListener(null);
                binding.getRoot().setOnClickListener(null);
            }

            View.OnLongClickListener longClickListener = v -> {
                if (localUserId != null && localUserId.equals(chatDummy.getSenderId()) && onChatItemClickLister != null) {
                    onChatItemClickLister.onLongPress(chatDummy, position);
                }
                return true;
            };
            binding.getRoot().setOnLongClickListener(longClickListener);
            binding.tvText.setOnLongClickListener(longClickListener);
        }
    }

    public class ChatStikerViewHolder extends RecyclerView.ViewHolder {
        ItemChatStikerBinding binding;

        public ChatStikerViewHolder(View itemView) {
            super(itemView);
            binding = ItemChatStikerBinding.bind(itemView);
        }

        public void setData(int position) {
            ChatItem chatDummy = chatDummyList.get(position);
            binding.imgUser1.setUserImage(guestUserImage, guestUserAvatarImage, 10);
            binding.imgUser2.setUserImage(localUserImage, localUserAvatarImage, 10);
            Glide.with(itemView).load(chatDummy.getImage())
                    .apply(MainApplication.requestOptions)
                    .into(binding.tvImage);


            boolean isLocal = localUserId != null && localUserId.equals(chatDummy.getSenderId());
            if (isLocal) {
                binding.imgUser1.setVisibility(View.INVISIBLE);
                binding.imgUser2.setVisibility(View.VISIBLE);
                binding.space2.setVisibility(View.GONE);
                binding.space1.setVisibility(View.VISIBLE);
                binding.tvImage.setBackground(ContextCompat.getDrawable(context, R.drawable.bg_chat_right));
                binding.tvImage.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.tintColor));

            } else {
                binding.imgUser2.setVisibility(View.INVISIBLE);
                binding.imgUser1.setVisibility(View.VISIBLE);
                binding.space1.setVisibility(View.GONE);
                binding.space2.setVisibility(View.VISIBLE);
                binding.tvImage.setBackground(ContextCompat.getDrawable(context, R.drawable.bg_chat_left));
            }
        }
    }

    private void emitMessageReadStatus(String messageId) {
        JSONObject jsonObject = new JSONObject();
        try {
            jsonObject.put("messageId", messageId);
            MySocketManager.getInstance().getSocket().emit("messageReadStatus", jsonObject);
            Log.d(TAG, "Emitted messageReadStatus for: " + messageId);
        } catch (JSONException e) {
            e.printStackTrace();
        }
    }

    public class ChatImageViewHolder extends RecyclerView.ViewHolder {
        ItemChatImageBinding binding;

        public ChatImageViewHolder(View itemView) {
            super(itemView);
            binding = ItemChatImageBinding.bind(itemView);
        }

        public void setData(int position) {
            ChatItem chatDummy = chatDummyList.get(position);

            binding.imgUser1.setUserImage(guestUserImage, guestUserAvatarImage, 10);
            binding.imgUser2.setUserImage(localUserImage, localUserAvatarImage, 10);
            Glide.with(itemView).load(BuildConfig.BASE_URL + chatDummy.getImage())
                    .placeholder(R.drawable.placeholder_live)
                    .into(binding.mainImage);
            binding.mainImage.setAdjustViewBounds(true);

            boolean isLocal = localUserId != null && localUserId.equals(chatDummy.getSenderId());
            if (isLocal) {  // match with local means sender is local user
                binding.imgUser1.setVisibility(View.INVISIBLE);
                binding.imgUser2.setVisibility(View.VISIBLE);
                binding.space2.setVisibility(View.GONE);
                binding.space1.setVisibility(View.VISIBLE);
                binding.lytMain.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.tintColor));
            } else {
                binding.imgUser2.setVisibility(View.INVISIBLE);
                binding.imgUser1.setVisibility(View.VISIBLE);
                binding.space1.setVisibility(View.GONE);
                binding.space2.setVisibility(View.VISIBLE);
                binding.lytMain.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.white));
            }

            ViewCompat.setTransitionName(binding.mainImage, "sharedImage_" + position);
            binding.getRoot().setOnClickListener(view -> {
                if (onChatItemClickLister != null) {
                    onChatItemClickLister.onImageClick(chatDummy, position, binding.mainImage);
                }
            });

            binding.getRoot().setOnLongClickListener(v -> {
                if (localUserId != null && localUserId.equals(chatDummy.getSenderId()) && onChatItemClickLister != null) {
                    onChatItemClickLister.onLongPress(chatDummy, position);
                }
                return true;
            });

        }
    }

    public class ChatGiftViewHolder extends RecyclerView.ViewHolder {
        ItemChatGiftBinding binding;

        public ChatGiftViewHolder(View itemView) {
            super(itemView);
            binding = ItemChatGiftBinding.bind(itemView);
        }

        public void setData(int position) {
            ChatItem chatDummy = chatDummyList.get(position);

            // 1) Avatars
            binding.imgUser1.setUserImage(guestUserImage, guestUserAvatarImage, 10);
            binding.imgUser2.setUserImage(localUserImage, localUserAvatarImage, 10);

            // 2) Align + tint
            boolean isLocal = localUserId != null && localUserId.equals(chatDummy.getSenderId());
            if (isLocal) {
                binding.imgUser1.setVisibility(View.INVISIBLE);
                binding.imgUser2.setVisibility(View.VISIBLE);
                binding.space2.setVisibility(View.GONE);
                binding.space1.setVisibility(View.VISIBLE);
                binding.lytMain.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.tintColor));

                String safeLocalName = localUserName != null ? localUserName : "You";
                String giftNote = "\uD83C\uDF81 " + safeLocalName + " sent a gift";
                binding.giftNote.setText(giftNote);
            } else {
                binding.imgUser2.setVisibility(View.INVISIBLE);
                binding.imgUser1.setVisibility(View.VISIBLE);
                binding.space1.setVisibility(View.GONE);
                binding.space2.setVisibility(View.VISIBLE);
                binding.lytMain.setBackgroundTintList(ContextCompat.getColorStateList(context, R.color.white));

                String safeGuestName = guestUserName != null ? guestUserName : "You";
                String giftNote = "\uD83C\uDF81 " + safeGuestName + " sent a gift";
                binding.giftNote.setText(giftNote);
            }

            // 4) Reset media views (avoid recycler ghosts)
            binding.giftSvga.stopAnimation();
            binding.giftSvga.clear();
            binding.giftSvga.setVisibility(View.GONE);
            binding.giftImage.setVisibility(View.VISIBLE);

            Log.d(TAG, "setData: ==> getGiftImage " +chatDummy.getGiftImage());
            Log.d(TAG, "setData: ==> getSvgaImage " +chatDummy.getSvgaImage());
            Log.d(TAG, "setData: ==> getGiftsvgaImage " +chatDummy.getGiftsvgaImage());

            // 5) Pick the best static image to show
            String thumbRel = chatDummy.getGiftsvgaImage();

            if (thumbRel == null) {
                String imageUrl = (chatDummy.getType() == 2) ? chatDummy.getGiftsvgaImage() : chatDummy.getGiftImage();
                if (imageUrl != null && !imageUrl.isEmpty()) {
                    String url = BuildConfig.BASE_URL + imageUrl;
                    if (chatDummy.getType() == 2) {
                        Glide.with(binding.getRoot())
                                .load(url)
                                .placeholder(R.drawable.gift_placeholder)
//                                .thumbnail(Glide.with(context).load(R.drawable.loadergif))
                                .centerCrop()
                                .into(binding.giftImage);
                    } else {
                        Glide.with(binding.getRoot())
                                .load(url)
                                .apply(MainApplication.requestOptions)
                                .placeholder(R.drawable.gift_placeholder)
//                                .thumbnail(Glide.with(context).load(R.drawable.loadergif))
                                .into(binding.giftImage);
                    }
                }

                return;
            }

            String imageRel = chatDummy.getGiftImage();
            String url = null;

            if (thumbRel != null && !thumbRel.trim().isEmpty()) {
                url = BuildConfig.BASE_URL + thumbRel;         // prefer explicit thumbnail
            } else if (imageRel != null && !imageRel.trim().isEmpty() && !imageRel.toLowerCase().endsWith(".svga")) {
                url = BuildConfig.BASE_URL + imageRel;         // fallback to static if not .svga
            }

            // 6) Load thumbnail (or placeholder if nothing available)
            Glide.with(itemView)
                    .load(url)                                    // may be null → Glide shows placeholder
                    .placeholder(R.drawable.gift_placeholder)
                    .error(R.drawable.gift_placeholder)
                    .dontAnimate()
                    .into(binding.giftImage);


            // Long press
           /* binding.getRoot().setOnLongClickListener(v -> {
                if (onChatItemClickLister != null && chatDummy.getSenderId().equals(localUserId)) {
                    onChatItemClickLister.onLongPress(chatDummy, position);
                }
                return true;
            });*/
        }
    }

    public class ChatRelationshipViewHolder extends RecyclerView.ViewHolder {
        ItemChatRelationshipBinding binding;

        public ChatRelationshipViewHolder(View itemView) {
            super(itemView);
            binding = ItemChatRelationshipBinding.bind(itemView);
        }

        public void setData(int position) {
            ChatItem chatDummy = chatDummyList.get(position);
            ChatItem.RelationshipMeta meta = chatDummy.getRelationshipMeta();

            binding.imgUser1.setUserImage(guestUserImage, guestUserAvatarImage, 10);
            binding.imgUser2.setUserImage(localUserImage, localUserAvatarImage, 10);

            boolean isLocal = chatDummy.getSenderId() != null && chatDummy.getSenderId().equals(localUserId);
            if (isLocal) {
                binding.imgUser1.setVisibility(View.INVISIBLE);
                binding.imgUser2.setVisibility(View.VISIBLE);
                binding.space2.setVisibility(View.GONE);
                binding.space1.setVisibility(View.VISIBLE);
            } else {
                binding.imgUser2.setVisibility(View.INVISIBLE);
                binding.imgUser1.setVisibility(View.VISIBLE);
                binding.space1.setVisibility(View.GONE);
                binding.space2.setVisibility(View.VISIBLE);
            }

            String relationLabel = meta != null && meta.getRelationLabel() != null && !meta.getRelationLabel().trim().isEmpty()
                    ? meta.getRelationLabel()
                    : "Invite";
            String status = meta != null && meta.getStatus() != null && !meta.getStatus().trim().isEmpty()
                    ? meta.getStatus().trim().toLowerCase(Locale.US)
                    : "pending";

            binding.tvBadge.setText(relationLabel + " Card");
            binding.tvTitle.setText(buildRelationshipTitle(meta));
            binding.tvSubtitle.setText(chatDummy.getMessage() != null ? chatDummy.getMessage() : "");
            binding.tvStatus.setText(buildStatusText(status));
            binding.tvStatus.setBackgroundTintList(ColorStateList.valueOf(resolveStatusColor(status)));

            boolean canRespond = meta != null
                    && meta.isCanRespond()
                    && meta.getActionUserId() != null
                    && meta.getActionUserId().equals(localUserId)
                    && "pending".equals(status);
            binding.layoutActions.setVisibility(canRespond ? View.VISIBLE : View.GONE);

            String eventType = meta != null && meta.getEventType() != null
                    ? meta.getEventType().trim()
                    : (meta != null && meta.getRelationType() != null ? meta.getRelationType().trim() : "");
            boolean isRoleOrHostInvite = "host_invite".equalsIgnoreCase(eventType)
                    || "role_activation".equalsIgnoreCase(eventType)
                    || "agency_invite".equalsIgnoreCase(eventType);
            binding.btnAccept.setText("Accept");
            binding.btnReject.setText(isRoleOrHostInvite ? "Decline" : "Reject");

            binding.btnAccept.setOnClickListener(v -> {
                if (onChatItemClickLister != null) {
                    onChatItemClickLister.onRelationshipAction(chatDummy, position, "accept");
                }
            });

            binding.btnReject.setOnClickListener(v -> {
                if (onChatItemClickLister != null) {
                    onChatItemClickLister.onRelationshipAction(chatDummy, position, "reject");
                }
            });
        }

        private String buildRelationshipTitle(ChatItem.RelationshipMeta meta) {
            String actorName = meta != null && meta.getActorName() != null && !meta.getActorName().trim().isEmpty()
                    ? meta.getActorName().trim()
                    : "User";
            String actorUniqueId = meta != null && meta.getActorUniqueId() != null ? meta.getActorUniqueId().trim() : "";
            if (!actorUniqueId.isEmpty()) {
                return actorName + " (ID: " + actorUniqueId + ")";
            }
            return actorName;
        }

        private String buildStatusText(String status) {
            if ("accepted".equals(status)) {
                return "Accepted";
            }
            if ("rejected".equals(status)) {
                return "Rejected";
            }
            if ("expired".equals(status)) {
                return "Expired";
            }
            return "Pending";
        }

        private int resolveStatusColor(String status) {
            if ("accepted".equals(status)) {
                return ContextCompat.getColor(context, R.color.status_accepted);
            }
            if ("rejected".equals(status)) {
                return ContextCompat.getColor(context, R.color.status_declined);
            }
            if ("expired".equals(status)) {
                return ContextCompat.getColor(context, R.color.status_unknown);
            }
            return ContextCompat.getColor(context, R.color.status_pending);
        }
    }

    @Override
    public void onViewRecycled(@NonNull RecyclerView.ViewHolder holder) {
        super.onViewRecycled(holder);
        if (holder instanceof ChatGiftViewHolder) {
            ChatGiftViewHolder h = (ChatGiftViewHolder) holder;
            h.binding.giftSvga.stopAnimation();
            h.binding.giftSvga.clear();
        }
    }
}

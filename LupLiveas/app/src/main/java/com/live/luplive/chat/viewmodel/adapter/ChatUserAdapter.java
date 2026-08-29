package com.live.luplive.chat.viewmodel.adapter;

import static android.view.View.GONE;
import static android.view.View.VISIBLE;

import android.app.Activity;
import android.content.Context;
import android.graphics.Picture;
import android.graphics.drawable.PictureDrawable;
import android.os.AsyncTask;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.DiffUtil;
import androidx.recyclerview.widget.ListAdapter;
import androidx.recyclerview.widget.RecyclerView;

import com.caverock.androidsvg.SVG;
import com.live.luplive.chat.modelclass.ChatUserListRoot;
import com.live.luplive.databinding.ItemChatUsersBinding;

import java.net.URL;

public class ChatUserAdapter extends ListAdapter<ChatUserListRoot.ChatUserItem, ChatUserAdapter.ChatUserViewHolder> {

    private OnClickListener onClickListener;
    private Context context;

    private static final String[] FAKE_MESSAGES = new String[]{
            "Hi there! 👋",
            "Loved your profile!",
            "New here—say hello!",
            "Up for a quick chat?",
            "Hey! 😊",
            "How’s your day going?",
            "You seem interesting 👀",
            "What brings you here?",
            "Nice to meet you! 🙌",
            "Hello stranger 😄",
            "Coffee or tea person? ☕🍵",
            "This app just got better 😉",
            "So… what’s your story?",
            "Hey hey! ✨",
            "Looking forward to chatting!",
            "You have good vibes 🌟",
            "Hi! Wanna connect?",
            "Glad we matched 😍",
            "Hey, how’s life treating you?",
            "Big smile for you 😁",
            "You just popped up on my screen 👌",
            "Is it me, or did we just become best friends? 😂",
            "I was hoping we’d match 💫",
            "You look like someone fun to talk to 😏",
            "Here I am! What’s your excuse? 😜",
            "Guess what? You’re my first message today 📩",
            "Do you believe in coincidences or fate? ✨",
            "I think you owe me a hello 😇",
            "Not gonna lie, your profile stood out 🔥",
            "Okay, your smile is contagious 😍"
    };

    private static final String[] FAKE_TIMES = new String[]{
            "Just now",
            "A moment ago",
            "1 min ago",
            "2 mins ago",
            "5 mins ago",
            "10 mins ago",
            "15 mins ago",
            "30 mins ago",
            "45 mins ago",
            "About an hour ago",
            "1 hour ago",
            "2 hours ago",
            "3 hours ago",
            "Earlier today",
            "Today",
            "Yesterday",
            "The other day",
            "2 days ago",
            "3 days ago",
            "Last week",
            "A few days ago",
            "2 weeks ago",
            "Last month",
            "Some time ago",
            "A while ago",
            "Long ago"
    };

    public interface OnClickListener {
        void onClick(int position, ChatUserListRoot.ChatUserItem user);
    }

    public ChatUserAdapter() {
        super(DIFF_CALLBACK);
    }

    public void setOnClickListener(OnClickListener listener) {
        this.onClickListener = listener;
    }

    private static final DiffUtil.ItemCallback<ChatUserListRoot.ChatUserItem> DIFF_CALLBACK =
            new DiffUtil.ItemCallback<>() {
                @Override
                public boolean areItemsTheSame(@NonNull ChatUserListRoot.ChatUserItem oldItem,
                                               @NonNull ChatUserListRoot.ChatUserItem newItem) {
                    return safeEquals(oldItem.getUserId(), newItem.getUserId());
                }

                @Override
                public boolean areContentsTheSame(@NonNull ChatUserListRoot.ChatUserItem oldItem,
                                                  @NonNull ChatUserListRoot.ChatUserItem newItem) {
                    return safeEquals(oldItem.getUserId(), newItem.getUserId()) &&
                            safeEquals(oldItem.getMessage(), newItem.getMessage()) &&
                            safeEquals(oldItem.getName(), newItem.getName()) &&
                            safeEquals(oldItem.getTime(), newItem.getTime()) &&
                            oldItem.getUnreadCount() == newItem.getUnreadCount();
                }

                private boolean safeEquals(String a, String b) {
                    return (a == null && b == null) || (a != null && a.equals(b));
                }


            };

    @NonNull
    @Override
    public ChatUserViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        context = parent.getContext();
        ItemChatUsersBinding binding = ItemChatUsersBinding.inflate(LayoutInflater.from(parent.getContext()), parent, false);
        return new ChatUserViewHolder(binding);
    }

    @Override
    public void onBindViewHolder(@NonNull ChatUserViewHolder holder, int position) {
        ChatUserListRoot.ChatUserItem user = getItem(position);
        if (user != null) {
            holder.bind(user, position);
        }
    }

    class ChatUserViewHolder extends RecyclerView.ViewHolder {

        private final ItemChatUsersBinding binding;

        public ChatUserViewHolder(@NonNull ItemChatUsersBinding binding) {
            super(binding.getRoot());
            this.binding = binding;
        }

        public void bind(@NonNull ChatUserListRoot.ChatUserItem user, int position) {
            try {
                binding.imgUser.setUserImage(
                        user.getImage() != null ? user.getImage() : "",
                        user.getAvatarFrameImage() != null ? user.getAvatarFrameImage() : "",
                        20
                );

                binding.tvUserName.setText(user.getName() != null ? user.getName() : "Unknown");

                // static message/time for fake users
                if (user.isFake()) {
                    int idx = Math.abs(position) % FAKE_MESSAGES.length;
                    String fakeMsg = FAKE_MESSAGES[idx];
                    String fakeTime = FAKE_TIMES[idx % FAKE_TIMES.length];
                    binding.tvLastChat.setText(fakeMsg);
                    binding.tvTime.setText(fakeTime);
                } else {
                    binding.tvLastChat.setText(user.getMessage() != null ? user.getMessage().trim() : "");
                    binding.tvTime.setText(user.getTime() != null ? user.getTime() : "");
                }

               /* String country = user.getCountry();

                if (country != null && !country.isEmpty()) {
                    binding.tvCountry.setText(country);
                    binding.tvCountry.setVisibility(View.VISIBLE);
                } else {
                    binding.tvCountry.setVisibility(View.GONE);
                }*/

                String flagUrl = user.getCountryFlagImage();
                if (flagUrl != null && !flagUrl.isEmpty() && context instanceof Activity) {
                    AsyncTask.execute(() -> {
                        try {
                            URL url = new URL(flagUrl);
                            SVG svg = SVG.getFromInputStream(url.openStream());

                            Picture picture;
                            float width = svg.getDocumentWidth();
                            float height = svg.getDocumentHeight();

                            if (width > 0 && height > 0) {
                                picture = svg.renderToPicture();
                            } else {
                                picture = svg.renderToPicture(100, 60); // fallback dimensions
                            }

                            PictureDrawable drawable = new PictureDrawable(picture);

                            ((Activity) context).runOnUiThread(() -> {
                                binding.svgWebView.setLayerType(View.LAYER_TYPE_SOFTWARE, null);
                                binding.svgWebView.setImageDrawable(drawable);
                                binding.svgWebView.invalidate();
                            });

                        } catch (Exception e) {
                            e.printStackTrace();
                        }
                    });
                }

                int unread = user.getUnreadCount();
                binding.layCount.setVisibility(unread > 0 ? VISIBLE : GONE);
                binding.tvCount.setText(String.valueOf(unread));

                binding.getRoot().setOnClickListener(v -> {
                    if (onClickListener != null) {
                        onClickListener.onClick(getBindingAdapterPosition(), user);
                    }
                });

            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }
}

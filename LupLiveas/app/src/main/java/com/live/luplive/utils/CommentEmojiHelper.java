package com.live.luplive.utils;

import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.HapticFeedbackConstants;
import android.view.View;
import android.view.ViewGroup;
import android.view.inputmethod.InputMethodManager;
import android.widget.EditText;
import android.widget.ImageView;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.GridLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;

public class CommentEmojiHelper {

    public static final String[] EMOJIS = {
            "😀", "😃", "😄", "😁", "😆", "😅", "😂", "🤣", "🥲", "☺️", "😊", "😇",
            "🙂", "🙃", "😉", "😌", "😍", "🥰", "😘", "😗", "😙", "😚", "😋", "😛",
            "😝", "😜", "🤪", "🤨", "🧐", "🤓", "😎", "🤩", "🥳", "😏", "😒", "😞",
            "😔", "😟", "😕", "🙁", "☹️", "😣", "😖", "😫", "😩", "🥺", "😢", "😭",
            "😤", "😠", "😡", "🤬", "🤯", "😳", "🥵", "🥶", "😱", "😨", "😰", "😥",
            "😓", "🤗", "🤔", "🤭", "🤫", "🤥", "😶", "😐", "😑", "😬", "🙄", "😯",
            "🥱", "😴", "🤤", "😪", "😵", "🤐", "🥴", "🤢", "🤮", "🤧", "😷", "🤒",
            "🤑", "🤠", "😈", "👿", "🤡", "💩", "👻", "💀", "☠️", "👽", "🤖", "🎃",
            "👋", "🤚", "🖐", "✋", "🖖", "👌", "🤌", "🤏", "✌️", "🤞", "🤟", "🤘",
            "🤙", "👈", "👉", "👆", "👇", "☝️", "👍", "👎", "✊", "👊", "🤛", "🤜",
            "👏", "🙌", "👐", "🤲", "🤝", "🙏", "💪", "❤️", "🧡", "💛", "💚", "💙",
            "💜", "🖤", "🤍", "🤎", "💔", "❣️", "💕", "💞", "💓", "💗", "💖", "💘",
            "💝", "💟", "💯", "💢", "💥", "💫", "💦", "💨", "🔥", "✨", "🌟", "⭐",
            "⚡", "🎉", "🎊", "🎈", "🎁", "🏆", "🥇", "🥈", "🥉", "👑", "🌹", "🌸",
            "💐", "🥂", "🍻", "☕", "🍕", "🎂", "🍭", "⚽", "🏀", "💎", "💸", "💰"
    };

    /**
     * Initializes the emoji picker panel and wires it up to the comment input bar.
     */
    public static void setup(
            @NonNull Activity activity,
            @NonNull EditText etComment,
            @NonNull ImageView btnCommentEmoji,
            @NonNull View lytEmojiPanel,
            @NonNull RecyclerView rvEmoji,
            @NonNull View btnBackspace) {

        rvEmoji.setLayoutManager(new GridLayoutManager(activity, 7));
        EmojiAdapter adapter = new EmojiAdapter(EMOJIS, emoji -> {
            insertEmoji(etComment, emoji);
            etComment.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP);
        });
        rvEmoji.setAdapter(adapter);

        btnBackspace.setOnClickListener(v -> {
            deleteLastCharacter(etComment);
            btnBackspace.performHapticFeedback(HapticFeedbackConstants.KEYBOARD_TAP);
        });

        btnBackspace.setOnLongClickListener(v -> {
            etComment.setText("");
            btnBackspace.performHapticFeedback(HapticFeedbackConstants.LONG_PRESS);
            return true;
        });

        btnCommentEmoji.setOnClickListener(v -> {
            if (lytEmojiPanel.getVisibility() == View.VISIBLE) {
                // Switch back to soft keyboard
                lytEmojiPanel.setVisibility(View.GONE);
                btnCommentEmoji.setImageResource(R.drawable.ic_emoji_dark);
                etComment.requestFocus();
                InputMethodManager imm = (InputMethodManager) activity.getSystemService(Context.INPUT_METHOD_SERVICE);
                if (imm != null) {
                    imm.showSoftInput(etComment, InputMethodManager.SHOW_IMPLICIT);
                }
            } else {
                // Hide soft keyboard and show emoji picker
                InputMethodManager imm = (InputMethodManager) activity.getSystemService(Context.INPUT_METHOD_SERVICE);
                if (imm != null) {
                    imm.hideSoftInputFromWindow(etComment.getWindowToken(), 0);
                }
                etComment.postDelayed(() -> {
                    lytEmojiPanel.setVisibility(View.VISIBLE);
                    btnCommentEmoji.setImageResource(R.drawable.ic_keyboard);
                }, 100);
            }
        });

        etComment.setOnClickListener(v -> {
            if (lytEmojiPanel.getVisibility() == View.VISIBLE) {
                lytEmojiPanel.setVisibility(View.GONE);
                btnCommentEmoji.setImageResource(R.drawable.ic_emoji_dark);
            }
        });

        etComment.setOnFocusChangeListener((v, hasFocus) -> {
            if (hasFocus && lytEmojiPanel.getVisibility() == View.VISIBLE) {
                lytEmojiPanel.setVisibility(View.GONE);
                btnCommentEmoji.setImageResource(R.drawable.ic_emoji_dark);
            }
        });
    }

    /**
     * Hides the emoji panel and resets the emoji button icon.
     */
    public static void hideEmojiPanel(View lytEmojiPanel, ImageView btnCommentEmoji) {
        if (lytEmojiPanel != null) {
            lytEmojiPanel.setVisibility(View.GONE);
        }
        if (btnCommentEmoji != null) {
            btnCommentEmoji.setImageResource(R.drawable.ic_emoji_dark);
        }
    }

    public static void insertEmoji(EditText editText, String emoji) {
        if (editText == null || emoji == null) return;
        int start = Math.max(editText.getSelectionStart(), 0);
        int end = Math.max(editText.getSelectionEnd(), 0);
        editText.getText().replace(Math.min(start, end), Math.max(start, end), emoji, 0, emoji.length());
    }

    public static void deleteLastCharacter(EditText editText) {
        if (editText == null) return;
        int start = editText.getSelectionStart();
        int end = editText.getSelectionEnd();
        if (start != end) {
            editText.getText().delete(Math.min(start, end), Math.max(start, end));
        } else if (start > 0) {
            int toDelete = 1;
            CharSequence text = editText.getText();
            if (start >= 2 && Character.isSurrogatePair(text.charAt(start - 2), text.charAt(start - 1))) {
                toDelete = 2;
            }
            editText.getText().delete(start - toDelete, start);
        }
    }

    public interface OnEmojiClickListener {
        void onEmojiClick(String emoji);
    }

    private static class EmojiAdapter extends RecyclerView.Adapter<EmojiAdapter.ViewHolder> {
        private final String[] emojis;
        private final OnEmojiClickListener listener;

        public EmojiAdapter(String[] emojis, OnEmojiClickListener listener) {
            this.emojis = emojis;
            this.listener = listener;
        }

        @NonNull
        @Override
        public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
            TextView tv = new TextView(parent.getContext());
            int height = (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, 42, parent.getResources().getDisplayMetrics());
            tv.setLayoutParams(new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, height));
            tv.setGravity(Gravity.CENTER);
            tv.setTextSize(TypedValue.COMPLEX_UNIT_SP, 22);
            tv.setTextColor(Color.BLACK);
            TypedValue outValue = new TypedValue();
            parent.getContext().getTheme().resolveAttribute(android.R.attr.selectableItemBackgroundBorderless, outValue, true);
            tv.setBackgroundResource(outValue.resourceId);
            return new ViewHolder(tv);
        }

        @Override
        public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
            String emoji = emojis[position];
            holder.textView.setText(emoji);
            holder.itemView.setOnClickListener(v -> {
                if (listener != null) {
                    listener.onEmojiClick(emoji);
                }
            });
        }

        @Override
        public int getItemCount() {
            return emojis.length;
        }

        static class ViewHolder extends RecyclerView.ViewHolder {
            TextView textView;

            public ViewHolder(@NonNull View itemView) {
                super(itemView);
                textView = (TextView) itemView;
            }
        }
    }
}

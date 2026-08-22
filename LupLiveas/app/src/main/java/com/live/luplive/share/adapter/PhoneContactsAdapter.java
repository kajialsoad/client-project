package com.live.luplive.share.adapter;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.share.model.PhoneContact;

import java.util.ArrayList;
import java.util.List;

public class PhoneContactsAdapter extends RecyclerView.Adapter<PhoneContactsAdapter.ViewHolder> {

    public interface OnInviteClickListener {
        void onInviteClick(PhoneContact contact, int position);
    }

    private final List<PhoneContact> list = new ArrayList<>();
    private final OnInviteClickListener listener;

    public PhoneContactsAdapter(OnInviteClickListener listener) {
        this.listener = listener;
    }

    public void setData(List<PhoneContact> data) {
        list.clear();
        if (data != null) {
            list.addAll(data);
        }
        notifyDataSetChanged();
    }

    public void markInvited(int position) {
        if (position < 0 || position >= list.size()) {
            return;
        }
        list.get(position).setInvited(true);
        notifyItemChanged(position);
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext()).inflate(R.layout.item_phone_contact, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        PhoneContact contact = list.get(position);
        holder.tvContactName.setText(contact.getName());
        holder.tvContactPhone.setText(contact.getPhone());
        String initial = contact.getName().substring(0, 1).toUpperCase();
        holder.tvContactAvatar.setText(initial);

        if (contact.isInvited()) {
            holder.btnInviteContact.setText("Invited");
            holder.btnInviteContact.setEnabled(false);
            holder.btnInviteContact.setAlpha(0.55f);
        } else {
            holder.btnInviteContact.setText("Invite");
            holder.btnInviteContact.setEnabled(true);
            holder.btnInviteContact.setAlpha(1f);
        }

        holder.btnInviteContact.setOnClickListener(v -> {
            if (listener != null && !contact.isInvited()) {
                listener.onInviteClick(contact, holder.getBindingAdapterPosition());
            }
        });
    }

    @Override
    public int getItemCount() {
        return list.size();
    }

    public static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvContactAvatar;
        TextView tvContactName;
        TextView tvContactPhone;
        TextView btnInviteContact;

        public ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvContactAvatar = itemView.findViewById(R.id.tvContactAvatar);
            tvContactName = itemView.findViewById(R.id.tvContactName);
            tvContactPhone = itemView.findViewById(R.id.tvContactPhone);
            btnInviteContact = itemView.findViewById(R.id.btnInviteContact);
        }
    }
}

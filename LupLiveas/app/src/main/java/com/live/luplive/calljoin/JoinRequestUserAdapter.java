package com.live.luplive.calljoin;

import android.content.Context;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;

import androidx.recyclerview.widget.RecyclerView;

import com.live.luplive.R;
import com.live.luplive.SessionManager;
import com.live.luplive.databinding.ItemUserRequestBinding;
import com.live.luplive.retrofit.Const;

import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

public class JoinRequestUserAdapter extends RecyclerView.Adapter<JoinRequestUserAdapter.JoinReuqestViewHolder> {

    OnUserClickLisnter onUserClickLisnter;
    private Context context;
    private JSONArray users = new JSONArray();
    private boolean isHost;
    SessionManager sessionManager;
    public JoinRequestUserAdapter(boolean isHost) {

        this.isHost = isHost;
    }

    public OnUserClickLisnter getOnUserClickLisnter() {
        return onUserClickLisnter;
    }

    public void setOnUserClickLisnter(OnUserClickLisnter onUserClickLisnter) {
        this.onUserClickLisnter = onUserClickLisnter;
    }

    @Override
    public JoinReuqestViewHolder onCreateViewHolder(ViewGroup parent, int viewType) {
        context = parent.getContext();
        sessionManager = new SessionManager(context);
        return new JoinReuqestViewHolder(LayoutInflater.from(parent.getContext()).inflate(R.layout.item_user_request, parent, false));
    }

    @Override
    public void onBindViewHolder(JoinReuqestViewHolder holder, int position) {
        holder.setData(position);
    }

    @Override
    public int getItemCount() {
        return users.length();
    }

    public void addData(JSONArray userDummies) {

        this.users = userDummies;
        notifyDataSetChanged();
    }

    public interface OnUserClickLisnter {
        void onAddClick(JSONObject userDummy);

        void onLeaveClick(JSONObject userDummy);

    }

    public class JoinReuqestViewHolder extends RecyclerView.ViewHolder {
        ItemUserRequestBinding binding;

        {

        }

        public JoinReuqestViewHolder(View itemView) {
            super(itemView);
            binding = ItemUserRequestBinding.bind(itemView);
        }

        public void setData(int position) {
            try {
                JSONObject userDummy = users.getJSONObject(position);
                binding.tvUserName.setText(userDummy.get(Const.NAME).toString());


                if (isHost) {
                    if (userDummy.getBoolean(Const.IS_ACCEPTED)) {
                        binding.tvAddRemove.setText("Remove");
                    } else {  // todo invited mate ?
                        binding.tvAddRemove.setText("Add");
                    }
                    binding.lytAdd.setOnClickListener(view -> onUserClickLisnter.onAddClick(userDummy));
                } else {
                    if (userDummy.getBoolean(Const.IS_ACCEPTED)) {
                        binding.tvAddRemove.setVisibility(View.GONE);
                        if (userDummy.getString(Const.USER_ID).equals(sessionManager.getUser().getId())) {
                            binding.tvAddRemove.setVisibility(View.VISIBLE);

                            binding.tvAddRemove.setText("Leave");
                            binding.lytAdd.setOnClickListener(view -> onUserClickLisnter.onLeaveClick(userDummy));
                        }
                    } else {
                        binding.tvAddRemove.setText("Requested");
                    }
                }


            } catch (JSONException e) {
                e.printStackTrace();
            }

        }


    }
}

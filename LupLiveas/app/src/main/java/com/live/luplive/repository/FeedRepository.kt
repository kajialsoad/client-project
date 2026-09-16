package com.live.luplive.repository

import com.live.luplive.post.model.PostRoot
import com.live.luplive.retrofit.Const
import com.live.luplive.retrofit.RetrofitBuilder
import retrofit2.Response
import retrofit2.awaitResponse

class FeedRepository {

    /**
     * Fetches post data based on the type (Following, User, or Popular/Trending).
     * Uses Coroutines (suspend function) for modern, non-blocking networking.
     */
    suspend fun getPosts(type: String, userId: String, start: Int): Response<PostRoot> {
        val service = RetrofitBuilder.create()
        val call = when (type) {
            Const.TYPE_FOLLOWING -> service.getFollowingPost(userId, type, start, Const.LIMIT)
            Const.USER -> service.getUserPostList(userId, start, Const.LIMIT)
            else -> service.getPostList(userId, type, start, Const.LIMIT)
        }
        return call.awaitResponse()
    }
}

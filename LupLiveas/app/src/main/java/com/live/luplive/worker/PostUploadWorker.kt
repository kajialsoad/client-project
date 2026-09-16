package com.live.luplive.worker

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.util.Log
import androidx.localbroadcastmanager.content.LocalBroadcastManager
import androidx.work.Worker
import androidx.work.WorkerParameters
import com.live.luplive.SessionManager
import com.live.luplive.retrofit.Const
import com.live.luplive.retrofit.RetrofitBuilder
import com.live.luplive.worker.uploadingprogress.CountingRequestBody
import com.live.luplive.worker.uploadingprogress.ProgressRequestBody
import id.zelory.compressor.Compressor
import id.zelory.compressor.constraint.format
import id.zelory.compressor.constraint.quality
import id.zelory.compressor.constraint.size
import id.zelory.compressor.constraint.resolution
import kotlinx.coroutines.runBlocking
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.MultipartBody
import okhttp3.RequestBody
import okhttp3.RequestBody.Companion.asRequestBody
import okhttp3.RequestBody.Companion.toRequestBody
import java.io.File
import java.io.IOException

class PostUploadWorker(context: Context, workerParams: WorkerParameters) :
    Worker(context, workerParams), ProgressRequestBody.UploadCallbacks {

    private val postImage: String? = workerParams.inputData.getString(Const.POST_IMAGE_LINK)
    private val selectedLocation: String? = workerParams.inputData.getString(Const.SELECTED_LOCATION)
    private val hashTag: String? = workerParams.inputData.getString(Const.HASH_TAG)
    private val mentionPeople: String? = workerParams.inputData.getString(Const.MENTION_PEOPLE)
    private val caption: String? = workerParams.inputData.getString(Const.CAPTION)
    private val isPrivate: String? = workerParams.inputData.getString(Const.SHOW_POST)
    private val isComment: String? = workerParams.inputData.getString(Const.ALLOW_COMMENT)
    private val sessionManager: SessionManager = SessionManager(context)

    override fun doWork(): Result {
        return try {
            uploadPost()
            Result.success()
        } catch (e: Exception) {
            Log.e(TAG, "Unexpected error", e)
            Result.failure()
        }
    }

    private fun uploadPost() {
        try {
            val originalFile = File(postImage ?: return)
            Log.d(TAG, "Original image size: ${originalFile.length() / 1024} KB")

            val compressedFile = runBlocking {
                Compressor.compress(applicationContext, originalFile) {
                    resolution(1080, 1920)
                    quality(75)
                    format(Bitmap.CompressFormat.JPEG)
                }
            }
            Log.d(TAG, "Compressed image size: ${compressedFile.length() / 1024} KB")

            val requestFile = compressedFile.asRequestBody("multipart/form-data".toMediaTypeOrNull())
            val body = MultipartBody.Part.createFormData("post", compressedFile.name, requestFile)

            val progressListener = CountingRequestBody.Listener { bytesRead, contentLength ->
                if (contentLength > 0) {
                    val progress = ((bytesRead.toDouble() / contentLength) * 100).toInt()
                    Log.d(TAG, "Upload progress: $progress%")
                    val intent = Intent(Const.UPLOAD_PROGRESS).apply {
                        putExtra("progress", progress)
                    }
                    LocalBroadcastManager.getInstance(applicationContext).sendBroadcast(intent)
                }
            }

            val hashMap = HashMap<String, RequestBody>()
            hashMap["userId"] = sessionManager.user.id.toRequestBody("text/plain".toMediaTypeOrNull())
            hashMap["location"] = (selectedLocation ?: "").toRequestBody("text/plain".toMediaTypeOrNull())
            hashMap["caption"] = (caption ?: "").toRequestBody("text/plain".toMediaTypeOrNull())
            hashMap["hashtag"] = (hashTag ?: "").toRequestBody("text/plain".toMediaTypeOrNull())
            hashMap["mentionPeople"] = (mentionPeople ?: "").toRequestBody("text/plain".toMediaTypeOrNull())
            hashMap["showPost"] = (isPrivate ?: "").toRequestBody("text/plain".toMediaTypeOrNull())
            hashMap["allowComment"] = (isComment ?: "").toRequestBody("text/plain".toMediaTypeOrNull())

            val call = RetrofitBuilder.createUploadFile(progressListener).uploadPost(hashMap, body)
            val response = call.execute()

            if (response.code() == 200 && response.body() != null && response.body()!!.isStatus) {
                LocalBroadcastManager.getInstance(applicationContext).sendBroadcast(Intent(Const.UPLOAD_SUCCESS))
                LocalBroadcastManager.getInstance(applicationContext).sendBroadcast(Intent(Const.PROGRESS_DONE))
                Log.d(TAG, "onResponse: success")
            } else {
                Log.e(TAG, "Upload failed: response code = ${response.code()}")
            }

        } catch (e: IOException) {
            Log.e(TAG, "Image compression failed", e)
        }
    }

    override fun onProgressUpdate(percentage: Int) {
        Log.d(TAG, "onProgressUpdate: percentage == $percentage")
        val intent = Intent(Const.UPLOAD_PROGRESS).apply {
            putExtra("progress", percentage)
        }
        LocalBroadcastManager.getInstance(applicationContext).sendBroadcast(intent)
    }

    override fun onError() {}
    override fun onFinish() {}

    companion object {
        private const val TAG = "PostUploadWorker"
    }
}

package com.live.luplive.retrofit

import com.google.gson.GsonBuilder
import com.live.luplive.BuildConfig
import com.live.luplive.worker.uploadingprogress.CountingRequestBody
import okhttp3.Interceptor
import okhttp3.OkHttpClient
import okhttp3.Response
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object RetrofitBuilder {

    @Volatile
    private var sInstance: RetrofitService? = null

    @Volatile
    private var sSharedClient: OkHttpClient? = null

    private fun getSharedClient(): OkHttpClient {
        return sSharedClient ?: synchronized(this) {
            sSharedClient ?: buildBaseClient().build().also { sSharedClient = it }
        }
    }

    private fun buildBaseClient(): OkHttpClient.Builder {
        val logger = HttpLoggingInterceptor().apply {
            level = if (BuildConfig.DEBUG) HttpLoggingInterceptor.Level.BODY else HttpLoggingInterceptor.Level.NONE
        }

        return OkHttpClient.Builder()
            .addInterceptor(logger)
            .addInterceptor { chain ->
                val request = chain.request().newBuilder()
                    .addHeader("key", Const.KEY)
                    .build()
                chain.proceed(request)
            }
            .connectTimeout(30, TimeUnit.SECONDS)
            .writeTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .retryOnConnectionFailure(true)
    }

    private fun buildGson() = GsonBuilder().setLenient().create()

    @JvmStatic
    fun create(): RetrofitService {
        return sInstance ?: synchronized(this) {
            sInstance ?: Retrofit.Builder()
                .baseUrl(BuildConfig.BASE_URL)
                .client(getSharedClient())
                .addConverterFactory(GsonConverterFactory.create(buildGson()))
                .build()
                .create(RetrofitService::class.java)
                .also { sInstance = it }
        }
    }

    @JvmStatic
    fun createUploadFile(progressListener: CountingRequestBody.Listener): RetrofitService {
        val uploadClient = buildBaseClient()
            .addNetworkInterceptor(buildProgressInterceptor(progressListener))
            .build()

        return Retrofit.Builder()
            .baseUrl(BuildConfig.BASE_URL)
            .client(uploadClient)
            .addConverterFactory(GsonConverterFactory.create(buildGson()))
            .build()
            .create(RetrofitService::class.java)
    }

    @JvmStatic
    fun createStoryUploadFile(progressListener: CountingRequestBody.Listener): RetrofitService {
        return createUploadFile(progressListener)
    }

    @JvmStatic
    val ip: RetrofitService
        get() {
            val logger = HttpLoggingInterceptor().apply {
                level = if (BuildConfig.DEBUG) HttpLoggingInterceptor.Level.BASIC else HttpLoggingInterceptor.Level.NONE
            }

            val ipClient = OkHttpClient.Builder()
                .addInterceptor(logger)
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(15, TimeUnit.SECONDS)
                .build()

            return Retrofit.Builder()
                .baseUrl("http://ip-api.com/")
                .client(ipClient)
                .addConverterFactory(GsonConverterFactory.create(buildGson()))
                .build()
                .create(RetrofitService::class.java)
        }

    @JvmStatic
    val location: RetrofitService
        get() {
            val logger = HttpLoggingInterceptor().apply {
                level = if (BuildConfig.DEBUG) HttpLoggingInterceptor.Level.BASIC else HttpLoggingInterceptor.Level.NONE
            }

            val locationClient = OkHttpClient.Builder()
                .addInterceptor(logger)
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(15, TimeUnit.SECONDS)
                .build()

            return Retrofit.Builder()
                .baseUrl("http://api.positionstack.com/")
                .client(locationClient)
                .addConverterFactory(GsonConverterFactory.create(buildGson()))
                .build()
                .create(RetrofitService::class.java)
        }

    private fun buildProgressInterceptor(listener: CountingRequestBody.Listener): Interceptor {
        return Interceptor { chain ->
            val originalRequest = chain.request()
            if (originalRequest.body == null) {
                chain.proceed(originalRequest)
            } else {
                val progressRequest = originalRequest.newBuilder()
                    .method(originalRequest.method, CountingRequestBody(originalRequest.body, listener))
                    .build()
                chain.proceed(progressRequest)
            }
        }
    }
}

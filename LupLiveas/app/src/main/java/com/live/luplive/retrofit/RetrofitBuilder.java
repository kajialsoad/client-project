package com.live.luplive.retrofit;

import com.live.luplive.BuildConfig;
import com.live.luplive.worker.uploadingprogress.CountingRequestBody;
import com.google.gson.Gson;
import com.google.gson.GsonBuilder;

import java.io.IOException;
import java.util.concurrent.TimeUnit;

import okhttp3.Interceptor;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import okhttp3.logging.HttpLoggingInterceptor;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class RetrofitBuilder {

    private static volatile RetrofitService retrofitService;
    private static volatile RetrofitService ipService;
    private static volatile RetrofitService locationService;

    private static OkHttpClient createDefaultClient() {
        HttpLoggingInterceptor interceptor = new HttpLoggingInterceptor();
        // BODY logging is very expensive on large feed/chat/live payloads.
        interceptor.setLevel(BuildConfig.DEBUG ? HttpLoggingInterceptor.Level.BASIC : HttpLoggingInterceptor.Level.NONE);

        return new OkHttpClient.Builder()
                .addInterceptor(interceptor)
                .addInterceptor(chain -> {
                    Request request = chain.request().newBuilder().addHeader("key", Const.KEY).build();
                    return chain.proceed(request);
                })
                .connectTimeout(100, TimeUnit.SECONDS)
                .writeTimeout(30, TimeUnit.SECONDS)
                .readTimeout(100, TimeUnit.SECONDS)
                .retryOnConnectionFailure(true)
                .build();
    }

    private static Gson createGson() {
        return new GsonBuilder()
                .setLenient()
                .create();
    }

    public static RetrofitService create() {
        if (retrofitService == null) {
            synchronized (RetrofitBuilder.class) {
                if (retrofitService == null) {
                    retrofitService = new Retrofit.Builder()
                            .baseUrl(BuildConfig.BASE_URL)
                            .client(createDefaultClient())
                            .addConverterFactory(GsonConverterFactory.create(createGson()))
                            .build()
                            .create(RetrofitService.class);
                }
            }
        }
        return retrofitService;

    }

    public static RetrofitService createUploadFile(CountingRequestBody.Listener progressListener) {
        HttpLoggingInterceptor interceptor = new HttpLoggingInterceptor();
        interceptor.setLevel(HttpLoggingInterceptor.Level.BASIC);

        OkHttpClient.Builder client = new OkHttpClient.Builder();
        client.addInterceptor(interceptor);
        client.connectTimeout(100, TimeUnit.SECONDS);
        client.readTimeout(100, TimeUnit.SECONDS);

        client.addNetworkInterceptor(new Interceptor() {
            @Override
            public Response intercept(Chain chain) throws IOException {
                Request originalRequest = chain.request();

                if (originalRequest.body() == null) {
                    return chain.proceed(originalRequest);
                }

                Request progressRequest = originalRequest.newBuilder()
                        .method(originalRequest.method(),
                                new CountingRequestBody(originalRequest.body(), progressListener))
                        .build();

                return chain.proceed(progressRequest);

            }
        });

        client.addInterceptor(chain -> {
            Request request = chain.request().newBuilder().addHeader("key", Const.KEY).build();
            return chain.proceed(request);
        });

        Gson gson = new GsonBuilder()
                .setLenient()
                .create();

        return new Retrofit.Builder()
                .baseUrl(BuildConfig.BASE_URL)
                .client(client.build())
                .addConverterFactory(GsonConverterFactory.create(gson))
                .build()
                .create(RetrofitService.class);
    }

    public static RetrofitService getIp() {
        if (ipService == null) {
            synchronized (RetrofitBuilder.class) {
                if (ipService == null) {
                    HttpLoggingInterceptor interceptor = new HttpLoggingInterceptor();
                    interceptor.setLevel(HttpLoggingInterceptor.Level.BASIC);
                    OkHttpClient client = new OkHttpClient.Builder().addInterceptor(interceptor).build();

                    ipService = new Retrofit.Builder()
                            .baseUrl("http://ip-api.com/")
                            .client(client)
                            .addConverterFactory(GsonConverterFactory.create(createGson()))
                            .build()
                            .create(RetrofitService.class);
                }
            }
        }
        return ipService;


    }

    public static RetrofitService createStoryUploadFile(CountingRequestBody.Listener progressListener) {
        HttpLoggingInterceptor interceptor = new HttpLoggingInterceptor();
        interceptor.setLevel(HttpLoggingInterceptor.Level.BASIC);

        OkHttpClient.Builder client = new OkHttpClient.Builder();
        client.addInterceptor(interceptor);
        client.connectTimeout(100, TimeUnit.SECONDS);
        client.readTimeout(100, TimeUnit.SECONDS);

        client.addNetworkInterceptor(new Interceptor() {
            @Override
            public Response intercept(Chain chain) throws IOException {
                Request originalRequest = chain.request();

                if (originalRequest.body() == null) {
                    return chain.proceed(originalRequest);
                }
                Request progressRequest = originalRequest.newBuilder()
                        .method(originalRequest.method(),
                                new CountingRequestBody(originalRequest.body(), progressListener))
                        .build();

                return chain.proceed(progressRequest);
            }
        });

        client.addInterceptor(chain -> {
            Request request = chain.request().newBuilder().addHeader("key", Const.KEY).build();
            return chain.proceed(request);
        });

        Gson gson = new GsonBuilder()
                .setLenient()
                .create();

        return new Retrofit.Builder()
                .baseUrl(BuildConfig.BASE_URL)
                .client(client.build())
                .addConverterFactory(GsonConverterFactory.create(gson))
                .build()
                .create(RetrofitService.class);
    }

    public static RetrofitService getLocation() {
        if (locationService == null) {
            synchronized (RetrofitBuilder.class) {
                if (locationService == null) {
                    HttpLoggingInterceptor interceptor = new HttpLoggingInterceptor();
                    interceptor.setLevel(HttpLoggingInterceptor.Level.BASIC);
                    OkHttpClient client = new OkHttpClient.Builder().addInterceptor(interceptor).build();

                    locationService = new Retrofit.Builder()
                            .baseUrl("http://api.positionstack.com/")
                            .client(client)
                            .addConverterFactory(GsonConverterFactory.create(createGson()))
                            .build()
                            .create(RetrofitService.class);
                }
            }
        }
        return locationService;


    }
}

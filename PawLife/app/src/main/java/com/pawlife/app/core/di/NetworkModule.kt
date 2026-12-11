package com.pawlife.app.core.di

import com.google.android.gms.tasks.Tasks
import com.google.firebase.auth.FirebaseAuth
import com.jakewharton.retrofit2.converter.kotlinx.serialization.asConverterFactory
import com.pawlife.app.BuildConfig
import com.pawlife.app.core.data.network.OpenFoodFactsApi
import com.pawlife.app.core.data.network.PawLifeBackendApi
import dagger.Module
import dagger.Provides
import dagger.hilt.InstallIn
import dagger.hilt.components.SingletonComponent
import kotlinx.serialization.json.Json
import okhttp3.Interceptor
import okhttp3.MediaType.Companion.toMediaType
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import java.util.concurrent.TimeUnit
import javax.inject.Singleton

@Module
@InstallIn(SingletonComponent::class)
object NetworkModule {

    @Provides
    @Singleton
    fun provideJson(): Json = Json {
        ignoreUnknownKeys = true
        isLenient = true
    }

    @Provides
    @Singleton
    fun provideOkHttpClient(): OkHttpClient {
        val logging = HttpLoggingInterceptor().apply {
            level = if (BuildConfig.DEBUG) {
                HttpLoggingInterceptor.Level.BODY
            } else {
                HttpLoggingInterceptor.Level.NONE
            }
        }
        return OkHttpClient.Builder()
            .connectTimeout(60, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .writeTimeout(60, TimeUnit.SECONDS)
            .addInterceptor(logging)
            .build()
    }

    @Provides
    @Singleton
    fun provideOpenFoodFactsApi(
        okHttpClient: OkHttpClient,
        json: Json
    ): OpenFoodFactsApi {
        val contentType = "application/json".toMediaType()
        val retrofit = Retrofit.Builder()
            .baseUrl("https://world.openfoodfacts.org/")
            .client(okHttpClient)
            .addConverterFactory(json.asConverterFactory(contentType))
            .build()

        return retrofit.create(OpenFoodFactsApi::class.java)
    }

    @Provides
    @Singleton
    fun providePawLifeBackendApi(
        okHttpClient: OkHttpClient,
        json: Json,
        firebaseAuth: FirebaseAuth
    ): PawLifeBackendApi {
        val authInterceptor = Interceptor { chain ->
            val original = chain.request()
            val token = try {
                firebaseAuth.currentUser?.let { user ->
                    Tasks.await(user.getIdToken(false), 5, TimeUnit.SECONDS).token
                }
            } catch (_: Exception) {
                null
            }
            val request = if (!token.isNullOrBlank()) {
                original.newBuilder()
                    .header("Authorization", "Bearer $token")
                    .build()
            } else {
                original
            }
            chain.proceed(request)
        }
        val backendClient = okHttpClient.newBuilder()
            .addInterceptor(authInterceptor)
            .build()

        val contentType = "application/json".toMediaType()
        val retrofit = Retrofit.Builder()
            .baseUrl(BuildConfig.PAWLIFE_API_URL)
            .client(backendClient)
            .addConverterFactory(json.asConverterFactory(contentType))
            .build()

        return retrofit.create(PawLifeBackendApi::class.java)
    }
}

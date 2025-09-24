# Android Backend Integration Guide

This guide shows how to integrate the HealthLinK Android app with the Node.js backend API.

## 1. Add Network Dependencies

Add these dependencies to your `app/build.gradle.kts`:

```kotlin
dependencies {
    // Existing dependencies...
    
    // Networking
    implementation("com.squareup.retrofit2:retrofit:2.9.0")
    implementation("com.squareup.retrofit2:converter-gson:2.9.0")
    implementation("com.squareup.okhttp3:logging-interceptor:4.11.0")
    
    // JSON parsing
    implementation("com.google.code.gson:gson:2.10.1")
    
    // Coroutines for async operations
    implementation("org.jetbrains.kotlinx:kotlinx-coroutines-android:1.7.3")
    
    // ViewModel and LiveData
    implementation("androidx.lifecycle:lifecycle-viewmodel-ktx:2.7.0")
    implementation("androidx.lifecycle:lifecycle-livedata-ktx:2.7.0")
}
```

## 2. Add Internet Permission

Add to `AndroidManifest.xml`:

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

## 3. Create API Models

Create data classes for API responses:

```kotlin
// User.kt
data class User(
    val _id: String,
    val firstName: String,
    val lastName: String,
    val email: String,
    val phone: String,
    val userType: String,
    val dateOfBirth: String,
    val gender: String,
    val address: Address,
    val emergencyContact: EmergencyContact,
    val preferredLanguage: String,
    val profileImage: String?,
    val isActive: Boolean,
    val isVerified: Boolean,
    val createdAt: String,
    val updatedAt: String
)

data class Address(
    val street: String?,
    val city: String,
    val state: String,
    val pincode: String,
    val country: String
)

data class EmergencyContact(
    val name: String,
    val phone: String,
    val relationship: String
)

// AuthResponse.kt
data class AuthResponse(
    val success: Boolean,
    val token: String,
    val data: AuthData
)

data class AuthData(
    val user: User
)

// LoginRequest.kt
data class LoginRequest(
    val email: String? = null,
    val phone: String? = null,
    val password: String
)

// RegisterRequest.kt
data class RegisterRequest(
    val firstName: String,
    val lastName: String,
    val email: String,
    val phone: String,
    val password: String,
    val dateOfBirth: String,
    val gender: String,
    val userType: String,
    val address: Address,
    val emergencyContact: EmergencyContact,
    val preferredLanguage: String = "en"
)
```

## 4. Create API Service Interface

```kotlin
// ApiService.kt
import retrofit2.Response
import retrofit2.http.*

interface ApiService {
    
    // Authentication
    @POST("auth/login")
    suspend fun login(@Body loginRequest: LoginRequest): Response<AuthResponse>
    
    @POST("auth/register")
    suspend fun register(@Body registerRequest: RegisterRequest): Response<AuthResponse>
    
    @GET("auth/me")
    suspend fun getCurrentUser(@Header("Authorization") token: String): Response<AuthResponse>
    
    @PUT("auth/updatedetails")
    suspend fun updateUserDetails(
        @Header("Authorization") token: String,
        @Body user: User
    ): Response<AuthResponse>
    
    @POST("auth/logout")
    suspend fun logout(@Header("Authorization") token: String): Response<ApiResponse>
    
    // Appointments
    @GET("appointments")
    suspend fun getAppointments(
        @Header("Authorization") token: String,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 10
    ): Response<AppointmentsResponse>
    
    @POST("appointments")
    suspend fun createAppointment(
        @Header("Authorization") token: String,
        @Body appointment: CreateAppointmentRequest
    ): Response<AppointmentResponse>
    
    @PUT("appointments/{id}/accept")
    suspend fun acceptAppointment(
        @Header("Authorization") token: String,
        @Path("id") appointmentId: String
    ): Response<AppointmentResponse>
    
    @PUT("appointments/{id}/reject")
    suspend fun rejectAppointment(
        @Header("Authorization") token: String,
        @Path("id") appointmentId: String,
        @Body reason: RejectRequest
    ): Response<AppointmentResponse>
    
    // Health Records
    @GET("health-records")
    suspend fun getHealthRecords(
        @Header("Authorization") token: String,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 10
    ): Response<HealthRecordsResponse>
    
    @POST("health-records")
    suspend fun createHealthRecord(
        @Header("Authorization") token: String,
        @Body healthRecord: CreateHealthRecordRequest
    ): Response<HealthRecordResponse>
    
    // Doctors
    @GET("doctors")
    suspend fun getDoctors(
        @Header("Authorization") token: String,
        @Query("page") page: Int = 1,
        @Query("limit") limit: Int = 10,
        @Query("specialization") specialization: String? = null
    ): Response<DoctorsResponse>
}

// Common response wrappers
data class ApiResponse(
    val success: Boolean,
    val message: String
)

data class AppointmentsResponse(
    val success: Boolean,
    val count: Int,
    val pagination: Pagination,
    val data: List<Appointment>
)

data class HealthRecordsResponse(
    val success: Boolean,
    val count: Int,
    val pagination: Pagination,
    val data: List<HealthRecord>
)

data class DoctorsResponse(
    val success: Boolean,
    val count: Int,
    val pagination: Pagination,
    val data: List<User>
)

data class Pagination(
    val page: Int,
    val limit: Int,
    val total: Int,
    val pages: Int
)
```

## 5. Create Network Client

```kotlin
// NetworkClient.kt
import okhttp3.OkHttpClient
import okhttp3.logging.HttpLoggingInterceptor
import retrofit2.Retrofit
import retrofit2.converter.gson.GsonConverterFactory
import java.util.concurrent.TimeUnit

object NetworkClient {
    private const val BASE_URL = "http://10.0.2.2:5000/api/" // For emulator
    // Use your actual server IP for real device: "http://YOUR_SERVER_IP:5000/api/"
    
    private val loggingInterceptor = HttpLoggingInterceptor().apply {
        level = HttpLoggingInterceptor.Level.BODY
    }
    
    private val okHttpClient = OkHttpClient.Builder()
        .addInterceptor(loggingInterceptor)
        .connectTimeout(30, TimeUnit.SECONDS)
        .readTimeout(30, TimeUnit.SECONDS)
        .writeTimeout(30, TimeUnit.SECONDS)
        .build()
    
    private val retrofit = Retrofit.Builder()
        .baseUrl(BASE_URL)
        .client(okHttpClient)
        .addConverterFactory(GsonConverterFactory.create())
        .build()
    
    val apiService: ApiService = retrofit.create(ApiService::class.java)
}
```

## 6. Create Repository Pattern

```kotlin
// AuthRepository.kt
class AuthRepository(private val apiService: ApiService) {
    
    suspend fun login(email: String?, phone: String?, password: String): Result<AuthResponse> {
        return try {
            val response = apiService.login(LoginRequest(email, phone, password))
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Login failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun register(userData: RegisterRequest): Result<AuthResponse> {
        return try {
            val response = apiService.register(userData)
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Registration failed: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun getCurrentUser(token: String): Result<AuthResponse> {
        return try {
            val response = apiService.getCurrentUser("Bearer $token")
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to get user: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}
```

## 7. Create ViewModel

```kotlin
// AuthViewModel.kt
class AuthViewModel : ViewModel() {
    private val authRepository = AuthRepository(NetworkClient.apiService)
    
    private val _loginState = MutableLiveData<LoginState>()
    val loginState: LiveData<LoginState> = _loginState
    
    private val _registerState = MutableLiveData<RegisterState>()
    val registerState: LiveData<RegisterState> = _registerState
    
    fun login(email: String?, phone: String?, password: String) {
        viewModelScope.launch {
            _loginState.value = LoginState.Loading
            
            authRepository.login(email, phone, password)
                .onSuccess { response ->
                    _loginState.value = LoginState.Success(response)
                }
                .onFailure { error ->
                    _loginState.value = LoginState.Error(error.message ?: "Login failed")
                }
        }
    }
    
    fun register(userData: RegisterRequest) {
        viewModelScope.launch {
            _registerState.value = RegisterState.Loading
            
            authRepository.register(userData)
                .onSuccess { response ->
                    _registerState.value = RegisterState.Success(response)
                }
                .onFailure { error ->
                    _registerState.value = RegisterState.Error(error.message ?: "Registration failed")
                }
        }
    }
}

// States
sealed class LoginState {
    object Loading : LoginState()
    data class Success(val response: AuthResponse) : LoginState()
    data class Error(val message: String) : LoginState()
}

sealed class RegisterState {
    object Loading : RegisterState()
    data class Success(val response: AuthResponse) : RegisterState()
    data class Error(val message: String) : RegisterState()
}
```

## 8. Update Login Activity

```kotlin
// LoginUi.kt (updated)
class LoginUi : BaseActivity() {
    private lateinit var authViewModel: AuthViewModel
    
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_login_ui)
        
        authViewModel = ViewModelProvider(this)[AuthViewModel::class.java]
        
        setupObservers()
        setupClickListeners()
    }
    
    private fun setupObservers() {
        authViewModel.loginState.observe(this) { state ->
            when (state) {
                is LoginState.Loading -> {
                    // Show loading indicator
                    showLoading(true)
                }
                is LoginState.Success -> {
                    showLoading(false)
                    // Save token and navigate to main screen
                    saveAuthToken(state.response.token)
                    navigateToMainScreen(state.response.data.user.userType)
                }
                is LoginState.Error -> {
                    showLoading(false)
                    showError(state.message)
                }
            }
        }
    }
    
    private fun setupClickListeners() {
        val user = findViewById<FrameLayout>(R.id.cardUser)
        user.setOnClickListener {
            val intent = Intent(this, Signin::class.java)
            startActivity(intent)
        }
        
        val doctor = findViewById<FrameLayout>(R.id.cardDoctor)
        doctor.setOnClickListener {
            val intent2 = Intent(this, Signin2::class.java)
            startActivity(intent2)
        }
    }
    
    private fun saveAuthToken(token: String) {
        val prefs = getSharedPreferences("auth", MODE_PRIVATE)
        prefs.edit().putString("token", token).apply()
    }
    
    private fun navigateToMainScreen(userType: String) {
        val intent = if (userType == "doctor") {
            Intent(this, DoctorMainScreen::class.java)
        } else {
            Intent(this, MainScreen::class.java)
        }
        startActivity(intent)
        finish()
    }
    
    private fun showLoading(show: Boolean) {
        // Implement loading indicator
    }
    
    private fun showError(message: String) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show()
    }
}
```

## 9. Create Token Manager

```kotlin
// TokenManager.kt
object TokenManager {
    private const val TOKEN_KEY = "auth_token"
    
    fun saveToken(context: Context, token: String) {
        val prefs = context.getSharedPreferences("auth", Context.MODE_PRIVATE)
        prefs.edit().putString(TOKEN_KEY, token).apply()
    }
    
    fun getToken(context: Context): String? {
        val prefs = context.getSharedPreferences("auth", Context.MODE_PRIVATE)
        return prefs.getString(TOKEN_KEY, null)
    }
    
    fun removeToken(context: Context) {
        val prefs = context.getSharedPreferences("auth", Context.MODE_PRIVATE)
        prefs.edit().remove(TOKEN_KEY).apply()
    }
    
    fun isLoggedIn(context: Context): Boolean {
        return getToken(context) != null
    }
}
```

## 10. Update Appointment Fragment

```kotlin
// Appointment.kt (updated)
class Appointment : Fragment() {
    private lateinit var appointmentViewModel: AppointmentViewModel
    
    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        
        appointmentViewModel = ViewModelProvider(this)[AppointmentViewModel::class.java]
        
        setupObservers()
        loadAppointments()
        setupClickListeners()
    }
    
    private fun setupObservers() {
        appointmentViewModel.appointments.observe(viewLifecycleOwner) { appointments ->
            // Update UI with appointments
            updateAppointmentList(appointments)
        }
        
        appointmentViewModel.appointmentAction.observe(viewLifecycleOwner) { result ->
            when (result) {
                is AppointmentActionResult.Success -> {
                    Toast.makeText(context, "Action successful", Toast.LENGTH_SHORT).show()
                    loadAppointments() // Refresh list
                }
                is AppointmentActionResult.Error -> {
                    Toast.makeText(context, result.message, Toast.LENGTH_LONG).show()
                }
            }
        }
    }
    
    private fun loadAppointments() {
        appointmentViewModel.loadAppointments()
    }
    
    private fun setupClickListeners() {
        // Accept button
        val btnAcceptShradha = view?.findViewById<Button>(R.id.btn_accept_shradha)
        btnAcceptShradha?.setOnClickListener {
            appointmentViewModel.acceptAppointment("appointment_id_here")
        }
        
        // Reject button
        val btnRejectShradha = view?.findViewById<Button>(R.id.btn_reject_shradha)
        btnRejectShradha?.setOnClickListener {
            appointmentViewModel.rejectAppointment("appointment_id_here", "Reason for rejection")
        }
    }
    
    private fun updateAppointmentList(appointments: List<Appointment>) {
        // Update your RecyclerView or UI components here
        // This would replace the static data with dynamic data from API
    }
}
```

## 11. Backend Configuration

Make sure your backend server is running:

```bash
cd backend
npm install
npm run dev
```

For Android emulator, use `http://10.0.2.2:5000` as the base URL.
For real devices, use your computer's IP address: `http://YOUR_IP:5000`.

## 12. Testing the Integration

1. Start your backend server
2. Run the Android app
3. Test login/registration
4. Test appointment creation and management
5. Test health record operations

## Important Notes

- Always handle network errors gracefully
- Implement proper loading states
- Store tokens securely
- Handle token expiration
- Implement offline capabilities if needed
- Use proper error handling and user feedback
- Consider implementing retry mechanisms for failed requests

This integration provides a solid foundation for connecting your Android app with the Node.js backend API.

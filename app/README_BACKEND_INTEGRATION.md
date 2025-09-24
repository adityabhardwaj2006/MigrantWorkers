# Backend Integration Documentation

This document describes the complete backend integration for the MigrantHealthRecordApp Android application.

## Overview

The Android app has been fully integrated with the Node.js backend API using modern Android architecture patterns including:
- **Retrofit** for network communication
- **MVVM Architecture** with ViewModels and LiveData
- **Repository Pattern** for data management
- **Coroutines** for asynchronous operations
- **Token-based Authentication**

## Project Structure

```
app/src/main/java/com/example/migranthealthrecordapp/
├── models/                    # Data models for API responses
│   ├── User.kt
│   ├── AuthResponse.kt
│   ├── Appointment.kt
│   ├── HealthRecord.kt
│   └── Common.kt
├── network/                   # Network layer
│   ├── ApiService.kt         # Retrofit API interface
│   └── NetworkClient.kt      # Retrofit client configuration
├── repository/               # Repository pattern
│   ├── AuthRepository.kt
│   ├── AppointmentRepository.kt
│   ├── HealthRecordRepository.kt
│   └── DoctorRepository.kt
├── viewmodel/               # ViewModels for UI
│   ├── AuthViewModel.kt
│   ├── AppointmentViewModel.kt
│   ├── HealthRecordViewModel.kt
│   └── DoctorViewModel.kt
├── utils/                   # Utility classes
│   ├── TokenManager.kt      # Authentication token management
│   └── AuthUtils.kt         # Authentication utilities
└── [Existing Activities]    # Updated activities with API integration
```

## Key Features Implemented

### 1. Authentication System
- **Login**: Email/phone and password authentication
- **Registration**: Complete user registration with all required fields
- **Token Management**: Secure token storage and retrieval
- **Auto-login**: Check authentication status on app launch

### 2. Appointment Management
- **View Appointments**: Load and display appointments from API
- **Accept/Reject**: Accept or reject appointment requests
- **Create Appointments**: Create new appointment requests
- **Real-time Updates**: LiveData for real-time UI updates

### 3. Health Records
- **View Records**: Load and display health records
- **Create Records**: Add new health records
- **Privacy Control**: Support for private/public records

### 4. Doctor Management
- **Browse Doctors**: View available doctors
- **Filter by Specialization**: Filter doctors by specialization
- **Pagination**: Support for paginated results

## API Endpoints Integrated

### Authentication
- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `GET /auth/me` - Get current user
- `PUT /auth/updatedetails` - Update user details
- `POST /auth/logout` - User logout

### Appointments
- `GET /appointments` - Get appointments (paginated)
- `POST /appointments` - Create appointment
- `PUT /appointments/{id}/accept` - Accept appointment
- `PUT /appointments/{id}/reject` - Reject appointment

### Health Records
- `GET /health-records` - Get health records (paginated)
- `POST /health-records` - Create health record

### Doctors
- `GET /doctors` - Get doctors (paginated, filterable)

## Configuration

### Network Configuration
The app is configured to connect to:
- **Emulator**: `http://10.0.2.2:5000/api/`
- **Real Device**: `http://YOUR_SERVER_IP:5000/api/`

To change the server URL, update the `BASE_URL` in `NetworkClient.kt`.

### Dependencies Added
```kotlin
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
```

### Permissions Added
```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
```

## Usage Examples

### Login
```kotlin
val authViewModel: AuthViewModel by viewModels()
authViewModel.login("user@example.com", null, "password")
```

### Register
```kotlin
val registerRequest = RegisterRequest(
    firstName = "John",
    lastName = "Doe",
    email = "john@example.com",
    phone = "1234567890",
    password = "password",
    dateOfBirth = "1990-01-01",
    gender = "Male",
    userType = "patient",
    address = Address(...),
    emergencyContact = EmergencyContact(...)
)
authViewModel.register(registerRequest)
```

### Load Appointments
```kotlin
val appointmentViewModel: AppointmentViewModel by viewModels()
val token = TokenManager.getToken(context)
token?.let { appointmentViewModel.loadAppointments(it) }
```

### Accept Appointment
```kotlin
appointmentViewModel.acceptAppointment(token, "appointment_id")
```

## Error Handling

The integration includes comprehensive error handling:
- **Network Errors**: Connection timeouts, server errors
- **Authentication Errors**: Invalid credentials, expired tokens
- **Validation Errors**: Missing required fields
- **User Feedback**: Toast messages for all error states

## Security Features

- **Token Storage**: Secure token storage in SharedPreferences
- **Token Validation**: Automatic token validation for API calls
- **Logout**: Secure token removal on logout
- **Auto-login**: Check authentication status on app launch

## Testing the Integration

1. **Start Backend Server**:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. **Run Android App**:
   - Build and run the app
   - Test login/registration
   - Test appointment management
   - Test health record operations

3. **Check Network Logs**:
   - Enable network logging in `NetworkClient.kt`
   - Monitor API calls in Android Studio Logcat

## Troubleshooting

### Common Issues

1. **Connection Refused**:
   - Ensure backend server is running
   - Check server IP address in `NetworkClient.kt`
   - Verify network permissions

2. **Authentication Errors**:
   - Check token storage
   - Verify API endpoint URLs
   - Check request/response format

3. **Build Errors**:
   - Sync project after adding dependencies
   - Clean and rebuild project
   - Check Kotlin version compatibility

### Debug Tips

1. **Enable Network Logging**:
   ```kotlin
   private val loggingInterceptor = HttpLoggingInterceptor().apply {
       level = HttpLoggingInterceptor.Level.BODY
   }
   ```

2. **Check Token Storage**:
   ```kotlin
   val token = TokenManager.getToken(context)
   Log.d("Auth", "Token: $token")
   ```

3. **Monitor API Calls**:
   - Use Android Studio Network Inspector
   - Check Logcat for Retrofit logs

## Future Enhancements

1. **Offline Support**: Implement local database for offline functionality
2. **Push Notifications**: Add real-time notifications for appointments
3. **File Upload**: Support for health record attachments
4. **Biometric Authentication**: Add fingerprint/face authentication
5. **Caching**: Implement response caching for better performance

## Support

For issues or questions regarding the backend integration:
1. Check the troubleshooting section
2. Review the API documentation
3. Check network logs for detailed error information
4. Verify backend server status and configuration

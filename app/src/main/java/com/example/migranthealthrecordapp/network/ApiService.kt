package com.example.migranthealthrecordapp.network

import com.example.migranthealthrecordapp.models.*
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

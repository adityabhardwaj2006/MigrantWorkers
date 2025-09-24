package com.example.migranthealthrecordapp.repository

import com.example.migranthealthrecordapp.models.*
import com.example.migranthealthrecordapp.network.ApiService

class AppointmentRepository(private val apiService: ApiService) {
    
    suspend fun getAppointments(token: String, page: Int = 1, limit: Int = 10): Result<AppointmentsResponse> {
        return try {
            val response = apiService.getAppointments("Bearer $token", page, limit)
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to get appointments: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun createAppointment(token: String, appointment: CreateAppointmentRequest): Result<AppointmentResponse> {
        return try {
            val response = apiService.createAppointment("Bearer $token", appointment)
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to create appointment: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun acceptAppointment(token: String, appointmentId: String): Result<AppointmentResponse> {
        return try {
            val response = apiService.acceptAppointment("Bearer $token", appointmentId)
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to accept appointment: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun rejectAppointment(token: String, appointmentId: String, reason: String): Result<AppointmentResponse> {
        return try {
            val response = apiService.rejectAppointment("Bearer $token", appointmentId, RejectRequest(reason))
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to reject appointment: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

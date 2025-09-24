package com.example.migranthealthrecordapp.repository

import com.example.migranthealthrecordapp.models.DoctorsResponse
import com.example.migranthealthrecordapp.network.ApiService

class DoctorRepository(private val apiService: ApiService) {
    
    suspend fun getDoctors(
        token: String, 
        page: Int = 1, 
        limit: Int = 10, 
        specialization: String? = null
    ): Result<DoctorsResponse> {
        return try {
            val response = apiService.getDoctors("Bearer $token", page, limit, specialization)
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to get doctors: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

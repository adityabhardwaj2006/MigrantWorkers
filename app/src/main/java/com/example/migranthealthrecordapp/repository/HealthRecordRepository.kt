package com.example.migranthealthrecordapp.repository

import com.example.migranthealthrecordapp.models.*
import com.example.migranthealthrecordapp.network.ApiService

class HealthRecordRepository(private val apiService: ApiService) {
    
    suspend fun getHealthRecords(token: String, page: Int = 1, limit: Int = 10): Result<HealthRecordsResponse> {
        return try {
            val response = apiService.getHealthRecords("Bearer $token", page, limit)
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to get health records: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
    
    suspend fun createHealthRecord(token: String, healthRecord: CreateHealthRecordRequest): Result<HealthRecordResponse> {
        return try {
            val response = apiService.createHealthRecord("Bearer $token", healthRecord)
            if (response.isSuccessful) {
                Result.success(response.body()!!)
            } else {
                Result.failure(Exception("Failed to create health record: ${response.message()}"))
            }
        } catch (e: Exception) {
            Result.failure(e)
        }
    }
}

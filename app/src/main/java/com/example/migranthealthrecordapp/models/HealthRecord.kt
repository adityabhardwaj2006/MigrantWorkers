package com.example.migranthealthrecordapp.models

data class HealthRecord(
    val _id: String,
    val patient: User,
    val doctor: User?,
    val recordType: String,
    val title: String,
    val description: String,
    val date: String,
    val attachments: List<String>?,
    val isPrivate: Boolean,
    val createdAt: String,
    val updatedAt: String
)

data class CreateHealthRecordRequest(
    val recordType: String,
    val title: String,
    val description: String,
    val date: String,
    val attachments: List<String>? = null,
    val isPrivate: Boolean = false
)

data class HealthRecordResponse(
    val success: Boolean,
    val data: HealthRecord
)

data class HealthRecordsResponse(
    val success: Boolean,
    val count: Int,
    val pagination: Pagination,
    val data: List<HealthRecord>
)

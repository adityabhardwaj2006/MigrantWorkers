package com.example.migranthealthrecordapp.models

data class ApiResponse(
    val success: Boolean,
    val message: String
)

data class Pagination(
    val page: Int,
    val limit: Int,
    val total: Int,
    val pages: Int
)

data class DoctorsResponse(
    val success: Boolean,
    val count: Int,
    val pagination: Pagination,
    val data: List<User>
)

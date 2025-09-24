package com.example.migranthealthrecordapp.models

data class AuthResponse(
    val success: Boolean,
    val token: String,
    val data: AuthData
)

data class AuthData(
    val user: User
)

data class LoginRequest(
    val email: String? = null,
    val phone: String? = null,
    val password: String
)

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

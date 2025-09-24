package com.example.migranthealthrecordapp.models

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

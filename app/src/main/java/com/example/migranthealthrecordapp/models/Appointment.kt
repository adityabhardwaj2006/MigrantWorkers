package com.example.migranthealthrecordapp.models

data class Appointment(
    val _id: String,
    val patient: User,
    val doctor: User,
    val date: String,
    val time: String,
    val status: String,
    val reason: String,
    val notes: String?,
    val createdAt: String,
    val updatedAt: String
)

data class CreateAppointmentRequest(
    val doctorId: String,
    val date: String,
    val time: String,
    val reason: String,
    val notes: String? = null
)

data class RejectRequest(
    val reason: String
)

data class AppointmentResponse(
    val success: Boolean,
    val data: Appointment
)

data class AppointmentsResponse(
    val success: Boolean,
    val count: Int,
    val pagination: Pagination,
    val data: List<Appointment>
)

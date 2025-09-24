package com.example.migranthealthrecordapp.viewmodel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.migranthealthrecordapp.models.*
import com.example.migranthealthrecordapp.network.NetworkClient
import com.example.migranthealthrecordapp.repository.AppointmentRepository
import kotlinx.coroutines.launch

class AppointmentViewModel : ViewModel() {
    private val appointmentRepository = AppointmentRepository(NetworkClient.apiService)
    
    private val _appointments = MutableLiveData<List<Appointment>>()
    val appointments: LiveData<List<Appointment>> = _appointments
    
    private val _appointmentState = MutableLiveData<AppointmentState>()
    val appointmentState: LiveData<AppointmentState> = _appointmentState
    
    private val _appointmentAction = MutableLiveData<AppointmentActionResult>()
    val appointmentAction: LiveData<AppointmentActionResult> = _appointmentAction
    
    fun loadAppointments(token: String, page: Int = 1, limit: Int = 10) {
        viewModelScope.launch {
            _appointmentState.value = AppointmentState.Loading
            
            appointmentRepository.getAppointments(token, page, limit)
                .onSuccess { response ->
                    _appointments.value = response.data
                    _appointmentState.value = AppointmentState.Success(response.data)
                }
                .onFailure { error ->
                    _appointmentState.value = AppointmentState.Error(error.message ?: "Failed to load appointments")
                }
        }
    }
    
    fun createAppointment(token: String, appointment: CreateAppointmentRequest) {
        viewModelScope.launch {
            _appointmentAction.value = AppointmentActionResult.Loading
            
            appointmentRepository.createAppointment(token, appointment)
                .onSuccess { response ->
                    _appointmentAction.value = AppointmentActionResult.Success("Appointment created successfully")
                    // Refresh the appointments list
                    loadAppointments(token)
                }
                .onFailure { error ->
                    _appointmentAction.value = AppointmentActionResult.Error(error.message ?: "Failed to create appointment")
                }
        }
    }
    
    fun acceptAppointment(token: String, appointmentId: String) {
        viewModelScope.launch {
            _appointmentAction.value = AppointmentActionResult.Loading
            
            appointmentRepository.acceptAppointment(token, appointmentId)
                .onSuccess { response ->
                    _appointmentAction.value = AppointmentActionResult.Success("Appointment accepted successfully")
                    // Refresh the appointments list
                    loadAppointments(token)
                }
                .onFailure { error ->
                    _appointmentAction.value = AppointmentActionResult.Error(error.message ?: "Failed to accept appointment")
                }
        }
    }
    
    fun rejectAppointment(token: String, appointmentId: String, reason: String) {
        viewModelScope.launch {
            _appointmentAction.value = AppointmentActionResult.Loading
            
            appointmentRepository.rejectAppointment(token, appointmentId, reason)
                .onSuccess { response ->
                    _appointmentAction.value = AppointmentActionResult.Success("Appointment rejected successfully")
                    // Refresh the appointments list
                    loadAppointments(token)
                }
                .onFailure { error ->
                    _appointmentAction.value = AppointmentActionResult.Error(error.message ?: "Failed to reject appointment")
                }
        }
    }
}

// States
sealed class AppointmentState {
    object Loading : AppointmentState()
    data class Success(val appointments: List<Appointment>) : AppointmentState()
    data class Error(val message: String) : AppointmentState()
}

sealed class AppointmentActionResult {
    object Loading : AppointmentActionResult()
    data class Success(val message: String) : AppointmentActionResult()
    data class Error(val message: String) : AppointmentActionResult()
}

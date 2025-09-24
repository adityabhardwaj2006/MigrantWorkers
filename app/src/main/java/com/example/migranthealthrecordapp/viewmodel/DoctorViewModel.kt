package com.example.migranthealthrecordapp.viewmodel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.migranthealthrecordapp.models.DoctorsResponse
import com.example.migranthealthrecordapp.models.User
import com.example.migranthealthrecordapp.network.NetworkClient
import com.example.migranthealthrecordapp.repository.DoctorRepository
import kotlinx.coroutines.launch

class DoctorViewModel : ViewModel() {
    private val doctorRepository = DoctorRepository(NetworkClient.apiService)
    
    private val _doctors = MutableLiveData<List<User>>()
    val doctors: LiveData<List<User>> = _doctors
    
    private val _doctorState = MutableLiveData<DoctorState>()
    val doctorState: LiveData<DoctorState> = _doctorState
    
    fun loadDoctors(token: String, page: Int = 1, limit: Int = 10, specialization: String? = null) {
        viewModelScope.launch {
            _doctorState.value = DoctorState.Loading
            
            doctorRepository.getDoctors(token, page, limit, specialization)
                .onSuccess { response ->
                    _doctors.value = response.data
                    _doctorState.value = DoctorState.Success(response.data)
                }
                .onFailure { error ->
                    _doctorState.value = DoctorState.Error(error.message ?: "Failed to load doctors")
                }
        }
    }
}

// States
sealed class DoctorState {
    object Loading : DoctorState()
    data class Success(val doctors: List<User>) : DoctorState()
    data class Error(val message: String) : DoctorState()
}

package com.example.migranthealthrecordapp.viewmodel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.migranthealthrecordapp.models.*
import com.example.migranthealthrecordapp.network.NetworkClient
import com.example.migranthealthrecordapp.repository.HealthRecordRepository
import kotlinx.coroutines.launch

class HealthRecordViewModel : ViewModel() {
    private val healthRecordRepository = HealthRecordRepository(NetworkClient.apiService)
    
    private val _healthRecords = MutableLiveData<List<HealthRecord>>()
    val healthRecords: LiveData<List<HealthRecord>> = _healthRecords
    
    private val _healthRecordState = MutableLiveData<HealthRecordState>()
    val healthRecordState: LiveData<HealthRecordState> = _healthRecordState
    
    private val _healthRecordAction = MutableLiveData<HealthRecordActionResult>()
    val healthRecordAction: LiveData<HealthRecordActionResult> = _healthRecordAction
    
    fun loadHealthRecords(token: String, page: Int = 1, limit: Int = 10) {
        viewModelScope.launch {
            _healthRecordState.value = HealthRecordState.Loading
            
            healthRecordRepository.getHealthRecords(token, page, limit)
                .onSuccess { response ->
                    _healthRecords.value = response.data
                    _healthRecordState.value = HealthRecordState.Success(response.data)
                }
                .onFailure { error ->
                    _healthRecordState.value = HealthRecordState.Error(error.message ?: "Failed to load health records")
                }
        }
    }
    
    fun createHealthRecord(token: String, healthRecord: CreateHealthRecordRequest) {
        viewModelScope.launch {
            _healthRecordAction.value = HealthRecordActionResult.Loading
            
            healthRecordRepository.createHealthRecord(token, healthRecord)
                .onSuccess { response ->
                    _healthRecordAction.value = HealthRecordActionResult.Success("Health record created successfully")
                    // Refresh the health records list
                    loadHealthRecords(token)
                }
                .onFailure { error ->
                    _healthRecordAction.value = HealthRecordActionResult.Error(error.message ?: "Failed to create health record")
                }
        }
    }
}

// States
sealed class HealthRecordState {
    object Loading : HealthRecordState()
    data class Success(val healthRecords: List<HealthRecord>) : HealthRecordState()
    data class Error(val message: String) : HealthRecordState()
}

sealed class HealthRecordActionResult {
    object Loading : HealthRecordActionResult()
    data class Success(val message: String) : HealthRecordActionResult()
    data class Error(val message: String) : HealthRecordActionResult()
}

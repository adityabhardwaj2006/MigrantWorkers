package com.example.migranthealthrecordapp.viewmodel

import androidx.lifecycle.LiveData
import androidx.lifecycle.MutableLiveData
import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.migranthealthrecordapp.models.*
import com.example.migranthealthrecordapp.network.NetworkClient
import com.example.migranthealthrecordapp.repository.AuthRepository
import kotlinx.coroutines.launch

class AuthViewModel : ViewModel() {
    private val authRepository = AuthRepository(NetworkClient.apiService)
    
    private val _loginState = MutableLiveData<LoginState>()
    val loginState: LiveData<LoginState> = _loginState
    
    private val _registerState = MutableLiveData<RegisterState>()
    val registerState: LiveData<RegisterState> = _registerState
    
    private val _userState = MutableLiveData<UserState>()
    val userState: LiveData<UserState> = _userState
    
    fun login(email: String?, phone: String?, password: String) {
        viewModelScope.launch {
            _loginState.value = LoginState.Loading
            
            authRepository.login(email, phone, password)
                .onSuccess { response ->
                    _loginState.value = LoginState.Success(response)
                }
                .onFailure { error ->
                    _loginState.value = LoginState.Error(error.message ?: "Login failed")
                }
        }
    }
    
    fun register(userData: RegisterRequest) {
        viewModelScope.launch {
            _registerState.value = RegisterState.Loading
            
            authRepository.register(userData)
                .onSuccess { response ->
                    _registerState.value = RegisterState.Success(response)
                }
                .onFailure { error ->
                    _registerState.value = RegisterState.Error(error.message ?: "Registration failed")
                }
        }
    }
    
    fun getCurrentUser(token: String) {
        viewModelScope.launch {
            _userState.value = UserState.Loading
            
            authRepository.getCurrentUser(token)
                .onSuccess { response ->
                    _userState.value = UserState.Success(response.data.user)
                }
                .onFailure { error ->
                    _userState.value = UserState.Error(error.message ?: "Failed to get user")
                }
        }
    }
    
    fun updateUserDetails(token: String, user: User) {
        viewModelScope.launch {
            _userState.value = UserState.Loading
            
            authRepository.updateUserDetails(token, user)
                .onSuccess { response ->
                    _userState.value = UserState.Success(response.data.user)
                }
                .onFailure { error ->
                    _userState.value = UserState.Error(error.message ?: "Failed to update user")
                }
        }
    }
    
    fun logout(token: String) {
        viewModelScope.launch {
            authRepository.logout(token)
                .onSuccess {
                    _loginState.value = LoginState.LoggedOut
                }
                .onFailure { error ->
                    // Even if logout fails on server, we can still clear local state
                    _loginState.value = LoginState.LoggedOut
                }
        }
    }
}

// States
sealed class LoginState {
    object Loading : LoginState()
    data class Success(val response: AuthResponse) : LoginState()
    data class Error(val message: String) : LoginState()
    object LoggedOut : LoginState()
}

sealed class RegisterState {
    object Loading : RegisterState()
    data class Success(val response: AuthResponse) : RegisterState()
    data class Error(val message: String) : RegisterState()
}

sealed class UserState {
    object Loading : UserState()
    data class Success(val user: User) : UserState()
    data class Error(val message: String) : UserState()
}

package com.example.migranthealthrecordapp

import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.Toast
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.Observer
import com.example.migranthealthrecordapp.utils.TokenManager
import com.example.migranthealthrecordapp.viewmodel.AuthViewModel

class Signin : BaseActivity() {
    private val authViewModel: AuthViewModel by viewModels()
    private lateinit var emailEditText: EditText
    private lateinit var passwordEditText: EditText

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_signin)
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        // Initialize views
        emailEditText = findViewById(R.id.emailEditText)
        passwordEditText = findViewById(R.id.passwordEditText)
        val signin = findViewById<Button>(R.id.loginBtn)
        val signup = findViewById<Button>(R.id.signupBtn)

        // Setup observers
        setupObservers()

        signin.setOnClickListener {
            val email = emailEditText.text.toString().trim()
            val password = passwordEditText.text.toString().trim()

            if (email.isEmpty() || password.isEmpty()) {
                Toast.makeText(this, "Please fill in all fields", Toast.LENGTH_SHORT).show()
                return@setOnClickListener
            }

            authViewModel.login(email, null, password)
        }

        signup.setOnClickListener {
            val intent = Intent(this, Register::class.java)
            startActivity(intent)
        }
    }

    private fun setupObservers() {
        authViewModel.loginState.observe(this, Observer { state ->
            when (state) {
                is AuthViewModel.LoginState.Loading -> {
                    // Show loading indicator
                    showLoading(true)
                }
                is AuthViewModel.LoginState.Success -> {
                    showLoading(false)
                    // Save token and navigate to main screen
                    TokenManager.saveToken(this, state.response.token)
                    navigateToMainScreen(state.response.data.user.userType)
                }
                is AuthViewModel.LoginState.Error -> {
                    showLoading(false)
                    Toast.makeText(this, state.message, Toast.LENGTH_LONG).show()
                }
                is AuthViewModel.LoginState.LoggedOut -> {
                    // Handle logout if needed
                }
            }
        })
    }

    private fun navigateToMainScreen(userType: String) {
        val intent = if (userType == "doctor") {
            Intent(this, DoctorMainScreen::class.java)
        } else {
            Intent(this, MainScreen::class.java)
        }
        startActivity(intent)
        finish()
    }

    private fun showLoading(show: Boolean) {
        // Implement loading indicator
        // You can add a progress bar or disable buttons here
    }
}
package com.example.migranthealthrecordapp

import android.content.Intent
import android.os.Bundle
import android.widget.Button
import android.widget.EditText
import android.widget.TextView
import android.widget.Toast
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.lifecycle.Observer
import com.example.migranthealthrecordapp.models.Address
import com.example.migranthealthrecordapp.models.EmergencyContact
import com.example.migranthealthrecordapp.models.RegisterRequest
import com.example.migranthealthrecordapp.utils.TokenManager
import com.example.migranthealthrecordapp.viewmodel.AuthViewModel

class Register : BaseActivity() {
    private val authViewModel: AuthViewModel by viewModels()
    private lateinit var firstNameEditText: EditText
    private lateinit var lastNameEditText: EditText
    private lateinit var emailEditText: EditText
    private lateinit var phoneEditText: EditText
    private lateinit var passwordEditText: EditText
    private lateinit var dateOfBirthEditText: EditText
    private lateinit var genderEditText: EditText
    private lateinit var streetEditText: EditText
    private lateinit var cityEditText: EditText
    private lateinit var stateEditText: EditText
    private lateinit var pincodeEditText: EditText
    private lateinit var countryEditText: EditText
    private lateinit var emergencyNameEditText: EditText
    private lateinit var emergencyPhoneEditText: EditText
    private lateinit var emergencyRelationshipEditText: EditText

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_register)

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        // Initialize views
        initializeViews()

        // Setup observers
        setupObservers()

        val signin = findViewById<TextView>(R.id.textView7)
        signin.setOnClickListener {
            val intent = Intent(this, Signin::class.java)
            startActivity(intent)
        }

        val signup = findViewById<Button>(R.id.signupBtn)
        signup.setOnClickListener {
            registerUser()
        }
    }

    private fun initializeViews() {
        firstNameEditText = findViewById(R.id.firstNameEditText)
        lastNameEditText = findViewById(R.id.lastNameEditText)
        emailEditText = findViewById(R.id.emailEditText)
        phoneEditText = findViewById(R.id.phoneEditText)
        passwordEditText = findViewById(R.id.passwordEditText)
        dateOfBirthEditText = findViewById(R.id.dateOfBirthEditText)
        genderEditText = findViewById(R.id.genderEditText)
        streetEditText = findViewById(R.id.streetEditText)
        cityEditText = findViewById(R.id.cityEditText)
        stateEditText = findViewById(R.id.stateEditText)
        pincodeEditText = findViewById(R.id.pincodeEditText)
        countryEditText = findViewById(R.id.countryEditText)
        emergencyNameEditText = findViewById(R.id.emergencyNameEditText)
        emergencyPhoneEditText = findViewById(R.id.emergencyPhoneEditText)
        emergencyRelationshipEditText = findViewById(R.id.emergencyRelationshipEditText)
    }

    private fun setupObservers() {
        authViewModel.registerState.observe(this, Observer { state ->
            when (state) {
                is AuthViewModel.RegisterState.Loading -> {
                    showLoading(true)
                }
                is AuthViewModel.RegisterState.Success -> {
                    showLoading(false)
                    // Save token and navigate to main screen
                    TokenManager.saveToken(this, state.response.token)
                    navigateToMainScreen(state.response.data.user.userType)
                }
                is AuthViewModel.RegisterState.Error -> {
                    showLoading(false)
                    Toast.makeText(this, state.message, Toast.LENGTH_LONG).show()
                }
            }
        })
    }

    private fun registerUser() {
        val firstName = firstNameEditText.text.toString().trim()
        val lastName = lastNameEditText.text.toString().trim()
        val email = emailEditText.text.toString().trim()
        val phone = phoneEditText.text.toString().trim()
        val password = passwordEditText.text.toString().trim()
        val dateOfBirth = dateOfBirthEditText.text.toString().trim()
        val gender = genderEditText.text.toString().trim()
        val street = streetEditText.text.toString().trim()
        val city = cityEditText.text.toString().trim()
        val state = stateEditText.text.toString().trim()
        val pincode = pincodeEditText.text.toString().trim()
        val country = countryEditText.text.toString().trim()
        val emergencyName = emergencyNameEditText.text.toString().trim()
        val emergencyPhone = emergencyPhoneEditText.text.toString().trim()
        val emergencyRelationship = emergencyRelationshipEditText.text.toString().trim()

        if (firstName.isEmpty() || lastName.isEmpty() || email.isEmpty() || 
            phone.isEmpty() || password.isEmpty() || dateOfBirth.isEmpty() || 
            gender.isEmpty() || city.isEmpty() || state.isEmpty() || 
            pincode.isEmpty() || country.isEmpty() || emergencyName.isEmpty() || 
            emergencyPhone.isEmpty() || emergencyRelationship.isEmpty()) {
            Toast.makeText(this, "Please fill in all required fields", Toast.LENGTH_SHORT).show()
            return
        }

        val address = Address(
            street = if (street.isEmpty()) null else street,
            city = city,
            state = state,
            pincode = pincode,
            country = country
        )

        val emergencyContact = EmergencyContact(
            name = emergencyName,
            phone = emergencyPhone,
            relationship = emergencyRelationship
        )

        val registerRequest = RegisterRequest(
            firstName = firstName,
            lastName = lastName,
            email = email,
            phone = phone,
            password = password,
            dateOfBirth = dateOfBirth,
            gender = gender,
            userType = "patient", // Default to patient for user registration
            address = address,
            emergencyContact = emergencyContact,
            preferredLanguage = "en"
        )

        authViewModel.register(registerRequest)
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

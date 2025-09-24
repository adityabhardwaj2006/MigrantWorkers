package com.example.migranthealthrecordapp

import android.content.Intent
import android.os.Bundle
import android.widget.ArrayAdapter
import android.widget.AutoCompleteTextView
import android.widget.Button
import android.widget.TextView
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class Register2 : BaseActivity() {

    override fun attachBaseContext(newBase: android.content.Context) {
        // Apply saved locale before creating the activity
        super.attachBaseContext(LocaleHelper.loadLocale(newBase))
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_register2)

        // Handle system bars padding
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        // Sign In click
        val signin = findViewById<TextView>(R.id.signInLink)
        signin.setOnClickListener {
            val intent = Intent(this, Signin2::class.java)
            startActivity(intent)
        }

        // Sign Up click
        val signup = findViewById<Button>(R.id.signupBtn)
        signup.setOnClickListener {
            val intent = Intent(this, DoctorMainScreen::class.java)
            startActivity(intent)
        }

        // Specialization dropdown
        val specializationDropdown = findViewById<AutoCompleteTextView>(R.id.specializationDropdown)

        // Load array from resources based on current locale
        val specializations = resources.getStringArray(R.array.specializations)

        // Create adapter and attach
        val adapter = ArrayAdapter(this, android.R.layout.simple_dropdown_item_1line, specializations)
        specializationDropdown.setAdapter(adapter)
    }
}

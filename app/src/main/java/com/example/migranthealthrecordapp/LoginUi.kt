package com.example.migranthealthrecordapp

import android.content.Intent
import android.content.SharedPreferences
import android.os.Bundle
import android.widget.AdapterView
import android.widget.ArrayAdapter
import android.widget.FrameLayout
import android.widget.Spinner
import androidx.activity.enableEdgeToEdge
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class LoginUi : BaseActivity()  {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        enableEdgeToEdge()
        setContentView(R.layout.activity_login_ui)

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        // -------- Spinner for language selection ----------
        val spinner = findViewById<Spinner>(R.id.spinnerLanguage)
        val languages = arrayOf(
            "English",
            "हिन्दी",   // Hindi
            "മലയാളം",  // Malayalam
            "தமிழ்",   // Tamil
            "ಕನ್ನಡ",   // Kannada
            "తెలుగు",  // Telugu
            "বাংলা",   // Bengali
            "ଓଡିଆ"    // Odia
        )
        val adapter = ArrayAdapter(this, android.R.layout.simple_spinner_item, languages)
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item)
        spinner.adapter = adapter

        // Get saved language (default = English)
        val prefs = getSharedPreferences("Settings", MODE_PRIVATE)
        val savedLang = prefs.getString("App_Lang", "en") // default English
        when (savedLang) {
            "en" -> spinner.setSelection(0) // English
            "hi" -> spinner.setSelection(1) // Hindi
            "ml" -> spinner.setSelection(2) // Malayalam
            "ta" -> spinner.setSelection(3) // Tamil
            "kn" -> spinner.setSelection(4) // Kannada
            "te" -> spinner.setSelection(5) // Telugu
            "bn" -> spinner.setSelection(6) // Bengali
            "or" -> spinner.setSelection(7) // Odia
            else -> spinner.setSelection(0) // fallback to English
        }


        // Prevent reload on first automatic trigger
        var firstTime = true
        spinner.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(
                parent: android.widget.AdapterView<*>?, view: android.view.View?, position: Int, id: Long
            ) {
                if (firstTime) {
                    firstTime = false
                    return
                }
                when (position) {
                    0 -> setLocale("en") // English
                    1 -> setLocale("hi") // Hindi
                    2 -> setLocale("ml") // Malayalam
                    3 -> setLocale("ta") // Tamil
                    4 -> setLocale("kn") // Kannada
                    5 -> setLocale("te") // Telugu
                    6 -> setLocale("bn") // Bengali
                    7 -> setLocale("or") // Odia
                }
            }

            override fun onNothingSelected(parent: android.widget.AdapterView<*>?) {}
        }

        // -------- Card clicks for login options ----------
        val user = findViewById<FrameLayout>(R.id.cardUser)
        user.setOnClickListener {
            val intent = Intent(this, Signin::class.java)
            startActivity(intent)
        }

        val doctor = findViewById<FrameLayout>(R.id.cardDoctor)
        doctor.setOnClickListener {
            val intent2 = Intent(this, Signin2::class.java)
            startActivity(intent2)
        }
    }

    // ----- Change Locale -----
    private fun setLocale(langCode: String) {
        val prefs = getSharedPreferences("Settings", MODE_PRIVATE)
        val currentLang = prefs.getString("App_Lang", "en")

        if (currentLang == langCode) return // avoid unnecessary reload

        prefs.edit().putString("App_Lang", langCode).apply()

        // restart activity so BaseActivity.attachBaseContext runs again
        recreate()
    }
}

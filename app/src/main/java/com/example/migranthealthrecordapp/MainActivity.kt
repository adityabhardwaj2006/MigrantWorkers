package com.example.migranthealthrecordapp

import android.content.Intent
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.appcompat.app.AppCompatDelegate
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class MainActivity : AppCompatActivity() {

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // Disable dark mode
        AppCompatDelegate.setDefaultNightMode(AppCompatDelegate.MODE_NIGHT_NO)

        // Set layout (make sure root layout in activity_main.xml has android:id="@+id/main")
        setContentView(R.layout.activity_main)

        // Enable edge-to-edge layout
        enableEdgeToEdge()

        // Hide ActionBar
        supportActionBar?.hide()

        // Apply system bar padding
        val mainView = findViewById<android.view.View>(R.id.main)
        ViewCompat.setOnApplyWindowInsetsListener(mainView) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        // Delay 1.5 seconds, then check authentication and navigate accordingly
        Handler(Looper.getMainLooper()).postDelayed({
            com.example.migranthealthrecordapp.utils.AuthUtils.checkAuthAndNavigate(this@MainActivity)
            finish() // IMPORTANT: remove MainActivity from back stack
        }, 1500)
    }
}

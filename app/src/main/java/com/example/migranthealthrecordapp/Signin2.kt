package com.example.migranthealthrecordapp

import android.content.Intent
import android.os.Bundle
import android.widget.Button
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat

class Signin2 : BaseActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_signin2)
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }
        var signin = findViewById<Button>(R.id.loginBtn)
        signin.setOnClickListener {
            var intent = Intent(this, DoctorMainScreen::class.java)
            startActivity(intent)


        }
        var signup = findViewById<Button>(R.id.signupBtn)
        signup.setOnClickListener {
            var intent = Intent(this, Register2::class.java)
            startActivity(intent)


        }
    }
}
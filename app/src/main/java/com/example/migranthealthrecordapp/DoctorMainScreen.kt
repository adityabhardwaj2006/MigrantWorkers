package com.example.migranthealthrecordapp

import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.fragment.app.Fragment
import com.google.android.material.bottomnavigation.BottomNavigationView

class DoctorMainScreen : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_doctor_main_screen)

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }
        val bottomView = findViewById<BottomNavigationView>(R.id.bottom_navigation)
        replaceWithFragment(Home2())
        bottomView.setOnItemSelectedListener {
            when(it.itemId){
                R.id.nav_home2 -> replaceWithFragment(Home2())
                R.id.nav_consult2 -> replaceWithFragment(Patient())
                R.id.nav_record2 -> replaceWithFragment(Appointment())
                R.id.nav_profile2 -> replaceWithFragment(Profile2())
                else -> {

                }

            }
            true
        }
    }

    private fun replaceWithFragment(fragment: Fragment) {
        val fragmentManager = supportFragmentManager
        val fragmentTransaction = fragmentManager.beginTransaction()
        fragmentTransaction.replace(R.id.frame_container,fragment)
        fragmentTransaction.commit()
    }
}

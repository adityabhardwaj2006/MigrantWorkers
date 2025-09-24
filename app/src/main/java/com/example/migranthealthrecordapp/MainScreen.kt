package com.example.migranthealthrecordapp

import android.app.FragmentManager
import android.os.Bundle
import androidx.activity.enableEdgeToEdge
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import androidx.fragment.app.Fragment
import com.google.android.material.bottomnavigation.BottomNavigationView

class MainScreen : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContentView(R.layout.activity_main_screen)

        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main)) { v, insets ->
            val systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom)
            insets
        }

        val bottomView = findViewById<BottomNavigationView>(R.id.bottom_navigation)

        // ✅ Load Home fragment initially
        replaceWithFragment(Home())

        // ✅ Mark Home as selected in the nav bar
        bottomView.selectedItemId = R.id.nav_home

        // Handle navigation
        bottomView.setOnItemSelectedListener {
            when (it.itemId) {
                R.id.nav_home -> replaceWithFragment(Home())
                R.id.nav_consult -> replaceWithFragment(Consult())
                R.id.nav_record -> replaceWithFragment(Records())
                R.id.nav_profile -> replaceWithFragment(Profile())
                R.id.nav_help -> replaceWithFragment(HelpAndSupport())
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
package com.example.migranthealthrecordapp

import android.content.Context
import android.content.SharedPreferences
import android.content.res.Configuration
import androidx.appcompat.app.AppCompatActivity
import java.util.*

open class BaseActivity : AppCompatActivity() {
    override fun attachBaseContext(newBase: Context) {
        val prefs = newBase.getSharedPreferences("Settings", MODE_PRIVATE)
        val lang = prefs.getString("App_Lang", "en") ?: "en"

        val locale = Locale(lang)
        Locale.setDefault(locale)

        val config = newBase.resources.configuration
        config.setLocale(locale)

        val context = newBase.createConfigurationContext(config)
        super.attachBaseContext(context)
    }

    // Wrap a context with the current app locale
    fun applyLocale(context: Context): Context {
        val prefs: SharedPreferences = context.getSharedPreferences("Settings", MODE_PRIVATE)
        val lang = prefs.getString("App_Lang", "en") ?: "en"

        val locale = Locale(lang)
        Locale.setDefault(locale)

        val config = Configuration(context.resources.configuration)
        config.setLocale(locale)

        return context.createConfigurationContext(config)
    }
}

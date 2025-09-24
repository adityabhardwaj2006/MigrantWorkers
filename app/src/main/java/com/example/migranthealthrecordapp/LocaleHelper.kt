package com.example.migranthealthrecordapp

import android.content.Context
import android.content.SharedPreferences
import android.content.res.Configuration
import java.util.*

object LocaleHelper {
    fun setLocale(context: Context, langCode: String): Context {
        val locale = Locale(langCode)
        Locale.setDefault(locale)

        val config = Configuration()
        config.setLocale(locale)

        val prefs: SharedPreferences =
            context.getSharedPreferences("Settings", Context.MODE_PRIVATE)
        prefs.edit().putString("App_Lang", langCode).apply()

        return context.createConfigurationContext(config)
    }

    fun loadLocale(context: Context): Context {
        val prefs: SharedPreferences =
            context.getSharedPreferences("Settings", Context.MODE_PRIVATE)
        val language = prefs.getString("App_Lang", "en") ?: "en"
        return setLocale(context, language)
    }
}

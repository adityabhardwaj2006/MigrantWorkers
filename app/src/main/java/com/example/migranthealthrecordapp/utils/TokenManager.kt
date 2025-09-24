package com.example.migranthealthrecordapp.utils

import android.content.Context

object TokenManager {
    private const val TOKEN_KEY = "auth_token"
    private const val PREF_NAME = "auth"
    
    fun saveToken(context: Context, token: String) {
        val prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
        prefs.edit().putString(TOKEN_KEY, token).apply()
    }
    
    fun getToken(context: Context): String? {
        val prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
        return prefs.getString(TOKEN_KEY, null)
    }
    
    fun removeToken(context: Context) {
        val prefs = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)
        prefs.edit().remove(TOKEN_KEY).apply()
    }
    
    fun isLoggedIn(context: Context): Boolean {
        return getToken(context) != null
    }
}

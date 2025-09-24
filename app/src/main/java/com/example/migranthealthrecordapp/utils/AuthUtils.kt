package com.example.migranthealthrecordapp.utils

import android.content.Context
import android.content.Intent
import com.example.migranthealthrecordapp.DoctorMainScreen
import com.example.migranthealthrecordapp.LoginUi
import com.example.migranthealthrecordapp.MainScreen

object AuthUtils {
    
    fun checkAuthAndNavigate(context: Context) {
        if (TokenManager.isLoggedIn(context)) {
            // User is logged in, navigate to appropriate main screen
            // You might want to get user type from stored preferences or API
            val intent = Intent(context, MainScreen::class.java)
            context.startActivity(intent)
        } else {
            // User is not logged in, navigate to login screen
            val intent = Intent(context, LoginUi::class.java)
            context.startActivity(intent)
        }
    }
    
    fun logout(context: Context) {
        TokenManager.removeToken(context)
        val intent = Intent(context, LoginUi::class.java)
        intent.flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
        context.startActivity(intent)
    }
}

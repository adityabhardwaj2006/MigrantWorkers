package com.example.migranthealthrecordapp

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.fragment.app.viewModels
import androidx.lifecycle.Observer
import com.example.migranthealthrecordapp.models.HealthRecord
import com.example.migranthealthrecordapp.utils.TokenManager
import com.example.migranthealthrecordapp.viewmodel.HealthRecordViewModel

class Records : Fragment() {
    private val healthRecordViewModel: HealthRecordViewModel by viewModels()
    private var currentToken: String? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
    }

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View? {
        // Inflate the layout for this fragment
        return inflater.inflate(R.layout.fragment_records, container, false)
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)
        
        val activityContext = requireActivity()
        currentToken = TokenManager.getToken(activityContext)

        // Setup observers
        setupObservers()

        // Load health records if token is available
        currentToken?.let { token ->
            healthRecordViewModel.loadHealthRecords(token)
        } ?: run {
            Toast.makeText(activityContext, "Please login to view health records", Toast.LENGTH_SHORT).show()
        }
    }

    private fun setupObservers() {
        healthRecordViewModel.healthRecords.observe(viewLifecycleOwner, Observer { healthRecords ->
            // Update UI with dynamic health records
            updateHealthRecordsList(healthRecords)
        })

        healthRecordViewModel.healthRecordAction.observe(viewLifecycleOwner, Observer { result ->
            when (result) {
                is HealthRecordViewModel.HealthRecordActionResult.Success -> {
                    Toast.makeText(context, result.message, Toast.LENGTH_SHORT).show()
                    // Refresh health records
                    currentToken?.let { token ->
                        healthRecordViewModel.loadHealthRecords(token)
                    }
                }
                is HealthRecordViewModel.HealthRecordActionResult.Error -> {
                    Toast.makeText(context, result.message, Toast.LENGTH_LONG).show()
                }
                is HealthRecordViewModel.HealthRecordActionResult.Loading -> {
                    // Show loading state
                }
            }
        })
    }

    private fun updateHealthRecordsList(healthRecords: List<HealthRecord>) {
        // This would update your RecyclerView or UI components with dynamic data
        // You would typically use a RecyclerView adapter here
        // For now, you can add logging to see the data
        println("Loaded ${healthRecords.size} health records")
    }
}
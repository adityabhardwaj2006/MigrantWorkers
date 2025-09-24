package com.example.migranthealthrecordapp

import android.os.Bundle
import android.view.LayoutInflater
import android.view.View
import android.view.ViewGroup
import android.widget.Button
import android.widget.TextView
import android.widget.Toast
import androidx.fragment.app.Fragment
import androidx.fragment.app.viewModels
import com.example.migranthealthrecordapp.models.Appointment
import com.example.migranthealthrecordapp.utils.TokenManager
import com.example.migranthealthrecordapp.viewmodel.AppointmentViewModel

class Appointment : Fragment() {
    private val appointmentViewModel: AppointmentViewModel by viewModels()
    private var currentToken: String? = null

    override fun onCreateView(
        inflater: LayoutInflater, container: ViewGroup?,
        savedInstanceState: Bundle?
    ): View? {
        // Inflate the layout for this fragment
        return inflater.inflate(R.layout.fragment_appointment, container, false)
    }

    override fun onViewCreated(view: View, savedInstanceState: Bundle?) {
        super.onViewCreated(view, savedInstanceState)

        val activityContext = requireActivity()
        currentToken = TokenManager.getToken(activityContext)

        // Top Bar Title
        val titleTextView = view.findViewById<TextView>(R.id.title_appointments)
        titleTextView.text = activityContext.getString(R.string.appointments_title)

        // Setup observers
        setupObservers()

        // Load appointments if token is available
        currentToken?.let { token ->
            appointmentViewModel.loadAppointments(token)
        } ?: run {
            Toast.makeText(activityContext, "Please login to view appointments", Toast.LENGTH_SHORT).show()
        }

        // Setup click listeners for static buttons (keeping existing functionality for now)
        setupStaticClickListeners(activityContext)
    }

    private fun setupObservers() {
        appointmentViewModel.appointments.observe(viewLifecycleOwner) { appointments ->
            // Update UI with dynamic appointments
            updateAppointmentList(appointments)
        }

        appointmentViewModel.appointmentAction.observe(viewLifecycleOwner) { result ->
            when (result) {
                is AppointmentViewModel.AppointmentActionResult.Success -> {
                    Toast.makeText(context, result.message, Toast.LENGTH_SHORT).show()
                    // Refresh appointments
                    currentToken?.let { token ->
                        appointmentViewModel.loadAppointments(token)
                    }
                }
                is AppointmentViewModel.AppointmentActionResult.Error -> {
                    Toast.makeText(context, result.message, Toast.LENGTH_LONG).show()
                }
                is AppointmentViewModel.AppointmentActionResult.Loading -> {
                    // Show a loading indicator (e.g., a ProgressBar)
                    Toast.makeText(context, "Loading...", Toast.LENGTH_SHORT).show()
                }
            }
        }
    }

    private fun updateAppointmentList(appointments: List<Appointment>) {
        // This would update your RecyclerView or UI components with dynamic data
        // For now, we'll keep the static UI but you can replace it with dynamic data
        // You would typically use a RecyclerView adapter here
    }

    private fun setupStaticClickListeners(activityContext: android.content.Context) {
        // -------- Card 1 - Shradha --------
        val tvPatientShradha = view?.findViewById<TextView>(R.id.tv_patient_shradha)
        val tvFollowupShradha = view?.findViewById<TextView>(R.id.tv_followup_shradha)
        val tvDatetimeShradha = view?.findViewById<TextView>(R.id.tv_datetime_shradha)
        val tvStatusShradha = view?.findViewById<TextView>(R.id.tv_status_shradha)

        tvPatientShradha?.text = activityContext.getString(R.string.patient_shradha)
        tvFollowupShradha?.text = activityContext.getString(R.string.follow_up)
        tvDatetimeShradha?.text = activityContext.getString(R.string.shradha_datetime)
        tvStatusShradha?.text = activityContext.getString(R.string.in_present)

        val btnAcceptShradha = view?.findViewById<Button>(R.id.btn_accept_shradha)
        val btnRejectShradha = view?.findViewById<Button>(R.id.btn_reject_shradha)

        btnAcceptShradha?.setOnClickListener {
            // Example: Accept appointment with ID "shradha_appointment_id"
            currentToken?.let { token ->
                appointmentViewModel.acceptAppointment(token, "shradha_appointment_id")
            } ?: run {
                Toast.makeText(activityContext, "Please login first", Toast.LENGTH_SHORT).show()
            }
        }
        btnRejectShradha?.setOnClickListener {
            // Example: Reject appointment with ID "shradha_appointment_id"
            currentToken?.let { token ->
                appointmentViewModel.rejectAppointment(token, "shradha_appointment_id", "Not available")
            } ?: run {
                Toast.makeText(activityContext, "Please login first", Toast.LENGTH_SHORT).show()
            }
        }

        // -------- Card 2 - Mohan --------
        val tvPatientMohan = view?.findViewById<TextView>(R.id.tv_patient_mohan)
        val tvFollowupMohan = view?.findViewById<TextView>(R.id.tv_followup_mohan)
        val tvDatetimeMohan = view?.findViewById<TextView>(R.id.tv_datetime_mohan)
        val tvStatusMohan = view?.findViewById<TextView>(R.id.tv_status_mohan)

        tvPatientMohan?.text = activityContext.getString(R.string.patient_mohan)
        tvFollowupMohan?.text = activityContext.getString(R.string.follow_up)
        tvDatetimeMohan?.text = activityContext.getString(R.string.mohan_datetime)
        tvStatusMohan?.text = activityContext.getString(R.string.video_call)

        val btnAcceptMohan = view?.findViewById<Button>(R.id.btn_accept_mohan)
        val btnRejectMohan = view?.findViewById<Button>(R.id.btn_reject_mohan)

        btnAcceptMohan?.setOnClickListener {
            currentToken?.let { token ->
                appointmentViewModel.acceptAppointment(token, "mohan_appointment_id")
            } ?: run {
                Toast.makeText(activityContext, "Please login first", Toast.LENGTH_SHORT).show()
            }
        }
        btnRejectMohan?.setOnClickListener {
            currentToken?.let { token ->
                appointmentViewModel.rejectAppointment(token, "mohan_appointment_id", "Not available")
            } ?: run {
                Toast.makeText(activityContext, "Please login first", Toast.LENGTH_SHORT).show()
            }
        }

        // -------- Card 3 - Georgia --------
        val tvPatientGeorgia = view?.findViewById<TextView>(R.id.tv_patient_georgia)
        val tvFollowupGeorgia = view?.findViewById<TextView>(R.id.tv_followup_georgia)
        val tvDatetimeGeorgia = view?.findViewById<TextView>(R.id.tv_datetime_georgia)
        val tvStatusGeorgia = view?.findViewById<TextView>(R.id.tv_status_georgia)
        val tvCompletedGeorgia = view?.findViewById<TextView>(R.id.tv_completed_georgia)

        tvPatientGeorgia?.text = activityContext.getString(R.string.patient_georgia)
        tvFollowupGeorgia?.text = activityContext.getString(R.string.follow_up)
        tvDatetimeGeorgia?.text = activityContext.getString(R.string.georgia_datetime)
        tvStatusGeorgia?.text = activityContext.getString(R.string.video_call)
        tvCompletedGeorgia?.text = "✔ ${activityContext.getString(R.string.completed)}"

        // -------- Card 4 - Satyam --------
        val tvPatientSatyam = view?.findViewById<TextView>(R.id.tv_patient_satyam)
        val tvFollowupSatyam = view?.findViewById<TextView>(R.id.tv_followup_satyam)
        val tvDatetimeSatyam = view?.findViewById<TextView>(R.id.tv_datetime_satyam)
        val tvStatusSatyam = view?.findViewById<TextView>(R.id.tv_status_satyam)
        val tvCompletedSatyam = view?.findViewById<TextView>(R.id.tv_completed_satyam)

        tvPatientSatyam?.text = activityContext.getString(R.string.patient_satyam)
        tvFollowupSatyam?.text = activityContext.getString(R.string.follow_up)
        tvDatetimeSatyam?.text = activityContext.getString(R.string.satyam_datetime)
        tvStatusSatyam?.text = activityContext.getString(R.string.in_present)
        tvCompletedSatyam?.text = "✔ ${activityContext.getString(R.string.completed)}"
    }
}

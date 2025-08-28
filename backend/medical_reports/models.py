from django.db import models
from django.conf import settings

class MedicalReport(models.Model):
    REPORT_TYPE_CHOICES = (
        ('lab_test', 'Lab Test'),
        ('xray', 'X-Ray'),
        ('mri', 'MRI'),
        ('ct_scan', 'CT Scan'),
        ('prescription', 'Prescription'),
        ('diagnosis', 'Diagnosis'),
        ('other', 'Other'),
    )
    
    patient = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='medical_reports'
    )
    doctor = models.ForeignKey(
        settings.AUTH_USER_MODEL, 
        on_delete=models.SET_NULL, 
        related_name='issued_reports',
        null=True, 
        blank=True
    )
    title = models.CharField(max_length=200)
    report_type = models.CharField(max_length=20, choices=REPORT_TYPE_CHOICES)
    description = models.TextField()
    report_file = models.FileField(upload_to='medical_reports/', null=True, blank=True)
    report_date = models.DateField()
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    is_confidential = models.BooleanField(default=False)
    
    class Meta:
        ordering = ['-report_date', '-created_at']
    
    def __str__(self):
        return f"{self.title} - {self.patient.username}"

class MedicalHistory(models.Model):
    patient = models.OneToOneField(
        settings.AUTH_USER_MODEL, 
        on_delete=models.CASCADE, 
        related_name='medical_history'
    )
    chronic_conditions = models.TextField(blank=True, help_text="List of chronic conditions")
    past_surgeries = models.TextField(blank=True, help_text="List of past surgeries")
    family_history = models.TextField(blank=True, help_text="Family medical history")
    current_medications = models.TextField(blank=True, help_text="Current medications")
    allergies = models.TextField(blank=True, help_text="Known allergies")
    lifestyle_notes = models.TextField(blank=True, help_text="Lifestyle and habits")
    emergency_contact_name = models.CharField(max_length=100, blank=True)
    emergency_contact_phone = models.CharField(max_length=15, blank=True)
    emergency_contact_relation = models.CharField(max_length=50, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"Medical History - {self.patient.username}"

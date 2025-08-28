from django.contrib import admin
from .models import MedicalReport, MedicalHistory

@admin.register(MedicalReport)
class MedicalReportAdmin(admin.ModelAdmin):
    list_display = ('title', 'patient', 'doctor', 'report_type', 'report_date', 'is_confidential')
    list_filter = ('report_type', 'is_confidential', 'report_date', 'created_at')
    search_fields = ('title', 'patient__username', 'doctor__username', 'description')
    date_hierarchy = 'report_date'

@admin.register(MedicalHistory)
class MedicalHistoryAdmin(admin.ModelAdmin):
    list_display = ('patient', 'updated_at')
    search_fields = ('patient__username', 'chronic_conditions', 'allergies')
    readonly_fields = ('created_at', 'updated_at')

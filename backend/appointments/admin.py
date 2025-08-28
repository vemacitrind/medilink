from django.contrib import admin
from .models import Appointment

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ('patient', 'doctor', 'appointment_date', 'appointment_time', 'status', 'created_at')
    list_filter = ('status', 'appointment_date', 'created_at')
    search_fields = ('patient__username', 'doctor__username', 'reason')
    date_hierarchy = 'appointment_date'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related('patient', 'doctor')

from django.contrib import admin
from .models import Hospital

@admin.register(Hospital)
class HospitalAdmin(admin.ModelAdmin):
    list_display = ('name', 'phone', 'emergency_services', 'created_at')
    list_filter = ('emergency_services', 'created_at')
    search_fields = ('name', 'address', 'services')
    readonly_fields = ('created_at', 'updated_at')

from rest_framework import serializers
from .models import MedicalReport, MedicalHistory

class MedicalReportSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.get_full_name', read_only=True)
    
    class Meta:
        model = MedicalReport
        fields = '__all__'
        read_only_fields = ('patient', 'created_at', 'updated_at')

class MedicalReportCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = MedicalReport
        fields = ('title', 'report_type', 'description', 'report_file', 'report_date', 'is_confidential')

class MedicalHistorySerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)
    
    class Meta:
        model = MedicalHistory
        fields = '__all__'
        read_only_fields = ('patient', 'created_at', 'updated_at')

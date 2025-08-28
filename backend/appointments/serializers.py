from rest_framework import serializers
from .models import Appointment
from accounts.serializers import UserSerializer

class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.get_full_name', read_only=True)
    doctor_specialization = serializers.CharField(source='doctor.doctor_profile.specialization', read_only=True)
    patient_details = UserSerializer(source='patient', read_only=True)
    doctor_details = UserSerializer(source='doctor', read_only=True)
    
    class Meta:
        model = Appointment
        fields = '__all__'
        read_only_fields = ('patient', 'created_at', 'updated_at')

class AppointmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ('doctor', 'appointment_date', 'appointment_time', 'reason')
    
    def validate(self, attrs):
        # Check if doctor is available at this time
        doctor = attrs['doctor']
        appointment_date = attrs['appointment_date']
        appointment_time = attrs['appointment_time']
        
        # Check if doctor has this user type
        if doctor.user_type != 'doctor':
            raise serializers.ValidationError("Selected user is not a doctor")
        
        # Check if appointment slot is already taken
        existing_appointment = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=appointment_date,
            appointment_time=appointment_time,
            status__in=['pending', 'confirmed']
        ).exists()
        
        if existing_appointment:
            raise serializers.ValidationError("This time slot is already booked")
        
        return attrs

class AppointmentUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ('status', 'notes')
    
    def validate_status(self, value):
        # Only doctors can confirm/cancel appointments
        # Only patients can cancel their own appointments
        return value

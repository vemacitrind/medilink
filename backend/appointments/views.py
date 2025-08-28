from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q
from datetime import datetime, date
from .models import Appointment
from .serializers import (
    AppointmentSerializer, 
    AppointmentCreateSerializer, 
    AppointmentUpdateSerializer
)

class AppointmentListView(generics.ListAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'patient':
            return Appointment.objects.filter(patient=user)
        elif user.user_type == 'doctor':
            return Appointment.objects.filter(doctor=user)
        elif user.user_type == 'admin':
            return Appointment.objects.all()
        return Appointment.objects.none()

class AppointmentCreateView(generics.CreateAPIView):
    serializer_class = AppointmentCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        if self.request.user.user_type != 'patient':
            raise permissions.PermissionDenied("Only patients can book appointments")
        serializer.save(patient=self.request.user)

class AppointmentDetailView(generics.RetrieveAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'patient':
            return Appointment.objects.filter(patient=user)
        elif user.user_type == 'doctor':
            return Appointment.objects.filter(doctor=user)
        elif user.user_type == 'admin':
            return Appointment.objects.all()
        return Appointment.objects.none()

class AppointmentUpdateView(generics.UpdateAPIView):
    serializer_class = AppointmentUpdateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'doctor':
            return Appointment.objects.filter(doctor=user)
        elif user.user_type == 'patient':
            return Appointment.objects.filter(patient=user)
        elif user.user_type == 'admin':
            return Appointment.objects.all()
        return Appointment.objects.none()
    
    def perform_update(self, serializer):
        appointment = self.get_object()
        user = self.request.user
        
        # Doctors can confirm/reject appointments
        if user.user_type == 'doctor' and user == appointment.doctor:
            serializer.save()
        # Patients can only cancel their own appointments
        elif user.user_type == 'patient' and user == appointment.patient:
            if 'status' in serializer.validated_data:
                if serializer.validated_data['status'] not in ['cancelled']:
                    raise permissions.PermissionDenied("Patients can only cancel appointments")
            serializer.save()
        # Admins can update any appointment
        elif user.user_type == 'admin':
            serializer.save()
        else:
            raise permissions.PermissionDenied("You don't have permission to update this appointment")

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def doctor_availability(request, doctor_id):
    """Get available time slots for a doctor on a specific date"""
    appointment_date = request.query_params.get('date')
    
    if not appointment_date:
        return Response({'error': 'Date parameter is required'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    try:
        appointment_date = datetime.strptime(appointment_date, '%Y-%m-%d').date()
    except ValueError:
        return Response({'error': 'Invalid date format. Use YYYY-MM-DD'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    # Get booked appointments for this doctor on this date
    booked_appointments = Appointment.objects.filter(
        doctor_id=doctor_id,
        appointment_date=appointment_date,
        status__in=['pending', 'confirmed']
    ).values_list('appointment_time', flat=True)
    
    # Generate available time slots (9 AM to 5 PM, 30-minute intervals)
    available_slots = []
    start_hour = 9
    end_hour = 17
    
    for hour in range(start_hour, end_hour):
        for minute in [0, 30]:
            time_slot = f"{hour:02d}:{minute:02d}"
            if time_slot not in [t.strftime('%H:%M') for t in booked_appointments]:
                available_slots.append(time_slot)
    
    return Response({'available_slots': available_slots})

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def appointment_stats(request):
    """Get appointment statistics for dashboard"""
    user = request.user
    
    if user.user_type == 'doctor':
        total = Appointment.objects.filter(doctor=user).count()
        pending = Appointment.objects.filter(doctor=user, status='pending').count()
        confirmed = Appointment.objects.filter(doctor=user, status='confirmed').count()
        completed = Appointment.objects.filter(doctor=user, status='completed').count()
        
        return Response({
            'total': total,
            'pending': pending,
            'confirmed': confirmed,
            'completed': completed
        })
    
    elif user.user_type == 'patient':
        total = Appointment.objects.filter(patient=user).count()
        pending = Appointment.objects.filter(patient=user, status='pending').count()
        confirmed = Appointment.objects.filter(patient=user, status='confirmed').count()
        completed = Appointment.objects.filter(patient=user, status='completed').count()
        
        return Response({
            'total': total,
            'pending': pending,
            'confirmed': confirmed,
            'completed': completed
        })
    
    elif user.user_type == 'admin':
        total = Appointment.objects.count()
        pending = Appointment.objects.filter(status='pending').count()
        confirmed = Appointment.objects.filter(status='confirmed').count()
        completed = Appointment.objects.filter(status='completed').count()
        
        return Response({
            'total': total,
            'pending': pending,
            'confirmed': confirmed,
            'completed': completed
        })
    
    return Response({'error': 'Invalid user type'}, status=status.HTTP_400_BAD_REQUEST)

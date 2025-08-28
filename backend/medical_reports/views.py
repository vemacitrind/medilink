from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q
from .models import MedicalReport, MedicalHistory
from .serializers import (
    MedicalReportSerializer, 
    MedicalReportCreateSerializer, 
    MedicalHistorySerializer
)

class MedicalReportListView(generics.ListAPIView):
    serializer_class = MedicalReportSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'patient':
            return MedicalReport.objects.filter(patient=user)
        elif user.user_type == 'doctor':
            return MedicalReport.objects.filter(doctor=user)
        elif user.user_type == 'admin':
            return MedicalReport.objects.all()
        return MedicalReport.objects.none()

class MedicalReportCreateView(generics.CreateAPIView):
    serializer_class = MedicalReportCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        user = self.request.user
        if user.user_type == 'patient':
            # Patients can upload their own reports
            serializer.save(patient=user)
        elif user.user_type == 'doctor':
            # Doctors can create reports for their patients
            patient_id = self.request.data.get('patient_id')
            if not patient_id:
                raise serializers.ValidationError("Patient ID is required")
            serializer.save(doctor=user, patient_id=patient_id)
        else:
            raise permissions.PermissionDenied("Only patients and doctors can create medical reports")

class MedicalReportDetailView(generics.RetrieveAPIView):
    serializer_class = MedicalReportSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'patient':
            return MedicalReport.objects.filter(patient=user)
        elif user.user_type == 'doctor':
            return MedicalReport.objects.filter(
                Q(doctor=user) | Q(patient__doctor_appointments__doctor=user)
            ).distinct()
        elif user.user_type == 'admin':
            return MedicalReport.objects.all()
        return MedicalReport.objects.none()

class MedicalReportUpdateView(generics.UpdateAPIView):
    serializer_class = MedicalReportCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'patient':
            return MedicalReport.objects.filter(patient=user)
        elif user.user_type == 'doctor':
            return MedicalReport.objects.filter(doctor=user)
        elif user.user_type == 'admin':
            return MedicalReport.objects.all()
        return MedicalReport.objects.none()

class MedicalReportDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        if user.user_type == 'patient':
            return MedicalReport.objects.filter(patient=user)
        elif user.user_type == 'doctor':
            return MedicalReport.objects.filter(doctor=user)
        elif user.user_type == 'admin':
            return MedicalReport.objects.all()
        return MedicalReport.objects.none()

class MedicalHistoryView(generics.RetrieveUpdateAPIView):
    serializer_class = MedicalHistorySerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        user = self.request.user
        if user.user_type == 'patient':
            history, created = MedicalHistory.objects.get_or_create(patient=user)
            return history
        else:
            raise permissions.PermissionDenied("Only patients can access medical history")

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def patient_medical_reports(request, patient_id):
    """Get medical reports for a specific patient (for doctors)"""
    if request.user.user_type != 'doctor':
        return Response({'error': 'Only doctors can access patient reports'}, 
                       status=status.HTTP_403_FORBIDDEN)
    
    # Check if doctor has treated this patient
    from appointments.models import Appointment
    has_appointment = Appointment.objects.filter(
        doctor=request.user,
        patient_id=patient_id
    ).exists()
    
    if not has_appointment and request.user.user_type != 'admin':
        return Response({'error': 'You can only access reports of your patients'}, 
                       status=status.HTTP_403_FORBIDDEN)
    
    reports = MedicalReport.objects.filter(patient_id=patient_id)
    serializer = MedicalReportSerializer(reports, many=True)
    return Response(serializer.data)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def report_statistics(request):
    """Get report statistics for dashboard"""
    user = request.user
    
    if user.user_type == 'patient':
        total_reports = MedicalReport.objects.filter(patient=user).count()
        recent_reports = MedicalReport.objects.filter(patient=user).order_by('-created_at')[:5]
        
        return Response({
            'total_reports': total_reports,
            'recent_reports': MedicalReportSerializer(recent_reports, many=True).data
        })
    
    elif user.user_type == 'doctor':
        total_reports = MedicalReport.objects.filter(doctor=user).count()
        recent_reports = MedicalReport.objects.filter(doctor=user).order_by('-created_at')[:5]
        
        return Response({
            'total_reports': total_reports,
            'recent_reports': MedicalReportSerializer(recent_reports, many=True).data
        })
    
    elif user.user_type == 'admin':
        total_reports = MedicalReport.objects.count()
        recent_reports = MedicalReport.objects.order_by('-created_at')[:10]
        
        return Response({
            'total_reports': total_reports,
            'recent_reports': MedicalReportSerializer(recent_reports, many=True).data
        })
    
    return Response({'error': 'Invalid user type'}, status=status.HTTP_400_BAD_REQUEST)

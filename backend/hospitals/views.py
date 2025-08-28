from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.db.models import Q
import math
from .models import Hospital
from .serializers import HospitalSerializer, HospitalCreateSerializer

class HospitalListView(generics.ListAPIView):
    queryset = Hospital.objects.all()
    serializer_class = HospitalSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        queryset = super().get_queryset()
        search = self.request.query_params.get('search')
        emergency = self.request.query_params.get('emergency')
        
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | 
                Q(services__icontains=search) |
                Q(address__icontains=search)
            )
        
        if emergency == 'true':
            queryset = queryset.filter(emergency_services=True)
        
        return queryset

class HospitalDetailView(generics.RetrieveAPIView):
    queryset = Hospital.objects.all()
    serializer_class = HospitalSerializer
    permission_classes = [permissions.IsAuthenticated]

class HospitalCreateView(generics.CreateAPIView):
    queryset = Hospital.objects.all()
    serializer_class = HospitalCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_create(self, serializer):
        # Only admin can create hospitals
        if self.request.user.user_type != 'admin':
            raise permissions.PermissionDenied("Only admins can create hospitals")
        serializer.save()

class HospitalUpdateView(generics.UpdateAPIView):
    queryset = Hospital.objects.all()
    serializer_class = HospitalCreateSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_update(self, serializer):
        # Only admin can update hospitals
        if self.request.user.user_type != 'admin':
            raise permissions.PermissionDenied("Only admins can update hospitals")
        serializer.save()

class HospitalDeleteView(generics.DestroyAPIView):
    queryset = Hospital.objects.all()
    permission_classes = [permissions.IsAuthenticated]
    
    def perform_destroy(self, instance):
        # Only admin can delete hospitals
        if self.request.user.user_type != 'admin':
            raise permissions.PermissionDenied("Only admins can delete hospitals")
        instance.delete()

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def nearby_hospitals(request):
    """Find nearby hospitals based on user's location"""
    lat = request.query_params.get('lat')
    lng = request.query_params.get('lng')
    radius = float(request.query_params.get('radius', 10))  # Default 10km radius
    
    if not lat or not lng:
        return Response({'error': 'Latitude and longitude are required'}, 
                       status=status.HTTP_400_BAD_REQUEST)
    
    lat = float(lat)
    lng = float(lng)
    
    hospitals = Hospital.objects.filter(
        latitude__isnull=False, 
        longitude__isnull=False
    )
    
    nearby = []
    for hospital in hospitals:
        distance = calculate_distance(lat, lng, float(hospital.latitude), float(hospital.longitude))
        if distance <= radius:
            hospital_data = HospitalSerializer(hospital).data
            hospital_data['distance'] = round(distance, 2)
            nearby.append(hospital_data)
    
    # Sort by distance
    nearby.sort(key=lambda x: x['distance'])
    
    return Response(nearby)

def calculate_distance(lat1, lon1, lat2, lon2):
    """Calculate distance between two points using Haversine formula"""
    R = 6371  # Earth's radius in kilometers
    
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    
    a = (math.sin(dlat/2) * math.sin(dlat/2) + 
         math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * 
         math.sin(dlon/2) * math.sin(dlon/2))
    
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    distance = R * c
    
    return distance

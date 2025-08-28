from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('profile/', views.profile, name='profile'),
    path('profile/update/', views.update_profile, name='update_profile'),
    path('doctors/', views.DoctorListView.as_view(), name='doctor_list'),
    path('doctor/profile/update/', views.update_doctor_profile, name='update_doctor_profile'),
    path('patient/profile/update/', views.update_patient_profile, name='update_patient_profile'),
]

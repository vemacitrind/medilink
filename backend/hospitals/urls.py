from django.urls import path
from . import views

urlpatterns = [
    path('', views.HospitalListView.as_view(), name='hospital_list'),
    path('<int:pk>/', views.HospitalDetailView.as_view(), name='hospital_detail'),
    path('create/', views.HospitalCreateView.as_view(), name='hospital_create'),
    path('<int:pk>/update/', views.HospitalUpdateView.as_view(), name='hospital_update'),
    path('<int:pk>/delete/', views.HospitalDeleteView.as_view(), name='hospital_delete'),
    path('nearby/', views.nearby_hospitals, name='nearby_hospitals'),
]

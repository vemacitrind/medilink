from django.urls import path
from . import views

urlpatterns = [
    path('', views.MedicalReportListView.as_view(), name='medical_report_list'),
    path('create/', views.MedicalReportCreateView.as_view(), name='medical_report_create'),
    path('<int:pk>/', views.MedicalReportDetailView.as_view(), name='medical_report_detail'),
    path('<int:pk>/update/', views.MedicalReportUpdateView.as_view(), name='medical_report_update'),
    path('<int:pk>/delete/', views.MedicalReportDeleteView.as_view(), name='medical_report_delete'),
    path('history/', views.MedicalHistoryView.as_view(), name='medical_history'),
    path('patient/<int:patient_id>/', views.patient_medical_reports, name='patient_medical_reports'),
    path('statistics/', views.report_statistics, name='report_statistics'),
]

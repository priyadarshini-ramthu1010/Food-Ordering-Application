from django.urls import path
from Backend import views
from Backend import db  # Importing db triggers the seed data populate check

urlpatterns = [
    # Candidates API
    path('candidates/', views.get_candidates, name='get_candidates'),
    path('candidates/add/', views.add_candidate, name='add_candidate'),
    path('candidates/update/<int:pk>/', views.update_candidate, name='update_candidate'),
    path('candidates/delete/<int:pk>/', views.delete_candidate, name='delete_candidate'),

    # Employers API
    path('employers/', views.get_employers, name='get_employers'),
    path('employers/add/', views.add_employer, name='add_employer'),
    path('employers/update/<int:pk>/', views.update_employer, name='update_employer'),
    path('employers/delete/<int:pk>/', views.delete_employer, name='delete_employer'),

    # Jobs API
    path('jobs/', views.get_jobs, name='get_jobs'),
    path('jobs/add/', views.add_job, name='add_job'),
    path('jobs/update/<int:pk>/', views.update_job, name='update_job'),
    path('jobs/delete/<int:pk>/', views.delete_job, name='delete_job'),

    # Applications API
    path('applications/', views.get_applications, name='get_applications'),
    path('applications/add/', views.add_application, name='add_application'),
    path('applications/update/<int:pk>/', views.update_application, name='update_application'),
    path('applications/delete/<int:pk>/', views.delete_application, name='delete_application'),

    # Interviews API
    path('interviews/', views.get_interviews, name='get_interviews'),
    path('interviews/add/', views.add_interview, name='add_interview'),
    path('interviews/update/<int:pk>/', views.update_interview, name='update_interview'),
    path('interviews/delete/<int:pk>/', views.delete_interview, name='delete_interview'),
]

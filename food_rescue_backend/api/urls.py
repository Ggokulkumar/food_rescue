from django.urls import path
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.login, name='login'),
    path('add-food/', views.add_food, name='add_food'),
    path('my-food/', views.get_my_food, name='get_my_food'),
    path('available-food/', views.get_available_food, name='get_available_food'),
    path('accept-food/', views.accept_food, name='accept_food'),
    path('verify-otp/', views.verify_otp, name='verify_otp'),
]

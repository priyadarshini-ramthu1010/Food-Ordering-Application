from django.urls import path
from FoodOrderingApplication.Backend import views
from FoodOrderingApplication.Backend import db  # Seeding data trigger

urlpatterns = [
    # Customers API
    path('customers/', views.get_customers, name='get_customers'),
    path('customers/add/', views.add_customer, name='add_customer'),
    path('customers/update/<int:pk>/', views.update_customer, name='update_customer'),
    path('customers/delete/<int:pk>/', views.delete_customer, name='delete_customer'),

    # Restaurants API
    path('restaurants/', views.get_restaurants, name='get_restaurants'),
    path('restaurants/add/', views.add_restaurant, name='add_restaurant'),
    path('restaurants/update/<int:pk>/', views.update_restaurant, name='update_restaurant'),
    path('restaurants/delete/<int:pk>/', views.delete_restaurant, name='delete_restaurant'),

    # Food Menu API
    path('foods/', views.get_foods, name='get_foods'),
    path('foods/add/', views.add_food, name='add_food'),
    path('foods/update/<int:pk>/', views.update_food, name='update_food'),
    path('foods/delete/<int:pk>/', views.delete_food, name='delete_food'),

    # Shopping Cart API
    path('cart/', views.get_cart, name='get_cart'),
    path('cart/add/', views.add_cart, name='add_cart'),
    path('cart/update/<int:pk>/', views.update_cart, name='update_cart'),
    path('cart/delete/<int:pk>/', views.delete_cart, name='delete_cart'),

    # Order Management API
    path('orders/', views.get_orders, name='get_orders'),
    path('orders/add/', views.add_order, name='add_order'),
    path('orders/update/<int:pk>/', views.update_order, name='update_order'),
    path('orders/delete/<int:pk>/', views.delete_order, name='delete_order'),
]

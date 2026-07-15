from django.apps import AppConfig

class BackendConfig(AppConfig):
    name = 'FoodOrderingApplication.Backend'
    default = True
    path = '.'
    verbose_name = 'Food Ordering Backend'

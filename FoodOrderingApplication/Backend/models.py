from django.db import models

class Customer(models.Model):
    customer_id = models.IntegerField(primary_key=True, editable=False)
    full_name = models.CharField(max_length=255)
    email = models.EmailField(unique=True)
    phone = models.CharField(max_length=20)
    address = models.TextField()
    password = models.CharField(max_length=255)

    def save(self, *args, **kwargs):
        if not self.customer_id:
            max_id = Customer.objects.all().aggregate(models.Max('customer_id'))['customer_id__max']
            self.customer_id = max_id + 1 if max_id else 101
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "customer_id": self.customer_id,
            "full_name": self.full_name,
            "email": self.email,
            "phone": self.phone,
            "address": self.address,
            "password": self.password,
        }


class Restaurant(models.Model):
    restaurant_id = models.IntegerField(primary_key=True, editable=False)
    restaurant_name = models.CharField(max_length=255, unique=True)
    owner_name = models.CharField(max_length=255)
    cuisine = models.CharField(max_length=255)
    location = models.CharField(max_length=255)
    contact = models.CharField(max_length=20)
    rating = models.FloatField(default=0.0)

    def save(self, *args, **kwargs):
        if not self.restaurant_id:
            max_id = Restaurant.objects.all().aggregate(models.Max('restaurant_id'))['restaurant_id__max']
            self.restaurant_id = max_id + 1 if max_id else 201
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "restaurant_id": self.restaurant_id,
            "restaurant_name": self.restaurant_name,
            "owner_name": self.owner_name,
            "cuisine": self.cuisine,
            "location": self.location,
            "contact": self.contact,
            "rating": self.rating,
        }


class FoodItem(models.Model):
    food_id = models.IntegerField(primary_key=True, editable=False)
    food_name = models.CharField(max_length=255)
    restaurant_name = models.CharField(max_length=255)
    category = models.CharField(max_length=255)  # Main Course, Starter, Dessert, Beverage
    price = models.IntegerField()
    availability = models.CharField(max_length=50, default='Available')  # Available, Out of Stock
    image_url = models.CharField(max_length=255, blank=True, null=True)

    def save(self, *args, **kwargs):
        if not self.food_id:
            max_id = FoodItem.objects.all().aggregate(models.Max('food_id'))['food_id__max']
            self.food_id = max_id + 1 if max_id else 301
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "food_id": self.food_id,
            "food_name": self.food_name,
            "restaurant_name": self.restaurant_name,
            "category": self.category,
            "price": self.price,
            "availability": self.availability,
            "image_url": self.image_url,
        }


class CartItem(models.Model):
    cart_id = models.IntegerField(primary_key=True, editable=False)
    customer_name = models.CharField(max_length=255)
    food_name = models.CharField(max_length=255)
    quantity = models.IntegerField(default=1)
    price = models.IntegerField()
    total_price = models.IntegerField()

    def save(self, *args, **kwargs):
        self.total_price = self.price * self.quantity
        if not self.cart_id:
            max_id = CartItem.objects.all().aggregate(models.Max('cart_id'))['cart_id__max']
            self.cart_id = max_id + 1 if max_id else 401
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "cart_id": self.cart_id,
            "customer_name": self.customer_name,
            "food_name": self.food_name,
            "quantity": self.quantity,
            "price": self.price,
            "total_price": self.total_price,
        }


class Order(models.Model):
    order_id = models.IntegerField(primary_key=True, editable=False)
    customer_name = models.CharField(max_length=255)
    restaurant_name = models.CharField(max_length=255)
    order_date = models.DateField(auto_now_add=True)
    total_amount = models.IntegerField()
    payment_method = models.CharField(max_length=100)  # UPI, Credit Card, Debit Card, Cash on Delivery
    payment_status = models.CharField(max_length=50, default='Pending')  # Pending, Paid, Failed
    order_status = models.CharField(max_length=100, default='Order Placed')  # Order Placed, Preparing, Out for Delivery, Delivered, Cancelled

    def save(self, *args, **kwargs):
        if not self.order_id:
            max_id = Order.objects.all().aggregate(models.Max('order_id'))['order_id__max']
            self.order_id = max_id + 1 if max_id else 501
        super().save(*args, **kwargs)

    def to_dict(self):
        return {
            "order_id": self.order_id,
            "customer_name": self.customer_name,
            "restaurant_name": self.restaurant_name,
            "order_date": str(self.order_date),
            "total_amount": self.total_amount,
            "payment_method": self.payment_method,
            "payment_status": self.payment_status,
            "order_status": self.order_status,
        }

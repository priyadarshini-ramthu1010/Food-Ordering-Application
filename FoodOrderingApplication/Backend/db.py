import datetime
from FoodOrderingApplication.Backend.models import Customer, Restaurant, FoodItem, CartItem, Order

def seed_data():
    # Seed Customer
    if Customer.objects.count() == 0:
        Customer.objects.create(
            customer_id=101,
            full_name="Rahul Sharma",
            email="rahul@gmail.com",
            phone="9876543210",
            address="Hyderabad",
            password="rahul123"
        )
        print("Seeded Customer rahul@gmail.com")

    # Seed Restaurant
    if Restaurant.objects.count() == 0:
        Restaurant.objects.create(
            restaurant_id=201,
            restaurant_name="Spicy Kitchen",
            owner_name="Anil Kumar",
            cuisine="South Indian",
            location="Hyderabad",
            contact="9876501234",
            rating=4.7
        )
        # Add another default restaurant for rich listing
        Restaurant.objects.create(
            restaurant_id=202,
            restaurant_name="Pizza House",
            owner_name="Jane Doe",
            cuisine="Italian Pizza",
            location="Secunderabad",
            contact="9876501235",
            rating=4.5
        )
        print("Seeded Restaurants")

    # Seed FoodItem
    if FoodItem.objects.count() == 0:
        FoodItem.objects.create(
            food_id=301,
            food_name="Chicken Biryani",
            restaurant_name="Spicy Kitchen",
            category="Main Course",
            price=299,
            availability="Available",
            image_url="biryani.jpg"
        )
        FoodItem.objects.create(
            food_id=302,
            food_name="Paneer Butter Masala",
            restaurant_name="Spicy Kitchen",
            category="Main Course",
            price=249,
            availability="Available",
            image_url="paneer.jpg"
        )
        FoodItem.objects.create(
            food_id=303,
            food_name="Garlic Bread",
            restaurant_name="Pizza House",
            category="Starter",
            price=149,
            availability="Available",
            image_url="garlic_bread.jpg"
        )
        FoodItem.objects.create(
            food_id=304,
            food_name="Veg Pepperoni Pizza",
            restaurant_name="Pizza House",
            category="Main Course",
            price=499,
            availability="Available",
            image_url="pizza.jpg"
        )
        print("Seeded Food Items")

    # Seed CartItem
    if CartItem.objects.count() == 0:
        CartItem.objects.create(
            cart_id=401,
            customer_name="Rahul Sharma",
            food_name="Chicken Biryani",
            quantity=2,
            price=299,
            total_price=598
        )
        print("Seeded Cart Items")

    # Seed Order
    if Order.objects.count() == 0:
        Order.objects.create(
            order_id=501,
            customer_name="Rahul Sharma",
            restaurant_name="Spicy Kitchen",
            order_date=datetime.date(2026, 7, 15),
            total_amount=598,
            payment_method="UPI",
            payment_status="Paid",
            order_status="Preparing"
        )
        print("Seeded Orders")

# Run when db.py is imported to ensure database is always populated
try:
    seed_data()
except Exception as e:
    print(f"Skipping seed: {e}")

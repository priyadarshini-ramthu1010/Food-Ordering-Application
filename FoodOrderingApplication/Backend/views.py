import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from FoodOrderingApplication.Backend.models import Customer, Restaurant, FoodItem, CartItem, Order

def make_response(data, status=200):
    response = JsonResponse(data, status=status, safe=False)
    response["Access-Control-Allow-Origin"] = "*"
    response["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return response

# Helper to check options requests
def handle_options(request):
    if request.method == 'OPTIONS':
        return make_response({"message": "preflight OK"})
    return None


# ================= CUSTOMERS VIEWS =================

@csrf_exempt
def get_customers(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    customers = Customer.objects.all().order_by('customer_id')
    return make_response([c.to_dict() for c in customers])

@csrf_exempt
def add_customer(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('email') or not data.get('full_name'):
                return make_response({"error": "Full Name and Email are required"}, status=400)
            
            customer = Customer.objects.create(
                full_name=data.get('full_name'),
                email=data.get('email'),
                phone=data.get('phone', ''),
                address=data.get('address', ''),
                password=data.get('password', 'password123')
            )
            return make_response(customer.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_customer(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            customer = Customer.objects.get(pk=pk)
            data = json.loads(request.body)
            customer.full_name = data.get('full_name', customer.full_name)
            customer.email = data.get('email', customer.email)
            customer.phone = data.get('phone', customer.phone)
            customer.address = data.get('address', customer.address)
            customer.password = data.get('password', customer.password)
            customer.save()
            return make_response(customer.to_dict())
        except Customer.DoesNotExist:
            return make_response({"error": "Customer not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_customer(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            customer = Customer.objects.get(pk=pk)
            customer.delete()
            return make_response({"message": f"Customer {pk} deleted successfully"})
        except Customer.DoesNotExist:
            return make_response({"error": "Customer not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)


# ================= RESTAURANTS VIEWS =================

@csrf_exempt
def get_restaurants(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    restaurants = Restaurant.objects.all().order_by('restaurant_id')
    return make_response([r.to_dict() for r in restaurants])

@csrf_exempt
def add_restaurant(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('restaurant_name') or not data.get('owner_name'):
                return make_response({"error": "Restaurant Name and Owner Name are required"}, status=400)
                
            restaurant = Restaurant.objects.create(
                restaurant_name=data.get('restaurant_name'),
                owner_name=data.get('owner_name'),
                cuisine=data.get('cuisine', ''),
                location=data.get('location', ''),
                contact=data.get('contact', ''),
                rating=float(data.get('rating', 0.0))
            )
            return make_response(restaurant.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_restaurant(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            restaurant = Restaurant.objects.get(pk=pk)
            data = json.loads(request.body)
            restaurant.restaurant_name = data.get('restaurant_name', restaurant.restaurant_name)
            restaurant.owner_name = data.get('owner_name', restaurant.owner_name)
            restaurant.cuisine = data.get('cuisine', restaurant.cuisine)
            restaurant.location = data.get('location', restaurant.location)
            restaurant.contact = data.get('contact', restaurant.contact)
            restaurant.rating = float(data.get('rating', restaurant.rating))
            restaurant.save()
            return make_response(restaurant.to_dict())
        except Restaurant.DoesNotExist:
            return make_response({"error": "Restaurant not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_restaurant(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            restaurant = Restaurant.objects.get(pk=pk)
            restaurant.delete()
            return make_response({"message": f"Restaurant {pk} deleted successfully"})
        except Restaurant.DoesNotExist:
            return make_response({"error": "Restaurant not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)


# ================= FOOD ITEMS VIEWS =================

@csrf_exempt
def get_foods(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    foods = FoodItem.objects.all().order_by('food_id')
    return make_response([f.to_dict() for f in foods])

@csrf_exempt
def add_food(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('food_name') or not data.get('restaurant_name'):
                return make_response({"error": "Food Name and Restaurant Name are required"}, status=400)
                
            food = FoodItem.objects.create(
                food_name=data.get('food_name'),
                restaurant_name=data.get('restaurant_name'),
                category=data.get('category', ''),
                price=int(data.get('price', 0)),
                availability=data.get('availability', 'Available'),
                image_url=data.get('image_url', '')
            )
            return make_response(food.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_food(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            food = FoodItem.objects.get(pk=pk)
            data = json.loads(request.body)
            food.food_name = data.get('food_name', food.food_name)
            food.restaurant_name = data.get('restaurant_name', food.restaurant_name)
            food.category = data.get('category', food.category)
            food.price = int(data.get('price', food.price))
            food.availability = data.get('availability', food.availability)
            food.image_url = data.get('image_url', food.image_url)
            food.save()
            return make_response(food.to_dict())
        except FoodItem.DoesNotExist:
            return make_response({"error": "Food Item not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_food(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            food = FoodItem.objects.get(pk=pk)
            food.delete()
            return make_response({"message": f"Food Item {pk} deleted successfully"})
        except FoodItem.DoesNotExist:
            return make_response({"error": "Food Item not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)


# ================= CART VIEWS =================

@csrf_exempt
def get_cart(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    cart_items = CartItem.objects.all().order_by('cart_id')
    return make_response([c.to_dict() for c in cart_items])

@csrf_exempt
def add_cart(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('customer_name') or not data.get('food_name'):
                return make_response({"error": "Customer Name and Food Name are required"}, status=400)
            
            # If the item already exists in the cart for this customer, we'll increment the quantity!
            customer = data.get('customer_name')
            food = data.get('food_name')
            qty = int(data.get('quantity', 1))
            price = int(data.get('price', 0))

            existing = CartItem.objects.filter(customer_name=customer, food_name=food).first()
            if existing:
                existing.quantity += qty
                existing.save()
                return make_response(existing.to_dict())
            else:
                cart_item = CartItem.objects.create(
                    customer_name=customer,
                    food_name=food,
                    quantity=qty,
                    price=price,
                    total_price=price * qty
                )
                return make_response(cart_item.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_cart(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            cart_item = CartItem.objects.get(pk=pk)
            data = json.loads(request.body)
            cart_item.customer_name = data.get('customer_name', cart_item.customer_name)
            cart_item.food_name = data.get('food_name', cart_item.food_name)
            cart_item.quantity = int(data.get('quantity', cart_item.quantity))
            cart_item.price = int(data.get('price', cart_item.price))
            cart_item.save()
            return make_response(cart_item.to_dict())
        except CartItem.DoesNotExist:
            return make_response({"error": "Cart Item not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_cart(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            # Handle bulk clearing or single item deletion
            if str(pk) == '0':
                # Special ID 0 triggers clearing the entire cart
                data = json.loads(request.body) if request.body else {}
                customer_name = data.get('customer_name')
                if customer_name:
                    CartItem.objects.filter(customer_name=customer_name).delete()
                    return make_response({"message": "Cart cleared successfully"})
                else:
                    CartItem.objects.all().delete()
                    return make_response({"message": "All Carts cleared"})
            else:
                cart_item = CartItem.objects.get(pk=pk)
                cart_item.delete()
                return make_response({"message": f"Cart Item {pk} deleted successfully"})
        except CartItem.DoesNotExist:
            return make_response({"error": "Cart Item not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)


# ================= ORDERS VIEWS =================

@csrf_exempt
def get_orders(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    orders = Order.objects.all().order_by('order_id')
    return make_response([o.to_dict() for o in orders])

@csrf_exempt
def add_order(request):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            if not data.get('customer_name') or not data.get('restaurant_name'):
                return make_response({"error": "Customer Name and Restaurant Name are required"}, status=400)
                
            order = Order.objects.create(
                customer_name=data.get('customer_name'),
                restaurant_name=data.get('restaurant_name'),
                total_amount=int(data.get('total_amount', 0)),
                payment_method=data.get('payment_method', 'UPI'),
                payment_status=data.get('payment_status', 'Pending'),
                order_status=data.get('order_status', 'Order Placed')
            )
            return make_response(order.to_dict(), status=21)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def update_order(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'PUT':
        try:
            order = Order.objects.get(pk=pk)
            data = json.loads(request.body)
            order.customer_name = data.get('customer_name', order.customer_name)
            order.restaurant_name = data.get('restaurant_name', order.restaurant_name)
            order.total_amount = int(data.get('total_amount', order.total_amount))
            order.payment_method = data.get('payment_method', order.payment_method)
            order.payment_status = data.get('payment_status', order.payment_status)
            order.order_status = data.get('order_status', order.order_status)
            order.save()
            return make_response(order.to_dict())
        except Order.DoesNotExist:
            return make_response({"error": "Order not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

@csrf_exempt
def delete_order(request, pk):
    preflight = handle_options(request)
    if preflight: return preflight
    
    if request.method == 'DELETE':
        try:
            order = Order.objects.get(pk=pk)
            order.delete()
            return make_response({"message": f"Order {pk} deleted successfully"})
        except Order.DoesNotExist:
            return make_response({"error": "Order not found"}, status=404)
        except Exception as e:
            return make_response({"error": str(e)}, status=400)

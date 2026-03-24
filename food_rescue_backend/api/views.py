import json
import random
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.core.mail import send_mail
from hashlib import sha256
from .models import User, Food


def hash_password(password):
    return sha256(password.encode()).hexdigest()


def generate_otp():
    return str(random.randint(100000, 999999))


@require_http_methods(["POST"])
def register(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    username = data.get('username', '').strip()
    password = data.get('password', '')
    email = data.get('email', '').strip()
    role = data.get('role', '').strip()
    location = data.get('location', '').strip()

    # Validation
    if not username:
        return JsonResponse({'error': 'Username is required'}, status=400)
    if not password or len(password) < 6:
        return JsonResponse({'error': 'Password must be at least 6 characters'}, status=400)
    if role not in ('restaurant', 'home'):
        return JsonResponse({'error': 'Role must be restaurant or home'}, status=400)
    if not location:
        return JsonResponse({'error': 'Location is required'}, status=400)

    if User.objects.filter(username=username).exists():
        return JsonResponse({'error': 'Username already exists'}, status=400)

    user = User.objects.create(
        username=username,
        password=hash_password(password),
        email=email,
        role=role,
        location=location
    )

    return JsonResponse({
        'message': 'Registration successful',
        'user': {
            'id': user.id,
            'username': user.username,
            'role': user.role,
            'location': user.location
        }
    }, status=201)


@require_http_methods(["POST"])
def login(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    username = data.get('username', '').strip()
    password = data.get('password', '')

    if not username or not password:
        return JsonResponse({'error': 'Username and password are required'}, status=400)

    try:
        user = User.objects.get(username=username)
    except User.DoesNotExist:
        return JsonResponse({'error': 'Invalid credentials'}, status=401)

    if user.password != hash_password(password):
        return JsonResponse({'error': 'Invalid credentials'}, status=401)

    return JsonResponse({
        'message': 'Login successful',
        'user': {
            'id': user.id,
            'username': user.username,
            'role': user.role,
            'location': user.location
        }
    })


@require_http_methods(["POST"])
def add_food(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    restaurant_id = data.get('restaurant_id')
    food_name = data.get('food_name', '').strip()
    quantity = data.get('quantity', '').strip()

    if not quantity:
        return JsonResponse({'error': 'Quantity is required'}, status=400)

    try:
        restaurant = User.objects.get(id=restaurant_id, role='restaurant')
    except User.DoesNotExist:
        return JsonResponse({'error': 'Restaurant not found'}, status=404)

    food = Food.objects.create(
        food_name=food_name,
        quantity=quantity,
        restaurant=restaurant,
        status='Available'
    )

    # Send email notification to nearby home users
    display_name = food_name if food_name else 'Mixed Food'
    nearby_homes = User.objects.filter(
        role='home',
        location__iexact=restaurant.location
    ).exclude(email='')

    recipient_emails = [h.email for h in nearby_homes if h.email]
    notified_count = 0
    if recipient_emails:
        try:
            send_mail(
                subject='New Food Available - Food Rescue System',
                message=(
                    f'Hello,\n\n'
                    f'A restaurant near you has posted leftover food!\n\n'
                    f'Food: {display_name}\n'
                    f'Quantity: {quantity}\n'
                    f'Restaurant: {restaurant.username}\n'
                    f'Location: {restaurant.location}\n\n'
                    f'Login to the Food Rescue System to accept it.\n\n'
                    f'Regards,\nFood Donation & Rescue System'
                ),
                from_email=None,
                recipient_list=recipient_emails,
                fail_silently=True,
            )
            notified_count = len(recipient_emails)
        except Exception:
            pass

    return JsonResponse({
        'message': f'Food added successfully. {notified_count} nearby home(s) notified via email.',
        'food': {
            'id': food.id,
            'food_name': food.food_name if food.food_name else 'Mixed Food',
            'quantity': food.quantity,
            'status': food.status
        }
    }, status=201)


@require_http_methods(["GET"])
def get_my_food(request):
    restaurant_id = request.GET.get('restaurant_id')
    if not restaurant_id:
        return JsonResponse({'error': 'restaurant_id is required'}, status=400)

    foods = Food.objects.filter(restaurant_id=restaurant_id).order_by('-created_at')
    food_list = []
    for f in foods:
        item = {
            'id': f.id,
            'food_name': f.food_name if f.food_name else 'Mixed Food',
            'quantity': f.quantity,
            'status': f.status,
        }
        if f.status == 'Accepted' and f.otp:
            item['otp'] = f.otp
            item['accepted_by'] = f.accepted_by.username if f.accepted_by else ''
        if f.status == 'Handed Over':
            item['accepted_by'] = f.accepted_by.username if f.accepted_by else ''
        food_list.append(item)

    return JsonResponse({'foods': food_list})


@require_http_methods(["GET"])
def get_available_food(request):
    location = request.GET.get('location', '').strip()
    if not location:
        return JsonResponse({'error': 'Location is required'}, status=400)

    foods = Food.objects.filter(
        status='Available',
        restaurant__location__iexact=location
    ).order_by('-created_at')

    food_list = []
    for f in foods:
        food_list.append({
            'id': f.id,
            'food_name': f.food_name if f.food_name else 'Mixed Food',
            'quantity': f.quantity,
            'status': f.status,
            'restaurant': f.restaurant.username,
        })

    return JsonResponse({'foods': food_list})


@require_http_methods(["POST"])
def accept_food(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    food_id = data.get('food_id')
    accepted_by_id = data.get('accepted_by_id')
    if not food_id:
        return JsonResponse({'error': 'food_id is required'}, status=400)

    try:
        food = Food.objects.get(id=food_id, status='Available')
    except Food.DoesNotExist:
        return JsonResponse({'error': 'Food not found or already accepted'}, status=404)

    otp = generate_otp()
    food.status = 'Accepted'
    food.otp = otp
    if accepted_by_id:
        try:
            home_user = User.objects.get(id=accepted_by_id, role='home')
            food.accepted_by = home_user
        except User.DoesNotExist:
            pass
    food.save()

    return JsonResponse({
        'message': 'Food accepted successfully',
        'otp': otp,
        'food': {
            'id': food.id,
            'food_name': food.food_name if food.food_name else 'Mixed Food',
            'quantity': food.quantity,
            'status': food.status,
        }
    })


@require_http_methods(["POST"])
def verify_otp(request):
    try:
        data = json.loads(request.body)
    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)

    food_id = data.get('food_id')
    otp = data.get('otp', '').strip()

    if not food_id or not otp:
        return JsonResponse({'error': 'food_id and otp are required'}, status=400)

    try:
        food = Food.objects.get(id=food_id, status='Accepted')
    except Food.DoesNotExist:
        return JsonResponse({'error': 'Food not found or not in Accepted state'}, status=404)

    if food.otp != otp:
        return JsonResponse({'error': 'Invalid OTP'}, status=400)

    food.status = 'Handed Over'
    food.otp = ''
    food.save()

    return JsonResponse({
        'message': 'OTP verified! Food handed over successfully.',
        'food': {
            'id': food.id,
            'food_name': food.food_name if food.food_name else 'Mixed Food',
            'quantity': food.quantity,
            'status': food.status,
        }
    })

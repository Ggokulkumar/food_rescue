from django.db import models


class User(models.Model):
    ROLE_CHOICES = [
        ('restaurant', 'Restaurant'),
        ('home', 'Home'),
    ]

    username = models.CharField(max_length=150, unique=True)
    password = models.CharField(max_length=255)
    email = models.EmailField(max_length=255, blank=True, default='')
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    location = models.CharField(max_length=255)

    def __str__(self):
        return f"{self.username} ({self.role})"


class Food(models.Model):
    STATUS_CHOICES = [
        ('Available', 'Available'),
        ('Accepted', 'Accepted'),
        ('Handed Over', 'Handed Over'),
    ]

    food_name = models.CharField(max_length=255, blank=True, default='')
    quantity = models.CharField(max_length=100)
    restaurant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='foods')
    accepted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='accepted_foods')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='Available')
    otp = models.CharField(max_length=6, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        name = self.food_name if self.food_name else 'Mixed Food'
        return f"{name} - {self.quantity} ({self.status})"

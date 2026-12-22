import math
import re

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db.models import Q
from rest_framework import serializers

from .models import Post

User = get_user_model()


def _display_name_for(user):
    full_name = f'{user.first_name} {user.last_name}'.strip()
    return full_name or user.username


class AuthorSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'username', 'first_name', 'last_name', 'display_name']

    def get_display_name(self, obj):
        return _display_name_for(obj)


class UserProfileSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()
    post_count = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'display_name',
            'is_staff',
            'post_count',
            'date_joined',
        ]

    def get_display_name(self, obj):
        return _display_name_for(obj)

    def get_post_count(self, obj):
        return obj.posts.count()


class PostSerializer(serializers.ModelSerializer):
    author = AuthorSerializer(read_only=True)
    summary = serializers.SerializerMethodField()
    word_count = serializers.SerializerMethodField()
    reading_time = serializers.SerializerMethodField()
    is_owner = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            'id',
            'title',
            'content',
            'summary',
            'category',
            'author',
            'is_owner',
            'word_count',
            'reading_time',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'author', 'created_at', 'updated_at']

    def validate_title(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError('Title must be at least 3 characters long.')
        return cleaned

    def validate_content(self, value):
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise serializers.ValidationError('Content must be at least 10 characters long.')
        return cleaned

    def validate_category(self, value):
        cleaned = (value or '').strip()
        if len(cleaned) > 60:
            raise serializers.ValidationError('Category must be 60 characters or fewer.')
        return cleaned or 'General'

    def get_summary(self, obj):
        collapsed = re.sub(r'\s+', ' ', obj.content or '').strip()
        if len(collapsed) <= 170:
            return collapsed
        truncated = collapsed[:170].rsplit(' ', 1)[0]
        return f'{truncated}...'

    def get_word_count(self, obj):
        return len((obj.content or '').split())

    def get_reading_time(self, obj):
        words = self.get_word_count(obj)
        return max(1, math.ceil(words / 200))

    def get_is_owner(self, obj):
        request = self.context.get('request')
        if not request or not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_staff:
            return True
        return obj.author_id == request.user.id


class RegisterSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(required=True)
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    password_confirm = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    first_name = serializers.CharField(required=False, allow_blank=True, max_length=150)
    last_name = serializers.CharField(required=False, allow_blank=True, max_length=150)

    class Meta:
        model = User
        fields = ['username', 'email', 'first_name', 'last_name', 'password', 'password_confirm']

    def validate_username(self, value):
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise serializers.ValidationError('Username must be at least 3 characters long.')
        if not re.match(r'^[a-zA-Z0-9_.-]+$', cleaned):
            raise serializers.ValidationError(
                'Username may only contain letters, numbers, dots, hyphens, and underscores.'
            )
        if User.objects.filter(username__iexact=cleaned).exists():
            raise serializers.ValidationError('This username is already taken.')
        return cleaned

    def validate_email(self, value):
        cleaned = value.strip().lower()
        if User.objects.filter(email__iexact=cleaned).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return cleaned

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Passwords do not match.'})
        candidate_user = User(
            username=attrs.get('username', ''),
            email=attrs.get('email', ''),
            first_name=attrs.get('first_name', ''),
            last_name=attrs.get('last_name', ''),
        )
        validate_password(attrs['password'], user=candidate_user)
        return attrs

    def create(self, validated_data):
        validated_data.pop('password_confirm', None)
        password = validated_data.pop('password')
        user = User(**validated_data)
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    username = serializers.CharField(required=True, help_text='Username or email address')
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})

    def validate(self, attrs):
        identifier = attrs.get('username', '').strip()
        password = attrs.get('password', '')

        if not identifier or not password:
            raise serializers.ValidationError('Please enter both username/email and password.')

        user = User.objects.filter(
            Q(username__iexact=identifier) | Q(email__iexact=identifier)
        ).first()

        if user is None or not user.check_password(password):
            raise serializers.ValidationError('Invalid username/email or password.')

        if not user.is_active:
            raise serializers.ValidationError('This account is disabled.')

        attrs['user'] = user
        return attrs

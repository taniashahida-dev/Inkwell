from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .api_views import (
    CategoryListAPIView,
    LoginAPIView,
    LogoutAPIView,
    MeAPIView,
    PostDetailAPIView,
    PostListCreateAPIView,
    RegisterAPIView,
    api_root,
    health_check,
)

urlpatterns = [
    path('', api_root, name='api-root'),
    path('health/', health_check, name='api-health'),
    path('posts/', PostListCreateAPIView.as_view(), name='api-post-list-create'),
    path('posts/<int:pk>/', PostDetailAPIView.as_view(), name='api-post-detail'),
    path('categories/', CategoryListAPIView.as_view(), name='api-category-list'),
    path('auth/register/', RegisterAPIView.as_view(), name='api-auth-register'),
    path('auth/login/', LoginAPIView.as_view(), name='api-auth-login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='api-auth-refresh'),
    path('auth/logout/', LogoutAPIView.as_view(), name='api-auth-logout'),
    path('auth/me/', MeAPIView.as_view(), name='api-auth-me'),
]

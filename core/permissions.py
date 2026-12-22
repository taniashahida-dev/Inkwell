from rest_framework import permissions


class IsAuthorOrStaffOrReadOnly(permissions.BasePermission):
    """
    Allow read-only access to anyone.
    Allow updates and deletions only to the post's author or staff users.
    """
    message = 'You do not have permission to modify this post.'

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        if not request.user or not request.user.is_authenticated:
            return False
        if request.user.is_staff:
            return True
        return obj.author_id == request.user.id

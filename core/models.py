from django.conf import settings
from django.db import models


class Post(models.Model):
    """
    Model representing a blog post.

    Attributes:
        title (str): The title of the post.
        content (str): The main content of the post.
        category (str): Topic label for filtering and discovery.
        author (User | None): The user who authored the post.
        created_at (datetime): The date and time when the post was created.
        updated_at (datetime): The date and time when the post was last updated.
    """
    title = models.CharField(max_length=200)
    content = models.TextField()
    category = models.CharField(max_length=60, default='General', blank=True)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='posts',
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def save(self, *args, **kwargs):
        self.category = (self.category or '').strip() or 'General'
        super().save(*args, **kwargs)

    def __str__(self):
        """
        String representation of the Post object.
        """
        return self.title


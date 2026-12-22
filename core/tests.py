from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from .models import Post

User = get_user_model()


class BlogAPITests(APITestCase):
    def setUp(self):
        self.alice = User.objects.create_user(
            username='alice',
            email='alice@example.com',
            password='StrongPassword123!',
            first_name='Alice',
            last_name='Karim',
        )
        self.bob = User.objects.create_user(
            username='bob',
            email='bob@example.com',
            password='StrongPassword123!',
        )
        self.post = Post.objects.create(
            title='First Editorial Post',
            content='This is a carefully written article with enough words to pass validation.',
            category='Django',
            author=self.alice,
        )
        self.other_post = Post.objects.create(
            title='React State Guide',
            content='Exploring clean component patterns and API hooks inside modern React apps.',
            category='React',
            author=self.bob,
        )

    def _authenticate(self, user):
        self.client.force_authenticate(user=user)

    def test_health_check(self):
        res = self.client.get(reverse('api-health'))
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['status'], 'ok')

    def test_public_can_list_and_read_posts(self):
        list_res = self.client.get(reverse('api-post-list-create'))
        self.assertEqual(list_res.status_code, status.HTTP_200_OK)
        self.assertEqual(list_res.data['count'], 2)
        self.assertEqual(len(list_res.data['results']), 2)

        detail_res = self.client.get(reverse('api-post-detail', args=[self.post.id]))
        self.assertEqual(detail_res.status_code, status.HTTP_200_OK)
        self.assertEqual(detail_res.data['title'], self.post.title)
        self.assertEqual(detail_res.data['author']['username'], 'alice')
        self.assertFalse(detail_res.data['is_owner'])

    def test_search_and_category_filter(self):
        search_res = self.client.get(reverse('api-post-list-create'), {'search': 'Editorial'})
        self.assertEqual(search_res.data['count'], 1)
        self.assertEqual(search_res.data['results'][0]['id'], self.post.id)

        cat_res = self.client.get(reverse('api-post-list-create'), {'category': 'React'})
        self.assertEqual(cat_res.data['count'], 1)
        self.assertEqual(cat_res.data['results'][0]['id'], self.other_post.id)

        cats_res = self.client.get(reverse('api-category-list'))
        self.assertEqual(cats_res.status_code, status.HTTP_200_OK)
        self.assertEqual(len(cats_res.data), 2)

    def test_unauthenticated_cannot_create_update_or_delete(self):
        create_res = self.client.post(
            reverse('api-post-list-create'),
            {'title': 'Blocked Post', 'content': 'Should fail without authentication.'},
        )
        self.assertEqual(create_res.status_code, status.HTTP_401_UNAUTHORIZED)

        patch_res = self.client.patch(
            reverse('api-post-detail', args=[self.post.id]),
            {'title': 'Hacked'},
        )
        self.assertEqual(patch_res.status_code, status.HTTP_401_UNAUTHORIZED)

        del_res = self.client.delete(reverse('api-post-detail', args=[self.post.id]))
        self.assertEqual(del_res.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_crud_and_ownership_enforcement(self):
        self._authenticate(self.alice)

        # Create
        create_res = self.client.post(
            reverse('api-post-list-create'),
            {
                'title': 'New Draft Article',
                'content': 'This article explains CRUD integration between Django and React.',
                'category': 'Tutorial',
            },
        )
        self.assertEqual(create_res.status_code, status.HTTP_201_CREATED)
        created_id = create_res.data['id']
        self.assertTrue(create_res.data['is_owner'])
        self.assertEqual(create_res.data['category'], 'Tutorial')

        # Update own post
        update_res = self.client.patch(
            reverse('api-post-detail', args=[created_id]),
            {'title': 'Updated Article Title'},
        )
        self.assertEqual(update_res.status_code, status.HTTP_200_OK)
        self.assertEqual(update_res.data['title'], 'Updated Article Title')

        # Cannot edit Bob's post
        forbidden_patch = self.client.patch(
            reverse('api-post-detail', args=[self.other_post.id]),
            {'title': 'Unauthorized Edit'},
        )
        self.assertEqual(forbidden_patch.status_code, status.HTTP_403_FORBIDDEN)

        # Cannot delete Bob's post
        forbidden_del = self.client.delete(reverse('api-post-detail', args=[self.other_post.id]))
        self.assertEqual(forbidden_del.status_code, status.HTTP_403_FORBIDDEN)

        # Delete own post
        delete_res = self.client.delete(reverse('api-post-detail', args=[created_id]))
        self.assertEqual(delete_res.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Post.objects.filter(id=created_id).exists())

    def test_mine_filter(self):
        self._authenticate(self.alice)
        res = self.client.get(reverse('api-post-list-create'), {'mine': 'true'})
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(res.data['count'], 1)
        self.assertEqual(res.data['results'][0]['id'], self.post.id)

    def test_validation_errors(self):
        self._authenticate(self.alice)
        res = self.client.post(
            reverse('api-post-list-create'),
            {'title': 'Hi', 'content': 'Short'},
        )
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('title', res.data)
        self.assertIn('content', res.data)

    def test_register_login_me_refresh_and_logout_flow(self):
        # Register
        reg_res = self.client.post(
            reverse('api-auth-register'),
            {
                'username': 'charlie',
                'email': 'charlie@example.com',
                'first_name': 'Charlie',
                'last_name': 'Dev',
                'password': 'SafePassword987!',
                'password_confirm': 'SafePassword987!',
            },
        )
        self.assertEqual(reg_res.status_code, status.HTTP_201_CREATED)
        self.assertIn('tokens', reg_res.data)
        self.assertEqual(reg_res.data['user']['username'], 'charlie')

        # Login with email
        login_res = self.client.post(
            reverse('api-auth-login'),
            {'username': 'charlie@example.com', 'password': 'SafePassword987!'},
        )
        self.assertEqual(login_res.status_code, status.HTTP_200_OK)
        access = login_res.data['tokens']['access']
        refresh = login_res.data['tokens']['refresh']

        # Me endpoint
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access}')
        me_res = self.client.get(reverse('api-auth-me'))
        self.assertEqual(me_res.status_code, status.HTTP_200_OK)
        self.assertEqual(me_res.data['username'], 'charlie')

        # Refresh
        refresh_res = self.client.post(reverse('api-auth-refresh'), {'refresh': refresh})
        self.assertEqual(refresh_res.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_res.data)
        new_refresh = refresh_res.data.get('refresh', refresh)

        # Logout
        logout_res = self.client.post(reverse('api-auth-logout'), {'refresh': new_refresh})
        self.assertEqual(logout_res.status_code, status.HTTP_200_OK)

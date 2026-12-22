from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand

from core.models import Post

User = get_user_model()

SAMPLE_POSTS = [
    {
        'title': 'Designing Clean Flat Interfaces Without Gradients',
        'category': 'Design',
        'author_username': 'demo',
        'content': (
            'Modern web applications do not need flashy gradients or heavy drop shadows to feel refined. '
            'In fact, print publications and classic editorial software rely on disciplined typography, '
            'generous whitespace, crisp hairline borders, and a restrained palette of solid colors.\n\n'
            'When you remove gradients, hierarchy becomes immediately honest. Headings stand out through '
            'scale and weight, primary actions earn attention with a single confident accent color, and '
            'background surfaces stay calm so readers can focus on the writing.\n\n'
            'Start with a warm off-white canvas, pure white content cards, charcoal ink for body copy, '
            'and one dependable brand color for buttons and active filters. Test contrast ratios carefully '
            'and keep spacing consistent across desktop, tablet, and mobile screens.'
        ),
    },
    {
        'title': 'Adding a REST API to an Existing Django Blog',
        'category': 'Django',
        'author_username': 'demo',
        'content': (
            'Transitioning a server-rendered Django app into a full-stack API backend does not mean throwing '
            'away your existing models or templates. With Django REST Framework, you can expose clean JSON '
            'endpoints right beside your traditional views under the /api/ prefix.\n\n'
            'Start by defining a serializer that shapes your Post model data and validates user input. '
            'Compute helpful read-only fields such as a concise summary, word count, and estimated reading '
            'time on the server so every client receives consistent metadata.\n\n'
            'Next, pair ListCreateAPIView with RetrieveUpdateDestroyAPIView and apply object-level permissions. '
            'That way anyone can read public posts, authenticated users can publish new ones, and only authors '
            'or staff members can edit or delete existing entries.'
        ),
    },
    {
        'title': 'Silent JWT Refresh Patterns in React Applications',
        'category': 'React',
        'author_username': 'demo',
        'content': (
            'Short-lived access tokens keep web applications safer, but forcing users to sign in every hour '
            'hurts the writing experience. A single-flight refresh mechanism solves this gracefully inside '
            'your API client layer.\n\n'
            'When a request returns HTTP 401 Unauthorized, check whether a refresh token is available. If so, '
            'store the in-flight refresh promise in a shared variable so multiple concurrent requests wait for '
            'the exact same refresh call instead of racing against token rotation.\n\n'
            'Once the fresh access token arrives, replay the original request transparently. If the refresh '
            'itself fails, clear local credentials and guide the user cleanly back to the sign-in screen.'
        ),
    },
    {
        'title': 'Structuring Forms for Calm, Focused Writing',
        'category': 'Design',
        'author_username': 'elena',
        'content': (
            'A blog editor should feel like opening a fresh notebook rather than piloting a cockpit. '
            'Strip away unnecessary configuration toggles until the author actually needs them.\n\n'
            'Give the title field generous breathing room, pair category selection with quick-pick chips, '
            'and provide an instant Preview tab so writers can inspect paragraph pacing before hitting publish. '
            'Live word counts and subtle validation messages reduce friction without interrupting flow.\n\n'
            'Always surface server-side errors directly beneath the matching field so users know exactly '
            'what to fix and never lose their drafted text.'
        ),
    },
    {
        'title': 'Search, Filtering, and Pagination Done Simply',
        'category': 'Django',
        'author_username': 'elena',
        'content': (
            'Readers expect to find relevant stories in seconds as a blog archive grows. Django ORM Q objects '
            'make it straightforward to build responsive search across titles, article bodies, categories, and '
            'author names without introducing external infrastructure.\n\n'
            'Combine search with category filtering, deterministic ordering options, and page-number pagination '
            'that returns total_pages and current_page metadata. Your React frontend can then render clean '
            'navigation buttons and reflect active filters right in the UI state.\n\n'
            'When a query returns no matches, show a thoughtful empty state with a single click to reset filters '
            'and return to the full archive.'
        ),
    },
    {
        'title': 'Responsive Layouts That Work From Phone to Widescreen',
        'category': 'Tutorial',
        'author_username': 'demo',
        'content': (
            'Good responsive design treats mobile, tablet, and desktop layouts as equally deliberate reading '
            'environments rather than afterthoughts.\n\n'
            'Use a single-column feed on small screens for effortless thumb scrolling, expand to two balanced '
            'columns on tablets, and settle into a crisp three-column grid on desktop monitors. On the article '
            'detail page, cap prose width around 65 to 75 characters per line so the eye tracks comfortably '
            'from sentence to sentence.\n\n'
            'Collapse secondary navigation links into an accessible mobile drawer and ensure every interactive '
            'button has a comfortable touch target size.'
        ),
    },
]


class Command(BaseCommand):
    help = 'Seed the database with sample authors and blog posts (idempotent).'

    def handle(self, *args, **options):
        demo_user, demo_created = User.objects.get_or_create(
            username='demo',
            defaults={
                'email': 'demo@inkwell.local',
                'first_name': 'Demo',
                'last_name': 'Author',
            },
        )
        if demo_created:
            demo_user.set_password('DemoPass123!')
            demo_user.save()

        elena_user, elena_created = User.objects.get_or_create(
            username='elena',
            defaults={
                'email': 'elena@inkwell.local',
                'first_name': 'Elena',
                'last_name': 'Rahman',
            },
        )
        if elena_created:
            elena_user.set_password('ElenaPass123!')
            elena_user.save()

        authors = {
            'demo': demo_user,
            'elena': elena_user,
        }

        created_count = 0
        for item in SAMPLE_POSTS:
            _, created = Post.objects.get_or_create(
                title=item['title'],
                defaults={
                    'content': item['content'],
                    'category': item['category'],
                    'author': authors[item['author_username']],
                },
            )
            if created:
                created_count += 1

        self.stdout.write(
            self.style.SUCCESS(
                f'Seed complete: {created_count} new post(s) created. '
                f'Demo login: username="demo" password="DemoPass123!"'
            )
        )

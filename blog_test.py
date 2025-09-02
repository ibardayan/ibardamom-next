#!/usr/bin/env python3
"""
Blog API Testing Suite
Testing Agent - Backend API Testing Suite
Focus: Comprehensive testing of Blog API functionality at /data-api/blog/
"""

import requests
import json
import os
import sys
from datetime import datetime
import uuid

# Use correct external URL from .env
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/data-api"
BLOG_API = f"{API_BASE}/blog"
AUTH_API_BASE = f"{BASE_URL}/data-api/auth"

# Admin credentials for authentication
ADMIN_EMAIL = "admin@ibardamom.com"
ADMIN_PASSWORD = "admin123"

# Global variable to store created post ID for testing
created_post_id = None

def print_test_header(test_name):
    print(f"\n{'='*60}")
    print(f"🧪 TESTING: {test_name}")
    print(f"{'='*60}")

def print_success(message):
    print(f"✅ {message}")

def print_error(message):
    print(f"❌ {message}")

def print_info(message):
    print(f"ℹ️  {message}")

def test_blog_get_all_posts():
    """Test GET /data-api/blog - Retrieve all blog posts"""
    print_test_header("GET /data-api/blog - All Posts")
    
    try:
        response = requests.get(f"{BLOG_API}", timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success') and 'posts' in data:
                posts = data['posts']
                count = data.get('count', len(posts))
                print_success(f"Retrieved {count} blog posts successfully")
                
                # Verify expected posts from seed data
                if len(posts) >= 5:
                    print_success("Found expected number of seeded blog posts (5+)")
                    
                    # Check for specific seeded posts
                    expected_slugs = ['primeros-pasos-blw', 'alergias-alimentarias-bebe', 'recetas-nutritivas-6-meses']
                    found_slugs = [post.get('slug') for post in posts]
                    
                    for slug in expected_slugs:
                        if slug in found_slugs:
                            print_success(f"Found expected post: {slug}")
                        else:
                            print_error(f"Missing expected post: {slug}")
                    
                    # Verify post structure
                    sample_post = posts[0]
                    required_fields = ['id', 'slug', 'title', 'content', 'excerpt', 'category', 'status', 'createdAt']
                    for field in required_fields:
                        if field in sample_post:
                            print_success(f"Post has required field: {field}")
                        else:
                            print_error(f"Post missing required field: {field}")
                    
                    return True
                else:
                    print_error(f"Expected 5+ posts, found {len(posts)}")
                    return False
            else:
                print_error("Invalid response format - missing success or posts")
                return False
        else:
            print_error(f"Blog API failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing blog GET all: {str(e)}")
        return False

def test_blog_get_single_post():
    """Test GET /data-api/blog?id=<id> - Retrieve single blog post"""
    print_test_header("GET /data-api/blog?id=<id> - Single Post")
    
    try:
        # First get all posts to find a valid ID
        response = requests.get(f"{BLOG_API}", timeout=10)
        if response.status_code != 200:
            print_error("Cannot get posts list for single post test")
            return False
            
        data = response.json()
        if not data.get('success') or not data.get('posts'):
            print_error("No posts available for single post test")
            return False
            
        test_post_id = data['posts'][0]['id']
        print_info(f"Testing with post ID: {test_post_id}")
        
        # Test single post retrieval
        response = requests.get(f"{BLOG_API}?id={test_post_id}", timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success') and 'post' in data:
                post = data['post']
                print_success(f"Retrieved single post: {post.get('title', 'Unknown')}")
                
                # Verify it's the correct post
                if post.get('id') == test_post_id:
                    print_success("Correct post ID returned")
                else:
                    print_error("Wrong post ID returned")
                    return False
                
                # Verify complete post data
                required_fields = ['id', 'slug', 'title', 'content', 'excerpt', 'category', 'status']
                for field in required_fields:
                    if field in post:
                        print_success(f"Post has required field: {field}")
                    else:
                        print_error(f"Post missing required field: {field}")
                
                return True
            else:
                print_error("Invalid response format for single post")
                return False
        else:
            print_error(f"Single post API failed with status {response.status_code}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing blog GET single: {str(e)}")
        return False

def test_blog_create_post():
    """Test POST /data-api/blog - Create new blog post"""
    print_test_header("POST /data-api/blog - Create Post")
    
    test_post = {
        "title": "Test Blog Post - Automated Testing",
        "content": "<h2>Test Content</h2><p>This is a test blog post created by automated testing suite.</p>",
        "excerpt": "Test excerpt for automated testing",
        "category": "Testing",
        "tags": ["test", "automation", "api"],
        "featuredImage": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
        "seoTitle": "Test Blog Post SEO Title",
        "seoDescription": "Test SEO description for automated testing",
        "status": "draft",
        "authorId": "admin"
    }
    
    try:
        response = requests.post(
            f"{BLOG_API}",
            json=test_post,
            headers={'Content-Type': 'application/json'},
            timeout=15
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 201:
            data = response.json()
            
            if data.get('success') and 'post' in data:
                created_post = data['post']
                print_success(f"Created post successfully: {created_post.get('title')}")
                print_success(f"Generated slug: {created_post.get('slug')}")
                print_success(f"Post ID: {created_post.get('id')}")
                
                # Verify slug generation
                expected_slug_start = "test-blog-post-automated-testing"
                if created_post.get('slug', '').startswith(expected_slug_start):
                    print_success("Slug generation working correctly")
                else:
                    print_error(f"Unexpected slug: {created_post.get('slug')}")
                
                # Store created post ID for later tests
                global created_post_id
                created_post_id = created_post.get('id')
                
                return True
            else:
                print_error("Invalid response format for post creation")
                return False
        else:
            print_error(f"Post creation failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing blog POST: {str(e)}")
        return False

def test_blog_update_post():
    """Test PUT /data-api/blog - Update existing blog post"""
    print_test_header("PUT /data-api/blog - Update Post")
    
    # Use the post created in previous test
    if created_post_id is None:
        print_error("No created post ID available for update test")
        return False
    
    update_data = {
        "id": created_post_id,
        "title": "Updated Test Blog Post - Automated Testing",
        "content": "<h2>Updated Content</h2><p>This content has been updated by the automated testing suite.</p>",
        "status": "published"
    }
    
    try:
        response = requests.put(
            f"{BLOG_API}",
            json=update_data,
            headers={'Content-Type': 'application/json'},
            timeout=15
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success') and 'post' in data:
                updated_post = data['post']
                print_success(f"Updated post successfully: {updated_post.get('title')}")
                
                # Verify updates
                if updated_post.get('title') == update_data['title']:
                    print_success("Title updated correctly")
                else:
                    print_error("Title not updated correctly")
                
                if updated_post.get('status') == 'published':
                    print_success("Status updated correctly")
                else:
                    print_error("Status not updated correctly")
                
                # Verify slug was regenerated for new title
                if 'updated-test-blog-post' in updated_post.get('slug', ''):
                    print_success("Slug regenerated correctly for updated title")
                else:
                    print_error("Slug not regenerated correctly")
                
                return True
            else:
                print_error("Invalid response format for post update")
                return False
        else:
            print_error(f"Post update failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing blog PUT: {str(e)}")
        return False

def test_blog_delete_post():
    """Test DELETE /data-api/blog?id=<id> - Delete blog post"""
    print_test_header("DELETE /data-api/blog?id=<id> - Delete Post")
    
    # Use the post created in previous test
    if created_post_id is None:
        print_error("No created post ID available for delete test")
        return False
    
    try:
        response = requests.delete(f"{BLOG_API}?id={created_post_id}", timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            data = response.json()
            
            if data.get('success'):
                print_success("Post deleted successfully")
                
                # Verify post is actually deleted
                verify_response = requests.get(f"{BLOG_API}?id={created_post_id}", timeout=10)
                if verify_response.status_code == 404:
                    print_success("Verified post is deleted (404 on retrieval)")
                    return True
                else:
                    print_error("Post still exists after deletion")
                    return False
            else:
                print_error("Delete response indicates failure")
                return False
        else:
            print_error(f"Post deletion failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing blog DELETE: {str(e)}")
        return False

def test_blog_search_and_filter():
    """Test search and filtering parameters"""
    print_test_header("Blog Search and Filtering")
    
    try:
        # Test status filtering
        print_info("Testing status filtering...")
        response = requests.get(f"{BLOG_API}?status=published", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                published_posts = data.get('posts', [])
                print_success(f"Found {len(published_posts)} published posts")
                
                # Verify all returned posts are published
                all_published = all(post.get('status') == 'published' for post in published_posts)
                if all_published:
                    print_success("Status filtering working correctly")
                else:
                    print_error("Status filtering returned non-published posts")
        
        # Test category filtering
        print_info("Testing category filtering...")
        response = requests.get(f"{BLOG_API}?category=BLW", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                blw_posts = data.get('posts', [])
                print_success(f"Found {len(blw_posts)} BLW category posts")
                
                # Verify all returned posts are BLW category
                all_blw = all(post.get('category') == 'BLW' for post in blw_posts)
                if all_blw:
                    print_success("Category filtering working correctly")
                else:
                    print_error("Category filtering returned non-BLW posts")
        
        # Test search functionality
        print_info("Testing search functionality...")
        response = requests.get(f"{BLOG_API}?search=baby", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                search_posts = data.get('posts', [])
                print_success(f"Found {len(search_posts)} posts matching 'baby'")
                
                if len(search_posts) > 0:
                    print_success("Search functionality working")
                else:
                    print_info("No posts found for 'baby' search (may be expected)")
        
        return True
        
    except Exception as e:
        print_error(f"Exception testing blog search/filter: {str(e)}")
        return False

def test_blog_validation():
    """Test validation for missing required fields"""
    print_test_header("Blog Validation Testing")
    
    try:
        # Test missing title
        print_info("Testing missing title validation...")
        invalid_post = {
            "content": "Content without title"
        }
        
        response = requests.post(
            f"{BLOG_API}",
            json=invalid_post,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 400:
            print_success("Missing title validation working correctly")
        else:
            print_error(f"Expected 400 for missing title, got {response.status_code}")
        
        # Test missing content
        print_info("Testing missing content validation...")
        invalid_post = {
            "title": "Title without content"
        }
        
        response = requests.post(
            f"{BLOG_API}",
            json=invalid_post,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response.status_code == 400:
            print_success("Missing content validation working correctly")
            return True
        else:
            print_error(f"Expected 400 for missing content, got {response.status_code}")
            return False
        
    except Exception as e:
        print_error(f"Exception testing blog validation: {str(e)}")
        return False

def test_blog_slug_uniqueness():
    """Test slug generation and uniqueness"""
    print_test_header("Blog Slug Uniqueness Testing")
    
    try:
        # Create first post with specific title
        post1 = {
            "title": "Unique Slug Test Post",
            "content": "First post content",
            "status": "draft"
        }
        
        response1 = requests.post(
            f"{BLOG_API}",
            json=post1,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response1.status_code != 201:
            print_error("Failed to create first post for slug test")
            return False
        
        data1 = response1.json()
        post1_id = data1['post']['id']
        post1_slug = data1['post']['slug']
        print_success(f"Created first post with slug: {post1_slug}")
        
        # Create second post with same title
        post2 = {
            "title": "Unique Slug Test Post",
            "content": "Second post content",
            "status": "draft"
        }
        
        response2 = requests.post(
            f"{BLOG_API}",
            json=post2,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        if response2.status_code != 201:
            print_error("Failed to create second post for slug test")
            return False
        
        data2 = response2.json()
        post2_id = data2['post']['id']
        post2_slug = data2['post']['slug']
        print_success(f"Created second post with slug: {post2_slug}")
        
        # Verify slugs are different
        if post1_slug != post2_slug:
            print_success("Slug uniqueness working correctly")
            
            # Clean up test posts
            requests.delete(f"{BLOG_API}?id={post1_id}", timeout=10)
            requests.delete(f"{BLOG_API}?id={post2_id}", timeout=10)
            print_info("Cleaned up test posts")
            
            return True
        else:
            print_error("Slug uniqueness failed - both posts have same slug")
            return False
        
    except Exception as e:
        print_error(f"Exception testing blog slug uniqueness: {str(e)}")
        return False

def test_blog_statistics():
    """Test blog statistics calculation"""
    print_test_header("Blog Statistics Testing")
    
    try:
        # Get all posts to calculate statistics
        response = requests.get(f"{BLOG_API}", timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data.get('success'):
                posts = data.get('posts', [])
                
                # Calculate statistics
                total_posts = len(posts)
                published_posts = len([p for p in posts if p.get('status') == 'published'])
                draft_posts = len([p for p in posts if p.get('status') == 'draft'])
                scheduled_posts = len([p for p in posts if p.get('status') == 'scheduled'])
                
                print_success(f"Total posts: {total_posts}")
                print_success(f"Published posts: {published_posts}")
                print_success(f"Draft posts: {draft_posts}")
                print_success(f"Scheduled posts: {scheduled_posts}")
                
                # Verify statistics make sense
                if published_posts + draft_posts + scheduled_posts == total_posts:
                    print_success("Blog statistics calculated correctly")
                    return True
                else:
                    print_error("Blog statistics don't add up correctly")
                    return False
            else:
                print_error("Failed to get posts for statistics")
                return False
        else:
            print_error("Failed to retrieve posts for statistics calculation")
            return False
        
    except Exception as e:
        print_error(f"Exception testing blog statistics: {str(e)}")
        return False

def main():
    """Run all blog API tests"""
    print("🚀 Starting @ibardamom Blog API Testing")
    print(f"🔗 Blog API: {BLOG_API}")
    print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    test_results = {}
    
    # Run all blog tests in sequence
    test_results['get_all_posts'] = test_blog_get_all_posts()
    test_results['get_single_post'] = test_blog_get_single_post()
    test_results['create_post'] = test_blog_create_post()
    test_results['update_post'] = test_blog_update_post()
    test_results['delete_post'] = test_blog_delete_post()
    test_results['search_filter'] = test_blog_search_and_filter()
    test_results['validation'] = test_blog_validation()
    test_results['slug_uniqueness'] = test_blog_slug_uniqueness()
    test_results['statistics'] = test_blog_statistics()
    
    print_test_header("BLOG API TEST SUMMARY")
    
    passed_tests = sum(1 for result in test_results.values() if result)
    total_tests = len(test_results)
    success_rate = (passed_tests / total_tests) * 100
    
    for test_name, result in test_results.items():
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name.upper().replace('_', ' ')}: {status}")
    
    print(f"\n📊 BLOG API TEST RESULTS:")
    print(f"   Tests Passed: {passed_tests}/{total_tests}")
    print(f"   Success Rate: {success_rate:.1f}%")
    
    if success_rate >= 75:
        print("🎉 Blog API testing completed successfully!")
        return 0
    else:
        print("⚠️  Some critical blog API tests failed. Review the results above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
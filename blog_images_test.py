#!/usr/bin/env python3
"""
Blog API Testing with Images Field Support
Testing the enhanced Blog API functionality with the new images field.
"""

import requests
import json
import uuid
from datetime import datetime
import os

# Configuration
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://blogfix-quill.preview.emergentagent.com')
BLOG_API_URL = f"{BASE_URL}/data-api/blog"

# Test data for creating posts with images
TEST_POST_WITH_IMAGES = {
    "title": "Test Blog Post with Images Array",
    "content": "<h2>Test Content</h2><p>This is a test blog post to verify images field functionality.</p>",
    "excerpt": "Test excerpt for blog post with images array support",
    "category": "Test",
    "tags": ["test", "images", "api"],
    "featuredImage": "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
    "images": [
        "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=800&q=80",
        "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80"
    ],
    "seoTitle": "Test Blog Post with Images - API Testing",
    "seoDescription": "Testing blog post creation with images array field",
    "status": "published",
    "authorId": "admin"
}

def print_test_header(test_name):
    """Print formatted test header"""
    print(f"\n{'='*60}")
    print(f"🧪 {test_name}")
    print(f"{'='*60}")

def print_result(success, message, details=None):
    """Print formatted test result"""
    status = "✅ PASS" if success else "❌ FAIL"
    print(f"{status}: {message}")
    if details:
        print(f"   Details: {details}")

def test_get_all_posts():
    """Test GET endpoint to verify blog posts have images array"""
    print_test_header("TEST 1: GET All Posts - Verify Images Field")
    
    try:
        response = requests.get(BLOG_API_URL)
        
        if response.status_code == 200:
            data = response.json()
            posts = data.get('posts', [])
            
            print(f"📊 Found {len(posts)} blog posts")
            
            # Check if posts have images field
            posts_with_images = 0
            posts_with_featured_image = 0
            
            for i, post in enumerate(posts[:3]):  # Check first 3 posts
                print(f"\n📝 Post {i+1}: {post.get('title', 'No title')[:50]}...")
                
                # Check for featuredImage field
                if 'featuredImage' in post:
                    posts_with_featured_image += 1
                    print(f"   ✅ Has featuredImage: {post['featuredImage'][:60]}...")
                else:
                    print(f"   ❌ Missing featuredImage field")
                
                # Check for images array field
                if 'images' in post:
                    posts_with_images += 1
                    images = post['images']
                    if isinstance(images, list):
                        print(f"   ✅ Has images array with {len(images)} images")
                        for j, img in enumerate(images[:2]):  # Show first 2 images
                            print(f"      - Image {j+1}: {img[:60]}...")
                    else:
                        print(f"   ⚠️ Images field exists but is not an array: {type(images)}")
                else:
                    print(f"   ❌ Missing images array field")
            
            # Summary
            print(f"\n📈 SUMMARY:")
            print(f"   - Posts with featuredImage: {posts_with_featured_image}/{len(posts)}")
            print(f"   - Posts with images array: {posts_with_images}/{len(posts)}")
            
            if posts_with_images > 0:
                print_result(True, f"Images field found in {posts_with_images} posts")
            else:
                print_result(False, "No posts found with images array field")
                
            return posts_with_images > 0, data
        else:
            print_result(False, f"Failed to get posts. Status: {response.status_code}")
            return False, None
            
    except Exception as e:
        print_result(False, f"Error getting posts: {str(e)}")
        return False, None

def test_create_post_with_images():
    """Test POST endpoint to create new blog post with images array"""
    print_test_header("TEST 2: POST Create Post - With Images Array")
    
    try:
        response = requests.post(
            BLOG_API_URL,
            json=TEST_POST_WITH_IMAGES,
            headers={'Content-Type': 'application/json'}
        )
        
        print(f"📤 Request sent with images array: {len(TEST_POST_WITH_IMAGES['images'])} images")
        
        if response.status_code == 201:
            data = response.json()
            created_post = data.get('post', {})
            
            print(f"✅ Post created successfully")
            print(f"   - ID: {created_post.get('id')}")
            print(f"   - Title: {created_post.get('title')}")
            print(f"   - Slug: {created_post.get('slug')}")
            
            # Check if images field was saved
            if 'images' in created_post:
                images = created_post['images']
                if isinstance(images, list):
                    print(f"   ✅ Images array saved with {len(images)} images")
                    for i, img in enumerate(images):
                        print(f"      - Image {i+1}: {img[:60]}...")
                    print_result(True, "Post created with images array successfully")
                    return True, created_post
                else:
                    print_result(False, f"Images field saved but not as array: {type(images)}")
                    return False, created_post
            else:
                print_result(False, "Images field not saved in created post")
                return False, created_post
        else:
            print_result(False, f"Failed to create post. Status: {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error: {error_data}")
            except:
                print(f"   Response: {response.text}")
            return False, None
            
    except Exception as e:
        print_result(False, f"Error creating post: {str(e)}")
        return False, None

def test_update_post_with_images(post_id):
    """Test PUT endpoint to update blog post with new images"""
    print_test_header("TEST 3: PUT Update Post - With New Images")
    
    update_data = {
        "id": post_id,
        "title": "Updated Test Post with New Images",
        "images": [
            "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1559827260-dc66d52bef19?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1578662996442-48f60103fc96?auto=format&fit=crop&w=800&q=80",
            "https://images.unsplash.com/photo-1609501676725-7186f932a4de?auto=format&fit=crop&w=800&q=80"
        ]
    }
    
    try:
        response = requests.put(
            BLOG_API_URL,
            json=update_data,
            headers={'Content-Type': 'application/json'}
        )
        
        print(f"📤 Updating post {post_id} with {len(update_data['images'])} new images")
        
        if response.status_code == 200:
            data = response.json()
            updated_post = data.get('post', {})
            
            print(f"✅ Post updated successfully")
            print(f"   - New Title: {updated_post.get('title')}")
            print(f"   - Updated Slug: {updated_post.get('slug')}")
            
            # Check if images were updated
            if 'images' in updated_post:
                images = updated_post['images']
                if isinstance(images, list):
                    print(f"   ✅ Images array updated with {len(images)} images")
                    for i, img in enumerate(images):
                        print(f"      - Image {i+1}: {img[:60]}...")
                    print_result(True, "Post updated with new images successfully")
                    return True, updated_post
                else:
                    print_result(False, f"Images field updated but not as array: {type(images)}")
                    return False, updated_post
            else:
                print_result(False, "Images field not found in updated post")
                return False, updated_post
        else:
            print_result(False, f"Failed to update post. Status: {response.status_code}")
            try:
                error_data = response.json()
                print(f"   Error: {error_data}")
            except:
                print(f"   Response: {response.text}")
            return False, None
            
    except Exception as e:
        print_result(False, f"Error updating post: {str(e)}")
        return False, None

def test_get_single_post_with_images(post_id):
    """Test GET single post to verify images field is retrieved"""
    print_test_header("TEST 4: GET Single Post - Verify Images Retrieval")
    
    try:
        response = requests.get(f"{BLOG_API_URL}?id={post_id}")
        
        if response.status_code == 200:
            data = response.json()
            post = data.get('post', {})
            
            print(f"✅ Retrieved post: {post.get('title')}")
            
            # Check both featuredImage and images fields
            featured_image = post.get('featuredImage')
            images = post.get('images')
            
            print(f"   - Featured Image: {featured_image[:60] if featured_image else 'None'}...")
            
            if images:
                if isinstance(images, list):
                    print(f"   ✅ Images array with {len(images)} images:")
                    for i, img in enumerate(images):
                        print(f"      - Image {i+1}: {img[:60]}...")
                    print_result(True, "Single post retrieved with images array successfully")
                    return True, post
                else:
                    print_result(False, f"Images field exists but not as array: {type(images)}")
                    return False, post
            else:
                print_result(False, "Images field not found in retrieved post")
                return False, post
        else:
            print_result(False, f"Failed to get single post. Status: {response.status_code}")
            return False, None
            
    except Exception as e:
        print_result(False, f"Error getting single post: {str(e)}")
        return False, None

def test_data_structure_validation():
    """Test that both featuredImage and images fields coexist properly"""
    print_test_header("TEST 5: Data Structure Validation - featuredImage + images")
    
    try:
        # Get all posts to check data structure
        response = requests.get(BLOG_API_URL)
        
        if response.status_code == 200:
            data = response.json()
            posts = data.get('posts', [])
            
            structure_valid = True
            posts_checked = 0
            
            for post in posts[:5]:  # Check first 5 posts
                posts_checked += 1
                title = post.get('title', 'Unknown')[:40]
                
                has_featured = 'featuredImage' in post
                has_images = 'images' in post
                images_is_array = isinstance(post.get('images'), list) if has_images else False
                
                print(f"\n📝 {title}...")
                print(f"   - featuredImage: {'✅' if has_featured else '❌'}")
                print(f"   - images array: {'✅' if has_images and images_is_array else '❌'}")
                
                if not (has_featured and has_images and images_is_array):
                    structure_valid = False
            
            print(f"\n📊 Checked {posts_checked} posts")
            
            if structure_valid:
                print_result(True, "All posts have proper data structure (featuredImage + images array)")
            else:
                print_result(False, "Some posts missing proper data structure")
                
            return structure_valid
        else:
            print_result(False, f"Failed to get posts for validation. Status: {response.status_code}")
            return False
            
    except Exception as e:
        print_result(False, f"Error validating data structure: {str(e)}")
        return False

def cleanup_test_post(post_id):
    """Clean up test post after testing"""
    print_test_header("CLEANUP: Removing Test Post")
    
    try:
        response = requests.delete(f"{BLOG_API_URL}?id={post_id}")
        
        if response.status_code == 200:
            print_result(True, f"Test post {post_id} cleaned up successfully")
        else:
            print_result(False, f"Failed to cleanup test post. Status: {response.status_code}")
            
    except Exception as e:
        print_result(False, f"Error cleaning up test post: {str(e)}")

def main():
    """Run all blog API tests with images field"""
    print("🚀 STARTING BLOG API TESTING WITH IMAGES FIELD")
    print(f"🌐 Testing against: {BASE_URL}")
    print(f"📡 Blog API endpoint: {BLOG_API_URL}")
    
    test_results = []
    created_post_id = None
    
    # Test 1: Get all posts and check for images field
    success, _ = test_get_all_posts()
    test_results.append(("GET all posts - verify images field", success))
    
    # Test 2: Create post with images array
    success, created_post = test_create_post_with_images()
    test_results.append(("POST create post with images array", success))
    if success and created_post:
        created_post_id = created_post.get('id')
    
    # Test 3: Update post with new images (if creation succeeded)
    if created_post_id:
        success, _ = test_update_post_with_images(created_post_id)
        test_results.append(("PUT update post with new images", success))
        
        # Test 4: Get single post to verify images retrieval
        success, _ = test_get_single_post_with_images(created_post_id)
        test_results.append(("GET single post - verify images retrieval", success))
    else:
        test_results.append(("PUT update post with new images", False))
        test_results.append(("GET single post - verify images retrieval", False))
    
    # Test 5: Data structure validation
    success = test_data_structure_validation()
    test_results.append(("Data structure validation (featuredImage + images)", success))
    
    # Cleanup
    if created_post_id:
        cleanup_test_post(created_post_id)
    
    # Final Results Summary
    print(f"\n{'='*60}")
    print("📊 FINAL TEST RESULTS SUMMARY")
    print(f"{'='*60}")
    
    passed = 0
    total = len(test_results)
    
    for test_name, success in test_results:
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if success:
            passed += 1
    
    print(f"\n🎯 OVERALL RESULT: {passed}/{total} tests passed")
    
    if passed == total:
        print("🎉 ALL TESTS PASSED! Blog API with images field is working correctly.")
    else:
        print("⚠️ SOME TESTS FAILED. Blog API needs attention for images field support.")
    
    return passed == total

if __name__ == "__main__":
    main()
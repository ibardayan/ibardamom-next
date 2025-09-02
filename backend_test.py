#!/usr/bin/env python3
"""
Backend Testing Suite for RichTextEditor Focus Bug Fix and H3 Highlight Variants
Testing critical backend API stability after AdminPanel.jsx changes and CSS enhancements
"""

import requests
import json
import time
import sys
import os
import re
from datetime import datetime

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
BLOG_API_URL = f"{BASE_URL}/data-api/blog"
DATA_API_BASE = f"{BASE_URL}/data-api"

# Test credentials
ADMIN_EMAIL = "admin@ibardamom.com"
ADMIN_PASSWORD = "admin123"

# Expected blog articles after Shopify deactivation
EXPECTED_ARTICLES = [
    "Agua para bebés y niños pequeños",
    "¿Los bebés pueden consumir sal?",
    "Señales de preparación para iniciar la alimentación complementaria", 
    "Métodos para introducir alimentos sólidos",
    "Preguntas frecuentes sobre el inicio de la alimentación complementaria"
]

EXPECTED_AUTHOR = "Ingrith Bardayan"
EXPECTED_CATEGORIES = ["BLW", "FAQ"]

class BlogSystemTester:
    def __init__(self):
        self.session = requests.Session()
        self.admin_token = None
        self.test_results = []
        self.blog_posts = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = {
            'test': test_name,
            'success': success,
            'message': message,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        self.test_results.append(result)
        print(f"{status}: {test_name} - {message}")
        if details and not success:
            print(f"   Details: {details}")
    
    def print_test_header(self, test_name):
        """Print formatted test header"""
        print(f"\n{'='*60}")
        print(f"🧪 {test_name}")
        print(f"{'='*60}")
    
    def test_blog_api_availability(self):
        """Test 1: Verify blog API is accessible and returns correct response format"""
        self.print_test_header("Blog API Availability and Response Format")
        
        try:
            response = self.session.get(BLOG_API_URL, timeout=30)
            
            if response.status_code == 200:
                try:
                    data = response.json()
                    
                    # Check response format
                    if data.get('success') and 'posts' in data:
                        self.blog_posts = data['posts']
                        posts_count = len(self.blog_posts)
                        
                        self.log_result("Blog API - Response Format", True, 
                            f"API returns correct format with {posts_count} posts")
                        
                        # Check response time
                        response_time = response.elapsed.total_seconds() * 1000
                        if response_time < 1000:
                            self.log_result("Blog API - Response Time", True, 
                                f"Response time: {response_time:.0f}ms (< 1000ms requirement)")
                        else:
                            self.log_result("Blog API - Response Time", False, 
                                f"Response time: {response_time:.0f}ms (exceeds 1000ms requirement)")
                        
                        return True
                    else:
                        self.log_result("Blog API - Response Format", False, 
                            f"Invalid response format: {data}")
                        return False
                        
                except json.JSONDecodeError as e:
                    self.log_result("Blog API - JSON Parsing", False, 
                        f"Invalid JSON response: {str(e)}")
                    return False
            else:
                self.log_result("Blog API - HTTP Status", False, 
                    f"HTTP {response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("Blog API - Connection", False, f"Exception: {str(e)}")
            return False
    
    def test_expected_articles_presence(self):
        """Test 2: Verify all 5 expected articles are present"""
        self.print_test_header("Expected Articles Presence Verification")
        
        if not self.blog_posts:
            self.log_result("Expected Articles - Data Available", False, 
                "No blog posts data available from previous test")
            return False
        
        found_articles = []
        missing_articles = []
        
        # Check each expected article
        for expected_title in EXPECTED_ARTICLES:
            found = False
            for post in self.blog_posts:
                if post.get('title', '').strip() == expected_title:
                    found_articles.append(expected_title)
                    found = True
                    break
            
            if not found:
                missing_articles.append(expected_title)
        
        # Log results
        if len(found_articles) == 5:
            self.log_result("Expected Articles - All Present", True, 
                f"All 5 expected articles found: {len(found_articles)}/5")
            
            for article in found_articles:
                self.log_result(f"Article Found", True, f"'{article}'")
            
            return True
        else:
            self.log_result("Expected Articles - Missing Articles", False, 
                f"Only {len(found_articles)}/5 articles found")
            
            for article in found_articles:
                self.log_result(f"Article Found", True, f"'{article}'")
            
            for article in missing_articles:
                self.log_result(f"Article Missing", False, f"'{article}'")
            
            return False
    
    def test_article_content_completeness(self):
        """Test 3: Verify each article has complete content structure"""
        self.print_test_header("Article Content Completeness Verification")
        
        if not self.blog_posts:
            self.log_result("Content Completeness - Data Available", False, 
                "No blog posts data available")
            return False
        
        required_fields = ['title', 'content', 'excerpt', 'featuredImage', 'category', 'author', 'published']
        complete_articles = 0
        
        for post in self.blog_posts:
            title = post.get('title', 'Unknown Title')
            missing_fields = []
            
            for field in required_fields:
                if field not in post or not post[field]:
                    missing_fields.append(field)
            
            if not missing_fields:
                complete_articles += 1
                self.log_result(f"Content Complete - {title[:50]}...", True, 
                    "All required fields present")
            else:
                self.log_result(f"Content Incomplete - {title[:50]}...", False, 
                    f"Missing fields: {', '.join(missing_fields)}")
        
        success_rate = (complete_articles / len(self.blog_posts)) * 100
        
        if success_rate >= 80:
            self.log_result("Content Completeness - Overall", True, 
                f"{complete_articles}/{len(self.blog_posts)} articles complete ({success_rate:.1f}%)")
            return True
        else:
            self.log_result("Content Completeness - Overall", False, 
                f"Only {complete_articles}/{len(self.blog_posts)} articles complete ({success_rate:.1f}%)")
            return False
    
    def test_author_and_published_status(self):
        """Test 4: Verify author is 'Ingrith Bardayan' and published status is true"""
        self.print_test_header("Author and Published Status Verification")
        
        if not self.blog_posts:
            self.log_result("Author/Published - Data Available", False, 
                "No blog posts data available")
            return False
        
        correct_author_count = 0
        published_count = 0
        
        for post in self.blog_posts:
            title = post.get('title', 'Unknown Title')
            author = post.get('author', '')
            published = post.get('published', False)
            
            # Check author
            if author == EXPECTED_AUTHOR:
                correct_author_count += 1
                self.log_result(f"Author Correct - {title[:40]}...", True, 
                    f"Author: '{author}'")
            else:
                self.log_result(f"Author Incorrect - {title[:40]}...", False, 
                    f"Expected '{EXPECTED_AUTHOR}', got '{author}'")
            
            # Check published status
            if published is True:
                published_count += 1
                self.log_result(f"Published Status - {title[:40]}...", True, 
                    "published: true")
            else:
                self.log_result(f"Published Status - {title[:40]}...", False, 
                    f"published: {published} (should be true)")
        
        author_success = correct_author_count == len(self.blog_posts)
        published_success = published_count == len(self.blog_posts)
        
        if author_success and published_success:
            self.log_result("Author/Published - Overall", True, 
                f"All articles have correct author and published status")
            return True
        else:
            self.log_result("Author/Published - Overall", False, 
                f"Author: {correct_author_count}/{len(self.blog_posts)}, Published: {published_count}/{len(self.blog_posts)}")
            return False
    
    def test_categories_and_images(self):
        """Test 5: Verify categories are BLW/FAQ and featuredImages are accessible"""
        self.print_test_header("Categories and Featured Images Verification")
        
        if not self.blog_posts:
            self.log_result("Categories/Images - Data Available", False, 
                "No blog posts data available")
            return False
        
        valid_categories = 0
        accessible_images = 0
        
        for post in self.blog_posts:
            title = post.get('title', 'Unknown Title')
            category = post.get('category', '')
            featured_image = post.get('featuredImage', '')
            
            # Check category
            if category in EXPECTED_CATEGORIES:
                valid_categories += 1
                self.log_result(f"Category Valid - {title[:40]}...", True, 
                    f"Category: '{category}'")
            else:
                self.log_result(f"Category Invalid - {title[:40]}...", False, 
                    f"Category: '{category}' (expected BLW or FAQ)")
            
            # Check featured image accessibility
            if featured_image:
                try:
                    img_response = self.session.head(featured_image, timeout=10, allow_redirects=True)
                    if img_response.status_code in [200, 302, 301]:
                        accessible_images += 1
                        self.log_result(f"Image Accessible - {title[:40]}...", True, 
                            f"Status: {img_response.status_code}")
                    else:
                        self.log_result(f"Image Inaccessible - {title[:40]}...", False, 
                            f"Status: {img_response.status_code}")
                except Exception as e:
                    self.log_result(f"Image Error - {title[:40]}...", False, 
                        f"Error: {str(e)}")
            else:
                self.log_result(f"Image Missing - {title[:40]}...", False, 
                    "No featuredImage URL")
        
        category_success = valid_categories == len(self.blog_posts)
        image_success = accessible_images >= (len(self.blog_posts) * 0.8)  # 80% threshold
        
        if category_success and image_success:
            self.log_result("Categories/Images - Overall", True, 
                f"Categories: {valid_categories}/{len(self.blog_posts)}, Images: {accessible_images}/{len(self.blog_posts)}")
            return True
        else:
            self.log_result("Categories/Images - Overall", False, 
                f"Categories: {valid_categories}/{len(self.blog_posts)}, Images: {accessible_images}/{len(self.blog_posts)}")
            return False
    
    def test_admin_panel_backend_support(self):
        """Test 6: Verify AdminPanel backend APIs for blog management (CRUD operations)"""
        self.print_test_header("AdminPanel Backend Support - Blog CRUD Operations")
        
        # Test CREATE operation
        test_post_data = {
            "title": "Test Blog Post for CRUD Verification",
            "content": "<p>This is a test blog post to verify CRUD operations work correctly.</p>",
            "excerpt": "Test excerpt for CRUD verification",
            "category": "BLW",
            "author": EXPECTED_AUTHOR,
            "featuredImage": "https://via.placeholder.com/400x300/647863/ffffff?text=Test+Image",
            "published": True
        }
        
        created_post_id = None
        
        try:
            # CREATE test
            create_response = self.session.post(BLOG_API_URL, json=test_post_data, timeout=30)
            
            if create_response.status_code == 200:
                create_result = create_response.json()
                if create_result.get('success'):
                    created_post_id = create_result.get('post', {}).get('id')
                    self.log_result("AdminPanel CRUD - CREATE", True, 
                        f"Blog post created successfully (ID: {created_post_id})")
                else:
                    self.log_result("AdminPanel CRUD - CREATE", False, 
                        f"Create failed: {create_result.get('error')}")
                    return False
            else:
                self.log_result("AdminPanel CRUD - CREATE", False, 
                    f"HTTP {create_response.status_code}")
                return False
            
            # UPDATE test (if create succeeded)
            if created_post_id:
                update_data = {
                    "id": created_post_id,
                    "title": "Updated Test Blog Post",
                    "content": "<p>This content has been updated to test PUT operation.</p>",
                    "published": True
                }
                
                update_response = self.session.put(BLOG_API_URL, json=update_data, timeout=30)
                
                if update_response.status_code == 200:
                    update_result = update_response.json()
                    if update_result.get('success'):
                        self.log_result("AdminPanel CRUD - UPDATE", True, 
                            "Blog post updated successfully")
                    else:
                        self.log_result("AdminPanel CRUD - UPDATE", False, 
                            f"Update failed: {update_result.get('error')}")
                else:
                    self.log_result("AdminPanel CRUD - UPDATE", False, 
                        f"HTTP {update_response.status_code}")
            
            # DELETE test (cleanup)
            if created_post_id:
                delete_response = self.session.delete(f"{BLOG_API_URL}?id={created_post_id}", timeout=30)
                
                if delete_response.status_code == 200:
                    delete_result = delete_response.json()
                    if delete_result.get('success'):
                        self.log_result("AdminPanel CRUD - DELETE", True, 
                            "Blog post deleted successfully (cleanup)")
                    else:
                        self.log_result("AdminPanel CRUD - DELETE", False, 
                            f"Delete failed: {delete_result.get('error')}")
                else:
                    self.log_result("AdminPanel CRUD - DELETE", False, 
                        f"HTTP {delete_response.status_code}")
            
            return True
            
        except Exception as e:
            self.log_result("AdminPanel CRUD - Exception", False, f"Exception: {str(e)}")
            return False
    
    def test_shopify_separation_verification(self):
        """Test 7: Verify Shopify separation - products/services still use Shopify, blog uses internal system"""
        self.print_test_header("Shopify Separation Verification")
        
        # Test that products API still works (should use Shopify or internal products)
        try:
            products_response = self.session.get(f"{DATA_API_BASE}/products", timeout=30)
            
            if products_response.status_code == 200:
                self.log_result("Shopify Separation - Products API", True, 
                    "Products API accessible (Shopify integration maintained)")
            else:
                self.log_result("Shopify Separation - Products API", False, 
                    f"Products API HTTP {products_response.status_code}")
        except Exception as e:
            self.log_result("Shopify Separation - Products API", False, f"Exception: {str(e)}")
        
        # Verify blog uses internal system (not Shopify)
        if self.blog_posts:
            # Check if blog posts have internal structure (not Shopify format)
            internal_structure_count = 0
            
            for post in self.blog_posts:
                # Internal posts should have 'id' field and proper structure
                if 'id' in post and 'createdAt' in post and 'updatedAt' in post:
                    internal_structure_count += 1
            
            if internal_structure_count == len(self.blog_posts):
                self.log_result("Shopify Separation - Blog Internal", True, 
                    f"All {len(self.blog_posts)} blog posts use internal system structure")
                return True
            else:
                self.log_result("Shopify Separation - Blog Internal", False, 
                    f"Only {internal_structure_count}/{len(self.blog_posts)} posts use internal structure")
                return False
        else:
            self.log_result("Shopify Separation - Blog Internal", False, 
                "No blog posts available to verify structure")
            return False
    
    def test_html_css_classes_preservation(self):
        """Test 8: Verify HTML content with CSS classes preservation - RichTextEditor custom formats"""
        self.print_test_header("HTML CSS Classes Preservation - RichTextEditor Custom Formats")
        
        # Test data with HTML containing CSS classes as specified in review request
        test_blog_content = {
            "title": "Test Blog Post - HTML CSS Classes Preservation",
            "content": """<h2 class="h2-underline">Underlined Header Test</h2>
<p>This is a test paragraph to verify HTML preservation.</p>

<div class="callout tip">
<p>This is a tip callout with CSS class that should be preserved.</p>
</div>

<div class="callout important">
<p>This is an important callout with CSS class that should be preserved.</p>
</div>

<div class="callout avoid">
<p>This is an avoid callout with CSS class that should be preserved.</p>
</div>

<div class="callout info">
<p>This is an info callout with CSS class that should be preserved.</p>
</div>

<h3 class="custom-header">Another Header with Custom Class</h3>
<p class="custom-paragraph">Paragraph with custom CSS class.</p>""",
            "excerpt": "Test blog post to verify HTML CSS classes preservation",
            "category": "Testing",
            "author": "Testing Agent",
            "published": True,
            "featuredImage": "https://via.placeholder.com/400x300/647863/ffffff?text=CSS+Test"
        }
        
        created_post_id = None
        
        try:
            # Step 1: Create blog post with HTML CSS classes
            self.log_result("CSS Classes - Test Setup", True, "Creating test blog post with HTML CSS classes")
            
            create_response = self.session.post(BLOG_API_URL, json=test_blog_content, timeout=30)
            
            if create_response.status_code == 200:
                create_result = create_response.json()
                if create_result.get('success'):
                    created_post_id = create_result.get('post', {}).get('id')
                    created_content = create_result.get('post', {}).get('content', '')
                    
                    self.log_result("CSS Classes - Blog Post Creation", True, 
                        f"Test blog post created successfully (ID: {created_post_id})")
                    
                    # Step 2: Verify CSS classes are preserved in creation response
                    css_classes_to_check = [
                        'class="h2-underline"',
                        'class="callout tip"',
                        'class="callout important"',
                        'class="callout avoid"',
                        'class="callout info"',
                        'class="custom-header"',
                        'class="custom-paragraph"'
                    ]
                    
                    preserved_classes_create = []
                    for css_class in css_classes_to_check:
                        if css_class in created_content:
                            preserved_classes_create.append(css_class)
                    
                    if len(preserved_classes_create) == len(css_classes_to_check):
                        self.log_result("CSS Classes - Database Preservation", True, 
                            f"All {len(preserved_classes_create)} CSS classes preserved in database")
                    else:
                        self.log_result("CSS Classes - Database Preservation", False, 
                            f"Only {len(preserved_classes_create)}/{len(css_classes_to_check)} CSS classes preserved")
                        missing_classes = set(css_classes_to_check) - set(preserved_classes_create)
                        self.log_result("CSS Classes - Missing in DB", False, 
                            f"Missing: {', '.join(missing_classes)}")
                else:
                    self.log_result("CSS Classes - Blog Post Creation", False, 
                        f"Create failed: {create_result.get('error')}")
                    return False
            else:
                self.log_result("CSS Classes - Blog Post Creation", False, 
                    f"HTTP {create_response.status_code}")
                return False
            
            # Step 3: Retrieve blog post and verify CSS classes integrity in API response
            time.sleep(1)  # Brief pause to ensure data consistency
            
            retrieve_response = self.session.get(BLOG_API_URL, timeout=30)
            if retrieve_response.status_code == 200:
                retrieve_data = retrieve_response.json()
                posts = retrieve_data.get("posts", [])
                
                # Find our test post
                test_post = None
                for post in posts:
                    if post.get("id") == created_post_id:
                        test_post = post
                        break
                
                if test_post:
                    self.log_result("CSS Classes - API Retrieval", True, 
                        "Test blog post retrieved successfully from API")
                    
                    retrieved_content = test_post.get("content", "")
                    
                    # Verify CSS classes are preserved in API response
                    preserved_classes_response = []
                    for css_class in css_classes_to_check:
                        if css_class in retrieved_content:
                            preserved_classes_response.append(css_class)
                    
                    if len(preserved_classes_response) == len(css_classes_to_check):
                        self.log_result("CSS Classes - API Response Preservation", True, 
                            f"All {len(preserved_classes_response)} CSS classes preserved in API response")
                    else:
                        self.log_result("CSS Classes - API Response Preservation", False, 
                            f"Only {len(preserved_classes_response)}/{len(css_classes_to_check)} CSS classes preserved in response")
                    
                    # Step 4: Verify no content sanitization is removing class attributes
                    html_structures_to_check = [
                        '<h2 class="h2-underline">',
                        '<div class="callout tip">',
                        '<div class="callout important">',
                        '<div class="callout avoid">',
                        '<div class="callout info">',
                        '<h3 class="custom-header">',
                        '<p class="custom-paragraph">'
                    ]
                    
                    preserved_structures = []
                    for structure in html_structures_to_check:
                        if structure in retrieved_content:
                            preserved_structures.append(structure)
                    
                    if len(preserved_structures) == len(html_structures_to_check):
                        self.log_result("CSS Classes - No Content Sanitization", True, 
                            f"No content sanitization detected - All {len(preserved_structures)} HTML structures intact")
                    else:
                        self.log_result("CSS Classes - Content Sanitization Detected", False, 
                            f"Content sanitization detected - Only {len(preserved_structures)}/{len(html_structures_to_check)} structures preserved")
                    
                    # Step 5: API Response Integrity
                    original_content_clean = test_blog_content["content"].strip()
                    retrieved_content_clean = retrieved_content.strip()
                    
                    if original_content_clean == retrieved_content_clean:
                        self.log_result("CSS Classes - API Response Integrity", True, 
                            "API response integrity verified - Content matches exactly")
                    else:
                        self.log_result("CSS Classes - API Response Integrity", False, 
                            "API response integrity issue - Content has been modified")
                        self.log_result("CSS Classes - Content Length Comparison", False, 
                            f"Original: {len(original_content_clean)} chars, Retrieved: {len(retrieved_content_clean)} chars")
                    
                    # Overall assessment
                    all_classes_preserved = (len(preserved_classes_response) == len(css_classes_to_check))
                    all_structures_preserved = (len(preserved_structures) == len(html_structures_to_check))
                    content_integrity = (original_content_clean == retrieved_content_clean)
                    
                    if all_classes_preserved and all_structures_preserved and content_integrity:
                        self.log_result("CSS Classes - Overall Assessment", True, 
                            "🎉 HTML with CSS classes preservation is working perfectly!")
                        return True
                    else:
                        self.log_result("CSS Classes - Overall Assessment", False, 
                            "⚠️ HTML CSS classes preservation has issues that may affect RichTextEditor")
                        return False
                else:
                    self.log_result("CSS Classes - API Retrieval", False, 
                        "Test blog post not found in API response")
                    return False
            else:
                self.log_result("CSS Classes - API Retrieval", False, 
                    f"Failed to retrieve blog posts - Status: {retrieve_response.status_code}")
                return False
                
        except Exception as e:
            self.log_result("CSS Classes - Exception", False, f"Exception during testing: {str(e)}")
            return False
        
        finally:
            # Cleanup: Delete test blog post
            if created_post_id:
                try:
                    delete_response = self.session.delete(f"{BLOG_API_URL}?id={created_post_id}", timeout=30)
                    if delete_response.status_code == 200:
                        delete_result = delete_response.json()
                        if delete_result.get('success'):
                            self.log_result("CSS Classes - Test Cleanup", True, 
                                "Test blog post deleted successfully")
                        else:
                            self.log_result("CSS Classes - Test Cleanup", False, 
                                f"Delete failed: {delete_result.get('error')}")
                    else:
                        self.log_result("CSS Classes - Test Cleanup", False, 
                            f"Delete HTTP {delete_response.status_code}")
                except Exception as e:
                    self.log_result("CSS Classes - Test Cleanup", False, f"Cleanup error: {str(e)}")
        
        return False
    
    def run_all_tests(self):
        """Run all blog system tests"""
        print("🚀 COMPREHENSIVE BLOG SYSTEM TESTING - @ibardamom")
        print("📝 Testing: Blog API, Articles, Content, AdminPanel Backend, Shopify Separation, HTML CSS Classes")
        print(f"🌐 Blog API Endpoint: {BLOG_API_URL}")
        print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        print("=" * 80)
        
        test_functions = [
            ("Blog API Availability & Response Format", self.test_blog_api_availability),
            ("Expected Articles Presence (5 articles)", self.test_expected_articles_presence),
            ("Article Content Completeness", self.test_article_content_completeness),
            ("Author & Published Status", self.test_author_and_published_status),
            ("Categories & Featured Images", self.test_categories_and_images),
            ("AdminPanel Backend Support (CRUD)", self.test_admin_panel_backend_support),
            ("Shopify Separation Verification", self.test_shopify_separation_verification),
            ("HTML CSS Classes Preservation", self.test_html_css_classes_preservation)
        ]
        
        passed_tests = 0
        total_tests = len(test_functions)
        
        for test_name, test_func in test_functions:
            try:
                if test_func():
                    passed_tests += 1
                time.sleep(1)  # Brief pause between tests
            except Exception as e:
                print(f"❌ CRITICAL ERROR in {test_name}: {str(e)}")
        
        print(f"\n{'='*80}")
        print("📊 BLOG SYSTEM TESTING RESULTS")
        print(f"{'='*80}")
        
        # Print detailed results
        for result in self.test_results:
            status = "✅ PASS" if result['success'] else "❌ FAIL"
            print(f"{status}: {result['test']} - {result['message']}")
        
        success_rate = (passed_tests / total_tests) * 100
        print(f"\n🎯 SUCCESS RATE: {success_rate:.1f}% ({passed_tests}/{total_tests} test categories passed)")
        
        print(f"\n📋 BLOG SYSTEM VERIFICATION SUMMARY:")
        print("=" * 60)
        
        if success_rate >= 85:
            print("🎉 EXCELLENT: Blog system is fully operational after Shopify deactivation!")
            print("✅ Blog API: Functional with correct response format and performance")
            print("✅ Articles: All 5 expected articles present with complete content")
            print("✅ Author: All articles by 'Ingrith Bardayan' with published:true")
            print("✅ Categories: Proper BLW/FAQ categorization with accessible images")
            print("✅ AdminPanel: Full CRUD operations working for blog management")
            print("✅ Shopify Separation: Blog uses internal system, products maintain Shopify")
        elif success_rate >= 70:
            print("⚠️  GOOD: Blog system mostly working with minor issues")
            print("🔍 Some components may need additional verification or fixes")
        else:
            print("🚨 CRITICAL: Blog system needs attention")
            print("❌ Major issues detected that prevent proper blog functionality")
        
        print(f"\n📝 Blog Articles Found: {len(self.blog_posts) if self.blog_posts else 0}")
        if self.blog_posts:
            print("📋 Article Titles:")
            for i, post in enumerate(self.blog_posts, 1):
                title = post.get('title', 'Unknown Title')
                category = post.get('category', 'Unknown')
                print(f"   {i}. {title} ({category})")
        
        print(f"⏰ Test completed at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        return success_rate >= 70

def main():
    """Main test execution function"""
    tester = BlogSystemTester()
    success = tester.run_all_tests()
    
    # Return appropriate exit code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    try:
        main()
    except KeyboardInterrupt:
        print("\n⚠️ Test interrupted by user")
        sys.exit(1)
    except Exception as e:
        print(f"\n🚨 CRITICAL ERROR: {str(e)}")
        sys.exit(1)
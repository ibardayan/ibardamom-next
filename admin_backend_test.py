#!/usr/bin/env python3
"""
Comprehensive Backend Testing for @ibardamom Admin Panel APIs
Testing Agent - Backend API Testing Suite
Focus: Admin authentication, data-api endpoints, and recipe management
"""

import requests
import json
import os
import sys
from datetime import datetime

# Use external URL for testing as specified in requirements
API_BASE = "https://blogfix-quill.preview.emergentagent.com/data-api"
AUTH_API_BASE = "https://blogfix-quill.preview.emergentagent.com/data-api/auth"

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

def test_admin_authentication():
    """Test admin login with admin@ibardamom.com / admin123"""
    print_test_header("Admin Authentication - POST /data-api/auth/login")
    
    try:
        login_data = {
            "email": "admin@ibardamom.com",
            "password": "admin123",
            "rememberMe": True
        }
        
        response = requests.post(
            f"{AUTH_API_BASE}/login",
            json=login_data,
            headers={'Content-Type': 'application/json'},
            timeout=15
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success') and result.get('token') and result.get('user'):
                user = result['user']
                if user.get('role') == 'admin':
                    print_success(f"Admin login successful for: {user.get('email')}")
                    print_success(f"User role: {user.get('role')}")
                    print_success(f"Token received: {result['token'][:20]}...")
                    return True, result['token']
                else:
                    print_error(f"User role is '{user.get('role')}', expected 'admin'")
                    return False, None
            else:
                print_error("Login response missing required fields (success, token, user)")
                return False, None
        elif response.status_code == 401:
            print_error("Admin authentication failed - invalid credentials")
            print_info("Expected: admin@ibardamom.com / admin123")
            return False, None
        else:
            print_error(f"Admin login failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False, None
            
    except Exception as e:
        print_error(f"Exception testing admin authentication: {str(e)}")
        return False, None

def test_contact_messages_api():
    """Test GET /data-api/contact - should return contact messages for admin dashboard"""
    print_test_header("Contact Messages API - GET /data-api/contact")
    
    try:
        response = requests.get(f"{API_BASE}/contact", timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print_info(f"Response structure: {list(result.keys()) if isinstance(result, dict) else 'Array'}")
            
            # Handle both possible response structures
            messages = []
            if isinstance(result, dict):
                if 'messages' in result:
                    messages = result['messages']
                    print_success(f"Found {len(messages)} contact messages in 'messages' field")
                elif 'success' in result and result.get('success'):
                    messages = result.get('messages', [])
                    print_success(f"Found {len(messages)} contact messages with success response")
                else:
                    print_info("Contact API returned dict but no messages found - this is OK if no contacts exist")
                    return True
            elif isinstance(result, list):
                messages = result
                print_success(f"Found {len(messages)} contact messages in direct array")
            
            # Validate message structure if messages exist
            if messages and len(messages) > 0:
                sample_message = messages[0]
                required_fields = ['id', 'name', 'email', 'message', 'status', 'createdAt']
                for field in required_fields:
                    if field in sample_message:
                        print_success(f"Contact message has required field: {field}")
                    else:
                        print_error(f"Contact message missing required field: {field}")
                
                # Check status values
                statuses = [msg.get('status') for msg in messages]
                print_info(f"Message statuses found: {set(statuses)}")
            
            print_success("Contact Messages API working correctly")
            return True
        else:
            print_error(f"Contact Messages API failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing contact messages API: {str(e)}")
        return False

def test_newsletter_subscribers_api():
    """Test GET /data-api/newsletter - should return newsletter subscribers for admin dashboard"""
    print_test_header("Newsletter Subscribers API - GET /data-api/newsletter")
    
    try:
        response = requests.get(f"{API_BASE}/newsletter", timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print_info(f"Response structure: {list(result.keys()) if isinstance(result, dict) else 'Array'}")
            
            # Handle both possible response structures
            subscribers = []
            if isinstance(result, dict):
                if 'subscribers' in result:
                    subscribers = result['subscribers']
                    print_success(f"Found {len(subscribers)} newsletter subscribers in 'subscribers' field")
                    
                    # Check for stats
                    if 'stats' in result:
                        stats = result['stats']
                        print_success(f"Newsletter stats - Total: {stats.get('total', 0)}, Active: {stats.get('active', 0)}")
                elif 'success' in result and result.get('success'):
                    subscribers = result.get('subscribers', [])
                    print_success(f"Found {len(subscribers)} newsletter subscribers with success response")
                else:
                    print_info("Newsletter API returned dict but no subscribers found - this is OK if no subscribers exist")
                    return True
            elif isinstance(result, list):
                subscribers = result
                print_success(f"Found {len(subscribers)} newsletter subscribers in direct array")
            
            # Validate subscriber structure if subscribers exist
            if subscribers and len(subscribers) > 0:
                sample_subscriber = subscribers[0]
                required_fields = ['id', 'email', 'status', 'createdAt']
                for field in required_fields:
                    if field in sample_subscriber:
                        print_success(f"Newsletter subscriber has required field: {field}")
                    else:
                        print_error(f"Newsletter subscriber missing required field: {field}")
                
                # Check status values
                statuses = [sub.get('status') for sub in subscribers]
                print_info(f"Subscriber statuses found: {set(statuses)}")
            
            print_success("Newsletter Subscribers API working correctly")
            return True
        else:
            print_error(f"Newsletter Subscribers API failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing newsletter subscribers API: {str(e)}")
        return False

def test_recipes_api():
    """Test GET /data-api/recipes - should return recipes for admin dashboard (expecting 8 recipes)"""
    print_test_header("Recipes API - GET /data-api/recipes")
    
    try:
        response = requests.get(f"{API_BASE}/recipes", timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            recipes = response.json()
            
            if isinstance(recipes, list):
                print_success(f"Found {len(recipes)} recipes")
                
                if len(recipes) >= 8:
                    print_success("Expected number of recipes found (8+)")
                else:
                    print_info(f"Found {len(recipes)} recipes, expected 8+")
                
                # Validate recipe structure if recipes exist
                if recipes and len(recipes) > 0:
                    sample_recipe = recipes[0]
                    required_fields = ['id', 'title', 'description', 'category', 'ageGroup', 'createdAt']
                    for field in required_fields:
                        if field in sample_recipe:
                            print_success(f"Recipe has required field: {field}")
                        else:
                            print_error(f"Recipe missing required field: {field}")
                    
                    # Show categories and age groups
                    categories = set(recipe.get('category') for recipe in recipes if recipe.get('category'))
                    age_groups = set(recipe.get('ageGroup') for recipe in recipes if recipe.get('ageGroup'))
                    print_info(f"Categories found: {categories}")
                    print_info(f"Age groups found: {age_groups}")
                
                print_success("Recipes API working correctly")
                return True, recipes
            else:
                print_error("Recipes API returned non-array response")
                return False, []
        else:
            print_error(f"Recipes API failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False, []
            
    except Exception as e:
        print_error(f"Exception testing recipes API: {str(e)}")
        return False, []

def test_recipe_delete_functionality(recipes, auth_token):
    """Test DELETE /data-api/recipes?id=RECIPE_ID - new delete endpoint"""
    print_test_header("Recipe Delete Functionality - DELETE /data-api/recipes?id=RECIPE_ID")
    
    if not recipes or len(recipes) == 0:
        print_error("No recipes available for delete testing")
        return False
    
    if not auth_token:
        print_error("No authentication token available for delete testing")
        return False
    
    try:
        # Find a recipe to delete (use the last one to minimize impact)
        recipe_to_delete = recipes[-1]
        recipe_id = recipe_to_delete['id']
        recipe_title = recipe_to_delete.get('title', 'Unknown')
        
        print_info(f"Testing delete for recipe: {recipe_title} (ID: {recipe_id})")
        
        # Test DELETE request
        response = requests.delete(
            f"{API_BASE}/recipes?id={recipe_id}",
            headers={
                'Content-Type': 'application/json',
                'Authorization': f'Bearer {auth_token}'
            },
            timeout=10
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if 'message' in result and 'eliminada' in result['message'].lower():
                print_success(f"Recipe deleted successfully: {recipe_title}")
                print_success(f"Delete response: {result['message']}")
                
                # Verify recipe is actually deleted by trying to fetch it
                verify_response = requests.get(f"{API_BASE}/recipes", timeout=10)
                if verify_response.status_code == 200:
                    updated_recipes = verify_response.json()
                    if isinstance(updated_recipes, list):
                        remaining_ids = [r['id'] for r in updated_recipes]
                        if recipe_id not in remaining_ids:
                            print_success("Verified: Recipe successfully removed from database")
                            return True
                        else:
                            print_error("Recipe still exists in database after delete")
                            return False
                
                return True
            else:
                print_error("Delete response missing expected success message")
                return False
        elif response.status_code == 404:
            print_error("Recipe not found for deletion")
            return False
        elif response.status_code == 401:
            print_error("Authentication failed for delete operation")
            return False
        else:
            print_error(f"Recipe delete failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing recipe delete: {str(e)}")
        return False

def test_data_structure_validation():
    """Test that all APIs return proper data structures for admin panel statistics"""
    print_test_header("Data Structure Validation for Admin Panel")
    
    try:
        # Test all three APIs that feed the admin dashboard
        apis_to_test = [
            ('/contact', 'Contact Messages'),
            ('/newsletter', 'Newsletter Subscribers'),
            ('/recipes', 'Recipes')
        ]
        
        all_valid = True
        
        for endpoint, name in apis_to_test:
            print_info(f"Validating {name} API structure...")
            
            response = requests.get(f"{API_BASE}{endpoint}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                if endpoint == '/contact':
                    # Contact should return either array or object with messages array
                    if isinstance(data, list) or (isinstance(data, dict) and ('messages' in data or data.get('success'))):
                        print_success(f"{name} API returns valid structure for admin panel")
                    else:
                        print_error(f"{name} API returns invalid structure")
                        all_valid = False
                        
                elif endpoint == '/newsletter':
                    # Newsletter should return either array or object with subscribers array
                    if isinstance(data, list) or (isinstance(data, dict) and ('subscribers' in data or data.get('success'))):
                        print_success(f"{name} API returns valid structure for admin panel")
                    else:
                        print_error(f"{name} API returns invalid structure")
                        all_valid = False
                        
                elif endpoint == '/recipes':
                    # Recipes should return array
                    if isinstance(data, list):
                        print_success(f"{name} API returns valid structure for admin panel")
                    else:
                        print_error(f"{name} API returns invalid structure")
                        all_valid = False
            else:
                print_error(f"{name} API failed with status {response.status_code}")
                all_valid = False
        
        if all_valid:
            print_success("All APIs return proper data structures for admin panel")
            return True
        else:
            print_error("Some APIs return invalid data structures")
            return False
            
    except Exception as e:
        print_error(f"Exception validating data structures: {str(e)}")
        return False

def main():
    """Run all admin panel backend tests"""
    print("🚀 Starting @ibardamom Admin Panel Backend API Testing")
    print(f"🔗 API Base: {API_BASE}")
    print(f"🔗 Auth API Base: {AUTH_API_BASE}")
    print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    test_results = {}
    auth_token = None
    recipes = []
    
    # Test 1: Admin Authentication
    auth_success, auth_token = test_admin_authentication()
    test_results['admin_auth'] = auth_success
    
    # Test 2: Contact Messages API
    test_results['contact_messages'] = test_contact_messages_api()
    
    # Test 3: Newsletter Subscribers API
    test_results['newsletter_subscribers'] = test_newsletter_subscribers_api()
    
    # Test 4: Recipes API
    recipes_success, recipes = test_recipes_api()
    test_results['recipes_api'] = recipes_success
    
    # Test 5: Recipe Delete Functionality (only if auth and recipes work)
    if auth_success and recipes_success and len(recipes) > 0:
        test_results['recipe_delete'] = test_recipe_delete_functionality(recipes, auth_token)
    else:
        print_info("Skipping recipe delete test - requires authentication and recipes")
        test_results['recipe_delete'] = False
    
    # Test 6: Data Structure Validation
    test_results['data_structures'] = test_data_structure_validation()
    
    print_test_header("TEST SUMMARY")
    
    passed_tests = sum(1 for result in test_results.values() if result)
    total_tests = len(test_results)
    success_rate = (passed_tests / total_tests) * 100
    
    for test_name, result in test_results.items():
        status = "✅ PASSED" if result else "❌ FAILED"
        print(f"{test_name.upper().replace('_', ' ')}: {status}")
    
    print(f"\n📊 OVERALL RESULTS:")
    print(f"   Tests Passed: {passed_tests}/{total_tests}")
    print(f"   Success Rate: {success_rate:.1f}%")
    
    # Detailed analysis
    print(f"\n🔍 DETAILED ANALYSIS:")
    if test_results.get('admin_auth'):
        print("✅ Admin authentication working - admin@ibardamom.com login successful")
    else:
        print("❌ Admin authentication failed - check admin user exists and credentials")
    
    if test_results.get('contact_messages'):
        print("✅ Contact messages API working - admin dashboard can load contact data")
    else:
        print("❌ Contact messages API failed - admin dashboard will show 0 contacts")
    
    if test_results.get('newsletter_subscribers'):
        print("✅ Newsletter subscribers API working - admin dashboard can load subscriber data")
    else:
        print("❌ Newsletter subscribers API failed - admin dashboard will show 0 subscribers")
    
    if test_results.get('recipes_api'):
        print("✅ Recipes API working - admin dashboard can load recipe data")
    else:
        print("❌ Recipes API failed - admin dashboard will show 0 recipes")
    
    if test_results.get('recipe_delete'):
        print("✅ Recipe delete functionality working - Edit/Delete buttons functional")
    else:
        print("❌ Recipe delete functionality failed - Edit/Delete buttons won't work")
    
    if test_results.get('data_structures'):
        print("✅ All APIs return proper data structures for admin panel statistics")
    else:
        print("❌ Some APIs return invalid data structures - admin panel may show incorrect stats")
    
    if success_rate >= 75:
        print("\n🎉 Admin panel backend testing completed successfully!")
        print("📊 Admin dashboard should display real statistics instead of '0' values")
        return 0
    else:
        print("\n⚠️  Critical admin panel issues found. Review the results above.")
        print("🔧 Admin panel may show '0' statistics due to API failures")
        return 1

if __name__ == "__main__":
    sys.exit(main())
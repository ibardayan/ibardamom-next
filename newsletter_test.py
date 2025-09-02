#!/usr/bin/env python3
"""
Newsletter API Testing Suite
Testing Agent - Backend API Testing Suite
Focus: Comprehensive testing of Newsletter functionality and Admin Authentication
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
NEWSLETTER_API = f"{API_BASE}/newsletter"
AUTH_API = f"{API_BASE}/auth/login"

# Admin credentials for authentication
ADMIN_EMAIL = "admin@ibardamom.com"
ADMIN_PASSWORD = "admin123"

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
    """Test admin authentication with admin@ibardamom.com/admin123"""
    print_test_header("Admin Authentication")
    
    try:
        auth_data = {
            "email": ADMIN_EMAIL,
            "password": ADMIN_PASSWORD,
            "rememberMe": False
        }
        
        response = requests.post(
            AUTH_API,
            json=auth_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success') and 'token' in result and 'user' in result:
                user = result['user']
                print_success(f"Admin authentication successful")
                print_success(f"User email: {user.get('email')}")
                print_success(f"User role: {user.get('role')}")
                print_success(f"Token received: {result['token'][:20]}...")
                return result['token']  # Return token for other tests
            else:
                print_error("Authentication response missing required fields")
                return False
        else:
            print_error(f"Authentication failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing admin authentication: {str(e)}")
        return False

def test_newsletter_get_subscribers():
    """Test GET /data-api/newsletter - should return newsletter subscribers"""
    print_test_header("GET Newsletter Subscribers")
    
    try:
        response = requests.get(NEWSLETTER_API, timeout=10)
        print_info(f"Status Code: {response.status_code}")
        
        if response.status_code == 200:
            result = response.json()
            print_info(f"Response structure: {list(result.keys()) if isinstance(result, dict) else 'Not a dict'}")
            
            if result.get('success') and 'subscribers' in result:
                subscribers = result['subscribers']
                stats = result.get('stats', {})
                
                print_success(f"Newsletter API working correctly")
                print_success(f"Found {len(subscribers)} subscribers")
                print_success(f"Active subscribers: {stats.get('active', 0)}")
                print_success(f"Total subscribers: {stats.get('total', 0)}")
                
                # Check subscriber structure if any exist
                if subscribers:
                    subscriber = subscribers[0]
                    required_fields = ['id', 'email', 'status', 'createdAt']
                    for field in required_fields:
                        if field in subscriber:
                            print_success(f"Subscriber has required field: {field}")
                        else:
                            print_error(f"Subscriber missing required field: {field}")
                
                return True
            else:
                print_error("Newsletter API response missing required fields")
                print_error(f"Response: {result}")
                return False
        else:
            print_error(f"Newsletter API failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing newsletter API: {str(e)}")
        return False

def test_newsletter_subscription():
    """Test POST /data-api/newsletter - newsletter subscription"""
    print_test_header("Newsletter Subscription")
    
    # Generate unique email for testing
    test_email = f"test.newsletter.{uuid.uuid4().hex[:8]}@example.com"
    
    try:
        subscription_data = {
            "email": test_email
        }
        
        response = requests.post(
            NEWSLETTER_API,
            json=subscription_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print_info(f"Status Code: {response.status_code}")
        print_info(f"Test email: {test_email}")
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success') and 'subscriberId' in result:
                print_success(f"Newsletter subscription successful")
                print_success(f"Subscriber ID: {result['subscriberId']}")
                print_success(f"Message: {result.get('message', 'No message')}")
                return result['subscriberId']
            else:
                print_error("Newsletter subscription response missing required fields")
                return False
        else:
            print_error(f"Newsletter subscription failed with status {response.status_code}")
            print_error(f"Response: {response.text}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing newsletter subscription: {str(e)}")
        return False

def test_newsletter_validation():
    """Test newsletter form validation scenarios"""
    print_test_header("Newsletter Form Validation")
    
    validation_tests = [
        {
            "name": "Empty email",
            "data": {"email": ""},
            "expected_status": 400
        },
        {
            "name": "Invalid email format",
            "data": {"email": "invalid-email"},
            "expected_status": 400
        },
        {
            "name": "Missing email field",
            "data": {},
            "expected_status": 400
        }
    ]
    
    passed_validations = 0
    
    for test in validation_tests:
        try:
            print_info(f"Testing: {test['name']}")
            
            response = requests.post(
                NEWSLETTER_API,
                json=test['data'],
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == test['expected_status']:
                result = response.json()
                if not result.get('success'):
                    print_success(f"✓ {test['name']}: Properly rejected with error message")
                    passed_validations += 1
                else:
                    print_error(f"✗ {test['name']}: Should have been rejected but was accepted")
            else:
                print_error(f"✗ {test['name']}: Expected status {test['expected_status']}, got {response.status_code}")
                
        except Exception as e:
            print_error(f"Exception testing {test['name']}: {str(e)}")
    
    if passed_validations == len(validation_tests):
        print_success("All validation tests passed")
        return True
    else:
        print_error(f"Only {passed_validations}/{len(validation_tests)} validation tests passed")
        return False

def test_newsletter_duplicate_subscription():
    """Test duplicate email subscription handling"""
    print_test_header("Duplicate Newsletter Subscription")
    
    # Use a consistent test email
    test_email = "duplicate.test@ibardamom.com"
    
    try:
        subscription_data = {
            "email": test_email
        }
        
        # First subscription
        print_info("Testing first subscription...")
        response1 = requests.post(
            NEWSLETTER_API,
            json=subscription_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        # Second subscription (should handle duplicate)
        print_info("Testing duplicate subscription...")
        response2 = requests.post(
            NEWSLETTER_API,
            json=subscription_data,
            headers={'Content-Type': 'application/json'},
            timeout=10
        )
        
        print_info(f"First response: {response1.status_code}")
        print_info(f"Second response: {response2.status_code}")
        
        if response1.status_code == 200 and response2.status_code == 400:
            result2 = response2.json()
            if not result2.get('success') and 'ya está suscrito' in result2.get('message', '').lower():
                print_success("Duplicate subscription properly handled")
                return True
            else:
                print_error("Duplicate subscription not properly handled")
                return False
        else:
            print_error(f"Unexpected status codes: {response1.status_code}, {response2.status_code}")
            return False
            
    except Exception as e:
        print_error(f"Exception testing duplicate subscription: {str(e)}")
        return False

def test_newsletter_filtering():
    """Test newsletter subscriber filtering and pagination"""
    print_test_header("Newsletter Filtering and Pagination")
    
    try:
        # Test with different query parameters
        test_params = [
            {"status": "active"},
            {"limit": "5"},
            {"page": "1"},
            {"status": "active", "limit": "10"}
        ]
        
        passed_filters = 0
        
        for params in test_params:
            print_info(f"Testing with params: {params}")
            
            response = requests.get(
                NEWSLETTER_API,
                params=params,
                timeout=10
            )
            
            if response.status_code == 200:
                result = response.json()
                if result.get('success') and 'subscribers' in result:
                    print_success(f"✓ Filter working: {params}")
                    
                    # Check pagination structure
                    if 'pagination' in result:
                        pagination = result['pagination']
                        required_pagination_fields = ['page', 'limit', 'total', 'pages']
                        for field in required_pagination_fields:
                            if field in pagination:
                                print_success(f"  Pagination has {field}: {pagination[field]}")
                            else:
                                print_error(f"  Pagination missing {field}")
                    
                    passed_filters += 1
                else:
                    print_error(f"✗ Filter failed: {params}")
            else:
                print_error(f"✗ Filter request failed with status {response.status_code}: {params}")
        
        if passed_filters == len(test_params):
            print_success("All filtering tests passed")
            return True
        else:
            print_error(f"Only {passed_filters}/{len(test_params)} filtering tests passed")
            return False
            
    except Exception as e:
        print_error(f"Exception testing newsletter filtering: {str(e)}")
        return False

def main():
    """Run all newsletter backend tests"""
    print("🚀 Starting @ibardamom Newsletter API Testing")
    print(f"🔗 API Base: {API_BASE}")
    print(f"📧 Newsletter API: {NEWSLETTER_API}")
    print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    test_results = {}
    
    # Test admin authentication first
    auth_token = test_admin_authentication()
    test_results['admin_auth'] = bool(auth_token)
    
    # Test newsletter functionality
    test_results['newsletter_get'] = test_newsletter_get_subscribers()
    test_results['newsletter_subscription'] = test_newsletter_subscription()
    test_results['newsletter_validation'] = test_newsletter_validation()
    test_results['newsletter_duplicates'] = test_newsletter_duplicate_subscription()
    test_results['newsletter_filtering'] = test_newsletter_filtering()
    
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
    
    if success_rate >= 80:
        print("🎉 Newsletter backend testing completed successfully!")
        return 0
    else:
        print("⚠️  Some critical tests failed. Review the results above.")
        return 1

if __name__ == "__main__":
    sys.exit(main())
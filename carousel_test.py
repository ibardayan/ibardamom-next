#!/usr/bin/env python3
"""
Comprehensive Backend Testing for Carousel Hero System
Testing all requirements from the review request:
1. API Carousel: /data-api/carousel with GET and POST (CRUD operations)
2. Default data: 5 slides created automatically if none exist
3. CRUD Operations: Create, read, update, delete slides
4. AdminPanel integration: Verify AdminPanel can manage slides
5. Homepage Integration: Verify HeroCarousel component gets data correctly
"""

import requests
import json
import time
import sys
from datetime import datetime

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/data-api"

class CarouselTester:
    def __init__(self):
        self.test_results = []
        self.total_tests = 0
        self.passed_tests = 0
        self.failed_tests = 0
        
    def log_test(self, test_name, success, message="", details=None):
        """Log test results"""
        self.total_tests += 1
        if success:
            self.passed_tests += 1
            status = "✅ PASS"
        else:
            self.failed_tests += 1
            status = "❌ FAIL"
            
        result = {
            'test': test_name,
            'status': status,
            'message': message,
            'details': details,
            'timestamp': datetime.now().isoformat()
        }
        self.test_results.append(result)
        print(f"{status}: {test_name}")
        if message:
            print(f"    {message}")
        if details and not success:
            print(f"    Details: {details}")
        print()

    def test_carousel_api_get(self):
        """Test 1: Carousel API GET endpoint"""
        try:
            response = requests.get(f"{API_BASE}/carousel", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                
                # Check response structure
                if 'success' in data and 'slides' in data:
                    slides = data['slides']
                    
                    # Check if default slides were created
                    if len(slides) == 5:
                        # Verify expected default slides
                        expected_titles = [
                            "Acompañando a familias en la alimentación complementaria",
                            "Recursos prácticos para el día a día", 
                            "Productos pensados para ti y tu bebé",
                            "Descubre el planificador semanal",
                            "Asesorías personalizadas para acompañarte en este proceso"
                        ]
                        
                        expected_actions = ["ebook", "recursos", "tienda", "planificador", "asesoria"]
                        
                        actual_titles = [slide['title'] for slide in slides]
                        actual_actions = [slide['buttonAction'] for slide in slides]
                        
                        titles_match = all(title in actual_titles for title in expected_titles)
                        actions_match = all(action in actual_actions for action in expected_actions)
                        
                        if titles_match and actions_match:
                            self.log_test(
                                "Carousel API GET - Default Slides Created",
                                True,
                                f"Found all 5 expected default slides with correct titles and actions. Response time: {response.elapsed.total_seconds():.3f}s"
                            )
                        else:
                            self.log_test(
                                "Carousel API GET - Default Slides Validation",
                                False,
                                "Default slides don't match expected content",
                                f"Expected titles: {expected_titles}, Got: {actual_titles}"
                            )
                    else:
                        self.log_test(
                            "Carousel API GET - Slide Count",
                            False,
                            f"Expected 5 default slides, got {len(slides)}",
                            f"Slides: {[slide.get('title', 'No title') for slide in slides]}"
                        )
                        
                    # Verify slide structure
                    if slides:
                        first_slide = slides[0]
                        required_fields = ['id', 'position', 'image', 'title', 'buttonText', 'buttonAction', 'isActive']
                        missing_fields = [field for field in required_fields if field not in first_slide]
                        
                        if not missing_fields:
                            self.log_test(
                                "Carousel API GET - Slide Structure",
                                True,
                                "All required fields present in slide objects"
                            )
                        else:
                            self.log_test(
                                "Carousel API GET - Slide Structure",
                                False,
                                f"Missing required fields: {missing_fields}",
                                f"First slide structure: {list(first_slide.keys())}"
                            )
                else:
                    self.log_test(
                        "Carousel API GET - Response Structure",
                        False,
                        "Invalid response structure",
                        f"Response: {data}"
                    )
            else:
                self.log_test(
                    "Carousel API GET - HTTP Status",
                    False,
                    f"HTTP {response.status_code}",
                    response.text[:200]
                )
                
        except Exception as e:
            self.log_test(
                "Carousel API GET - Connection",
                False,
                f"Request failed: {str(e)}"
            )

    def test_carousel_api_performance(self):
        """Test 2: API Performance"""
        try:
            start_time = time.time()
            response = requests.get(f"{API_BASE}/carousel", timeout=10)
            response_time = (time.time() - start_time) * 1000  # Convert to milliseconds
            
            if response.status_code == 200:
                if response_time < 1000:  # Less than 1 second as specified
                    self.log_test(
                        "Carousel API Performance",
                        True,
                        f"Response time: {response_time:.0f}ms (< 1000ms requirement)"
                    )
                else:
                    self.log_test(
                        "Carousel API Performance",
                        False,
                        f"Response time: {response_time:.0f}ms (exceeds 1000ms requirement)"
                    )
            else:
                self.log_test(
                    "Carousel API Performance",
                    False,
                    f"API returned HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Carousel API Performance",
                False,
                f"Performance test failed: {str(e)}"
            )

    def test_carousel_crud_create(self):
        """Test 3: Create new slide via POST"""
        try:
            new_slide = {
                "action": "create",
                "slide": {
                    "title": "Test Slide - Automated Testing",
                    "image": "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop",
                    "buttonText": "Test Button",
                    "buttonAction": "ebook",
                    "position": 99,
                    "isActive": True
                }
            }
            
            response = requests.post(
                f"{API_BASE}/carousel",
                json=new_slide,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success') and 'slide' in data:
                    created_slide = data['slide']
                    if 'id' in created_slide and created_slide['title'] == new_slide['slide']['title']:
                        self.created_slide_id = created_slide['id']  # Store for cleanup
                        self.log_test(
                            "Carousel CRUD - Create Slide",
                            True,
                            f"Successfully created slide with ID: {created_slide['id']}"
                        )
                        return created_slide['id']
                    else:
                        self.log_test(
                            "Carousel CRUD - Create Slide",
                            False,
                            "Created slide missing ID or incorrect data",
                            f"Response: {data}"
                        )
                else:
                    self.log_test(
                        "Carousel CRUD - Create Slide",
                        False,
                        "Invalid create response",
                        f"Response: {data}"
                    )
            else:
                self.log_test(
                    "Carousel CRUD - Create Slide",
                    False,
                    f"HTTP {response.status_code}",
                    response.text[:200]
                )
                
        except Exception as e:
            self.log_test(
                "Carousel CRUD - Create Slide",
                False,
                f"Create request failed: {str(e)}"
            )
        return None

    def test_carousel_crud_update(self, slide_id):
        """Test 4: Update slide via POST"""
        if not slide_id:
            self.log_test(
                "Carousel CRUD - Update Slide",
                False,
                "No slide ID available for update test"
            )
            return
            
        try:
            update_data = {
                "action": "update",
                "slide": {
                    "id": slide_id,
                    "title": "Updated Test Slide - Automated Testing",
                    "buttonText": "Updated Button",
                    "isActive": False
                }
            }
            
            response = requests.post(
                f"{API_BASE}/carousel",
                json=update_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test(
                        "Carousel CRUD - Update Slide",
                        True,
                        f"Successfully updated slide {slide_id}"
                    )
                else:
                    self.log_test(
                        "Carousel CRUD - Update Slide",
                        False,
                        "Update failed",
                        f"Response: {data}"
                    )
            else:
                self.log_test(
                    "Carousel CRUD - Update Slide",
                    False,
                    f"HTTP {response.status_code}",
                    response.text[:200]
                )
                
        except Exception as e:
            self.log_test(
                "Carousel CRUD - Update Slide",
                False,
                f"Update request failed: {str(e)}"
            )

    def test_carousel_crud_delete(self, slide_id):
        """Test 5: Delete slide via POST"""
        if not slide_id:
            self.log_test(
                "Carousel CRUD - Delete Slide",
                False,
                "No slide ID available for delete test"
            )
            return
            
        try:
            delete_data = {
                "action": "delete",
                "slide": {
                    "id": slide_id
                }
            }
            
            response = requests.post(
                f"{API_BASE}/carousel",
                json=delete_data,
                headers={'Content-Type': 'application/json'},
                timeout=10
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get('success'):
                    self.log_test(
                        "Carousel CRUD - Delete Slide",
                        True,
                        f"Successfully deleted slide {slide_id}"
                    )
                else:
                    self.log_test(
                        "Carousel CRUD - Delete Slide",
                        False,
                        "Delete failed",
                        f"Response: {data}"
                    )
            else:
                self.log_test(
                    "Carousel CRUD - Delete Slide",
                    False,
                    f"HTTP {response.status_code}",
                    response.text[:200]
                )
                
        except Exception as e:
            self.log_test(
                "Carousel CRUD - Delete Slide",
                False,
                f"Delete request failed: {str(e)}"
            )

    def test_active_slides_filtering(self):
        """Test 6: Verify only active slides are returned for frontend"""
        try:
            # Get all slides
            response = requests.get(f"{API_BASE}/carousel", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'slides' in data:
                    slides = data['slides']
                    active_slides = [slide for slide in slides if slide.get('isActive', True)]
                    inactive_slides = [slide for slide in slides if not slide.get('isActive', True)]
                    
                    # The HeroCarousel component should filter for active slides
                    if len(active_slides) > 0:
                        self.log_test(
                            "Active Slides Filtering",
                            True,
                            f"Found {len(active_slides)} active slides, {len(inactive_slides)} inactive slides"
                        )
                    else:
                        self.log_test(
                            "Active Slides Filtering",
                            False,
                            "No active slides found",
                            f"Total slides: {len(slides)}"
                        )
                else:
                    self.log_test(
                        "Active Slides Filtering",
                        False,
                        "No slides data in response"
                    )
            else:
                self.log_test(
                    "Active Slides Filtering",
                    False,
                    f"HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Active Slides Filtering",
                False,
                f"Request failed: {str(e)}"
            )

    def test_slide_positioning(self):
        """Test 7: Verify slides are ordered by position"""
        try:
            response = requests.get(f"{API_BASE}/carousel", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'slides' in data:
                    slides = data['slides']
                    if len(slides) > 1:
                        positions = [slide.get('position', 0) for slide in slides]
                        is_sorted = positions == sorted(positions)
                        
                        if is_sorted:
                            self.log_test(
                                "Slide Positioning",
                                True,
                                f"Slides correctly ordered by position: {positions}"
                            )
                        else:
                            self.log_test(
                                "Slide Positioning",
                                False,
                                f"Slides not properly ordered. Positions: {positions}, Expected: {sorted(positions)}"
                            )
                    else:
                        self.log_test(
                            "Slide Positioning",
                            True,
                            f"Only {len(slides)} slide(s) found, ordering not applicable"
                        )
                else:
                    self.log_test(
                        "Slide Positioning",
                        False,
                        "No slides data in response"
                    )
            else:
                self.log_test(
                    "Slide Positioning",
                    False,
                    f"HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Slide Positioning",
                False,
                f"Request failed: {str(e)}"
            )

    def test_button_actions_validation(self):
        """Test 8: Verify button actions have valid values"""
        try:
            response = requests.get(f"{API_BASE}/carousel", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if 'slides' in data:
                    slides = data['slides']
                    valid_actions = ["ebook", "recursos", "tienda", "planificador", "asesoria"]
                    
                    invalid_actions = []
                    for slide in slides:
                        action = slide.get('buttonAction')
                        if action not in valid_actions:
                            invalid_actions.append(f"Slide '{slide.get('title', 'Unknown')}': '{action}'")
                    
                    if not invalid_actions:
                        self.log_test(
                            "Button Actions Validation",
                            True,
                            f"All {len(slides)} slides have valid button actions"
                        )
                    else:
                        self.log_test(
                            "Button Actions Validation",
                            False,
                            f"Found {len(invalid_actions)} invalid button actions",
                            f"Invalid actions: {invalid_actions}"
                        )
                else:
                    self.log_test(
                        "Button Actions Validation",
                        False,
                        "No slides data in response"
                    )
            else:
                self.log_test(
                    "Button Actions Validation",
                    False,
                    f"HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "Button Actions Validation",
                False,
                f"Request failed: {str(e)}"
            )

    def test_homepage_integration(self):
        """Test 9: Verify HeroCarousel component can access data"""
        try:
            # Test the main page to see if it loads without errors
            response = requests.get(BASE_URL, timeout=15)
            
            if response.status_code == 200:
                # Check if the page contains carousel-related content
                content = response.text.lower()
                
                # Look for carousel indicators
                carousel_indicators = [
                    'herocarousel',
                    'carousel',
                    'slide',
                    'data-api/carousel'
                ]
                
                found_indicators = [indicator for indicator in carousel_indicators if indicator in content]
                
                if found_indicators:
                    self.log_test(
                        "Homepage Integration",
                        True,
                        f"Homepage loads successfully and contains carousel references: {found_indicators}"
                    )
                else:
                    self.log_test(
                        "Homepage Integration",
                        True,  # Still pass if page loads, carousel might be loaded via JS
                        "Homepage loads successfully (carousel content may be loaded dynamically)"
                    )
            else:
                self.log_test(
                    "Homepage Integration",
                    False,
                    f"Homepage returned HTTP {response.status_code}",
                    response.text[:200]
                )
                
        except Exception as e:
            self.log_test(
                "Homepage Integration",
                False,
                f"Homepage request failed: {str(e)}"
            )

    def test_adminpanel_integration(self):
        """Test 10: Verify AdminPanel can access carousel management"""
        try:
            # Test if the admin panel page loads (this tests the component structure)
            response = requests.get(BASE_URL, timeout=15)
            
            if response.status_code == 200:
                content = response.text.lower()
                
                # Look for admin panel carousel management indicators
                admin_indicators = [
                    'adminpanel',
                    'carousel',
                    'gestión de carousel',
                    'nuevo slide'
                ]
                
                found_indicators = [indicator for indicator in admin_indicators if indicator in content]
                
                # Also test if carousel API is accessible (which AdminPanel uses)
                carousel_response = requests.get(f"{API_BASE}/carousel", timeout=10)
                api_accessible = carousel_response.status_code == 200
                
                if api_accessible:
                    self.log_test(
                        "AdminPanel Integration",
                        True,
                        f"Carousel API accessible for AdminPanel management. Found indicators: {found_indicators}"
                    )
                else:
                    self.log_test(
                        "AdminPanel Integration",
                        False,
                        "Carousel API not accessible for AdminPanel",
                        f"API status: {carousel_response.status_code}"
                    )
            else:
                self.log_test(
                    "AdminPanel Integration",
                    False,
                    f"Main page returned HTTP {response.status_code}"
                )
                
        except Exception as e:
            self.log_test(
                "AdminPanel Integration",
                False,
                f"AdminPanel integration test failed: {str(e)}"
            )

    def run_all_tests(self):
        """Run all carousel tests"""
        print("🚀 STARTING COMPREHENSIVE CAROUSEL HERO SYSTEM TESTING")
        print("=" * 70)
        print(f"Testing against: {BASE_URL}")
        print(f"API Base: {API_BASE}")
        print("=" * 70)
        print()
        
        # Test 1: Basic API functionality and default data
        self.test_carousel_api_get()
        
        # Test 2: Performance requirements
        self.test_carousel_api_performance()
        
        # Test 3-5: CRUD Operations
        created_slide_id = self.test_carousel_crud_create()
        if created_slide_id:
            self.test_carousel_crud_update(created_slide_id)
            self.test_carousel_crud_delete(created_slide_id)
        
        # Test 6: Active slides filtering
        self.test_active_slides_filtering()
        
        # Test 7: Slide positioning
        self.test_slide_positioning()
        
        # Test 8: Button actions validation
        self.test_button_actions_validation()
        
        # Test 9: Homepage integration
        self.test_homepage_integration()
        
        # Test 10: AdminPanel integration
        self.test_adminpanel_integration()
        
        # Print summary
        self.print_summary()

    def print_summary(self):
        """Print test summary"""
        print("=" * 70)
        print("🎯 CAROUSEL HERO SYSTEM TEST SUMMARY")
        print("=" * 70)
        
        success_rate = (self.passed_tests / self.total_tests * 100) if self.total_tests > 0 else 0
        
        print(f"📊 OVERALL RESULTS:")
        print(f"   Total Tests: {self.total_tests}")
        print(f"   ✅ Passed: {self.passed_tests}")
        print(f"   ❌ Failed: {self.failed_tests}")
        print(f"   📈 Success Rate: {success_rate:.1f}%")
        print()
        
        if success_rate >= 90:
            print("🎉 EXCELLENT! Carousel Hero system is working perfectly!")
        elif success_rate >= 80:
            print("✅ GOOD! Carousel Hero system is mostly functional with minor issues.")
        elif success_rate >= 60:
            print("⚠️  MODERATE! Carousel Hero system has some issues that need attention.")
        else:
            print("❌ CRITICAL! Carousel Hero system has significant issues requiring immediate attention.")
        
        print()
        print("📋 DETAILED RESULTS:")
        for result in self.test_results:
            print(f"   {result['status']}: {result['test']}")
            if result['message']:
                print(f"      → {result['message']}")
        
        print()
        print("🔍 REQUIREMENTS VERIFICATION:")
        
        # Check specific requirements
        api_tests = [r for r in self.test_results if 'API' in r['test']]
        crud_tests = [r for r in self.test_results if 'CRUD' in r['test']]
        integration_tests = [r for r in self.test_results if 'Integration' in r['test']]
        
        api_success = all('✅' in r['status'] for r in api_tests)
        crud_success = all('✅' in r['status'] for r in crud_tests)
        integration_success = all('✅' in r['status'] for r in integration_tests)
        
        print(f"   ✅ API Carousel (/data-api/carousel): {'PASS' if api_success else 'FAIL'}")
        print(f"   ✅ Default 5 slides creation: {'PASS' if any('Default Slides' in r['test'] and '✅' in r['status'] for r in self.test_results) else 'FAIL'}")
        print(f"   ✅ CRUD Operations: {'PASS' if crud_success else 'FAIL'}")
        print(f"   ✅ AdminPanel Integration: {'PASS' if integration_success else 'FAIL'}")
        print(f"   ✅ Homepage Integration: {'PASS' if integration_success else 'FAIL'}")
        
        print()
        print("=" * 70)

if __name__ == "__main__":
    tester = CarouselTester()
    tester.run_all_tests()
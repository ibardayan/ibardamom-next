#!/usr/bin/env python3
"""
Comprehensive Backend API Testing for @ibardamom Recipe System
Tests all API endpoints including CRUD operations, filtering, and error handling
"""

import requests
import json
import uuid
from datetime import datetime
import sys

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/api"

# For local testing, use localhost
LOCAL_API_BASE = "http://localhost:3000/api"

class APITester:
    def __init__(self, use_local=True):
        self.session = requests.Session()
        self.test_results = []
        self.created_recipe_id = None
        self.use_local = use_local
        self.api_base = LOCAL_API_BASE if use_local else API_BASE
        
    def log_test(self, test_name, success, message, response_data=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'response_data': response_data
        })
        
    def test_root_endpoint(self):
        """Test the main API endpoint (GET /)"""
        try:
            response = self.session.get(f"{self.api_base}")
            
            if response.status_code == 200:
                data = response.json()
                if 'message' in data and 'endpoints' in data:
                    self.log_test("Root API Endpoint", True, 
                                f"Welcome message received with endpoints list")
                    return True
                else:
                    self.log_test("Root API Endpoint", False, 
                                f"Response missing expected fields: {data}")
                    return False
            else:
                self.log_test("Root API Endpoint", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Root API Endpoint", False, f"Exception: {str(e)}")
            return False
    
    def test_get_all_recipes(self):
        """Test GET /api/recipes (get all recipes)"""
        try:
            response = self.session.get(f"{self.api_base}/recipes")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get All Recipes", True, 
                                f"Retrieved {len(data)} recipes")
                    return True
                else:
                    self.log_test("Get All Recipes", False, 
                                f"Expected list, got: {type(data)}")
                    return False
            else:
                self.log_test("Get All Recipes", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get All Recipes", False, f"Exception: {str(e)}")
            return False
    
    def test_filter_recipes_by_category(self):
        """Test GET /api/recipes?category=Frutas (filter by category)"""
        try:
            response = self.session.get(f"{self.api_base}/recipes?category=Frutas")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Filter Recipes by Category", True, 
                                f"Retrieved {len(data)} recipes for category 'Frutas'")
                    return True
                else:
                    self.log_test("Filter Recipes by Category", False, 
                                f"Expected list, got: {type(data)}")
                    return False
            else:
                self.log_test("Filter Recipes by Category", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Filter Recipes by Category", False, f"Exception: {str(e)}")
            return False
    
    def test_search_recipes(self):
        """Test GET /api/recipes?search=manzana (search functionality)"""
        try:
            response = self.session.get(f"{self.api_base}/recipes?search=manzana")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Search Recipes", True, 
                                f"Search for 'manzana' returned {len(data)} results")
                    return True
                else:
                    self.log_test("Search Recipes", False, 
                                f"Expected list, got: {type(data)}")
                    return False
            else:
                self.log_test("Search Recipes", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Search Recipes", False, f"Exception: {str(e)}")
            return False
    
    def test_create_recipe(self):
        """Test POST /api/recipes (create new recipe)"""
        try:
            new_recipe = {
                "title": "Puré de Manzana y Pera",
                "description": "Delicioso puré de frutas para bebés de 6+ meses",
                "category": "Frutas",
                "ageGroup": "6+ meses",
                "ingredients": "2 manzanas, 2 peras, agua",
                "instructions": "1. Pelar y cortar las frutas\n2. Cocinar al vapor\n3. Triturar hasta obtener puré",
                "prepTime": 15,
                "cookTime": 10,
                "servings": 4,
                "difficulty": "Fácil",
                "nutritionalInfo": {
                    "calories": 80,
                    "protein": 0.5,
                    "carbs": 20,
                    "fat": 0.2
                }
            }
            
            response = self.session.post(f"{self.api_base}/recipes", 
                                       json=new_recipe,
                                       headers={'Content-Type': 'application/json'})
            
            if response.status_code == 201:
                data = response.json()
                if 'id' in data and data['title'] == new_recipe['title']:
                    self.created_recipe_id = data['id']
                    self.log_test("Create Recipe", True, 
                                f"Recipe created successfully with ID: {self.created_recipe_id}")
                    return True
                else:
                    self.log_test("Create Recipe", False, 
                                f"Response missing expected fields: {data}")
                    return False
            else:
                self.log_test("Create Recipe", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Create Recipe", False, f"Exception: {str(e)}")
            return False
    
    def test_update_recipe(self):
        """Test PUT /api/recipes/{id} (update recipe)"""
        if not self.created_recipe_id:
            self.log_test("Update Recipe", False, "No recipe ID available for update test")
            return False
            
        try:
            updated_data = {
                "title": "Puré de Manzana y Pera Actualizado",
                "description": "Versión mejorada del puré de frutas",
                "prepTime": 20
            }
            
            response = self.session.put(f"{self.api_base}/recipes/{self.created_recipe_id}", 
                                      json=updated_data,
                                      headers={'Content-Type': 'application/json'})
            
            if response.status_code == 200:
                data = response.json()
                if data['title'] == updated_data['title']:
                    self.log_test("Update Recipe", True, 
                                f"Recipe updated successfully")
                    return True
                else:
                    self.log_test("Update Recipe", False, 
                                f"Update not reflected in response: {data}")
                    return False
            else:
                self.log_test("Update Recipe", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Update Recipe", False, f"Exception: {str(e)}")
            return False
    
    def test_toggle_favorite(self):
        """Test POST /api/recipes/{id}/favorite (toggle favorite)"""
        if not self.created_recipe_id:
            self.log_test("Toggle Favorite", False, "No recipe ID available for favorite test")
            return False
            
        try:
            response = self.session.post(f"{self.api_base}/recipes/{self.created_recipe_id}/favorite")
            
            if response.status_code == 200:
                data = response.json()
                if 'isFavorite' in data:
                    self.log_test("Toggle Favorite", True, 
                                f"Favorite toggled successfully, isFavorite: {data['isFavorite']}")
                    return True
                else:
                    self.log_test("Toggle Favorite", False, 
                                f"Response missing isFavorite field: {data}")
                    return False
            else:
                self.log_test("Toggle Favorite", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Toggle Favorite", False, f"Exception: {str(e)}")
            return False
    
    def test_get_single_recipe(self):
        """Test GET /api/recipes/{id} (get single recipe)"""
        if not self.created_recipe_id:
            self.log_test("Get Single Recipe", False, "No recipe ID available for single recipe test")
            return False
            
        try:
            response = self.session.get(f"{self.api_base}/recipes/{self.created_recipe_id}")
            
            if response.status_code == 200:
                data = response.json()
                if 'id' in data and data['id'] == self.created_recipe_id:
                    self.log_test("Get Single Recipe", True, 
                                f"Retrieved recipe successfully")
                    return True
                else:
                    self.log_test("Get Single Recipe", False, 
                                f"Recipe ID mismatch or missing: {data}")
                    return False
            else:
                self.log_test("Get Single Recipe", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Single Recipe", False, f"Exception: {str(e)}")
            return False
    
    def test_delete_recipe(self):
        """Test DELETE /api/recipes/{id} (delete recipe)"""
        if not self.created_recipe_id:
            self.log_test("Delete Recipe", False, "No recipe ID available for delete test")
            return False
            
        try:
            response = self.session.delete(f"{self.api_base}/recipes/{self.created_recipe_id}")
            
            if response.status_code == 200:
                data = response.json()
                if 'message' in data:
                    self.log_test("Delete Recipe", True, 
                                f"Recipe deleted successfully")
                    return True
                else:
                    self.log_test("Delete Recipe", False, 
                                f"Unexpected response format: {data}")
                    return False
            else:
                self.log_test("Delete Recipe", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Delete Recipe", False, f"Exception: {str(e)}")
            return False
    
    def test_get_categories(self):
        """Test GET /api/categories (get all categories)"""
        try:
            response = self.session.get(f"{self.api_base}/categories")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get Categories", True, 
                                f"Retrieved {len(data)} categories")
                    return True
                else:
                    self.log_test("Get Categories", False, 
                                f"Expected list, got: {type(data)}")
                    return False
            else:
                self.log_test("Get Categories", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Categories", False, f"Exception: {str(e)}")
            return False
    
    def test_get_age_groups(self):
        """Test GET /api/age-groups (get age groups)"""
        try:
            response = self.session.get(f"{self.api_base}/age-groups")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get Age Groups", True, 
                                f"Retrieved {len(data)} age groups")
                    return True
                else:
                    self.log_test("Get Age Groups", False, 
                                f"Expected list, got: {type(data)}")
                    return False
            else:
                self.log_test("Get Age Groups", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Age Groups", False, f"Exception: {str(e)}")
            return False
    
    def test_get_blog_posts(self):
        """Test GET /api/blog (blog posts endpoint)"""
        try:
            response = self.session.get(f"{self.api_base}/blog")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get Blog Posts", True, 
                                f"Retrieved {len(data)} blog posts")
                    return True
                else:
                    self.log_test("Get Blog Posts", False, 
                                f"Expected list, got: {type(data)}")
                    return False
            else:
                self.log_test("Get Blog Posts", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Blog Posts", False, f"Exception: {str(e)}")
            return False
    
    def test_get_products(self):
        """Test GET /api/products (products endpoint)"""
        try:
            response = self.session.get(f"{self.api_base}/products")
            
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_test("Get Products", True, 
                                f"Retrieved {len(data)} products")
                    return True
                else:
                    self.log_test("Get Products", False, 
                                f"Expected list, got: {type(data)}")
                    return False
            else:
                self.log_test("Get Products", False, 
                            f"Status: {response.status_code}, Response: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Get Products", False, f"Exception: {str(e)}")
            return False
    
    def test_invalid_endpoint(self):
        """Test error handling for invalid endpoints"""
        try:
            response = self.session.get(f"{self.api_base}/invalid-endpoint")
            
            if response.status_code == 404:
                data = response.json()
                if 'error' in data:
                    self.log_test("Invalid Endpoint Error Handling", True, 
                                f"404 error properly returned for invalid endpoint")
                    return True
                else:
                    self.log_test("Invalid Endpoint Error Handling", False, 
                                f"404 status but no error message: {data}")
                    return False
            else:
                self.log_test("Invalid Endpoint Error Handling", False, 
                            f"Expected 404, got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_test("Invalid Endpoint Error Handling", False, f"Exception: {str(e)}")
            return False
    
    def test_missing_recipe_id(self):
        """Test error handling for missing recipe ID"""
        try:
            fake_id = str(uuid.uuid4())
            response = self.session.get(f"{self.api_base}/recipes/{fake_id}")
            
            if response.status_code == 404:
                data = response.json()
                if 'error' in data:
                    self.log_test("Missing Recipe ID Error Handling", True, 
                                f"404 error properly returned for non-existent recipe")
                    return True
                else:
                    self.log_test("Missing Recipe ID Error Handling", False, 
                                f"404 status but no error message: {data}")
                    return False
            else:
                self.log_test("Missing Recipe ID Error Handling", False, 
                            f"Expected 404, got: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_test("Missing Recipe ID Error Handling", False, f"Exception: {str(e)}")
            return False
    
    def test_cors_headers(self):
        """Test CORS headers are properly set"""
        try:
            response = self.session.get(f"{self.api_base}")
            
            cors_headers = [
                'Access-Control-Allow-Origin',
                'Access-Control-Allow-Methods',
                'Access-Control-Allow-Headers'
            ]
            
            missing_headers = []
            for header in cors_headers:
                if header not in response.headers:
                    missing_headers.append(header)
            
            if not missing_headers:
                self.log_test("CORS Headers", True, 
                            f"All CORS headers present")
                return True
            else:
                self.log_test("CORS Headers", False, 
                            f"Missing CORS headers: {missing_headers}")
                return False
                
        except Exception as e:
            self.log_test("CORS Headers", False, f"Exception: {str(e)}")
            return False
    
    def test_options_request(self):
        """Test OPTIONS request for CORS preflight"""
        try:
            response = self.session.options(f"{self.api_base}/recipes")
            
            if response.status_code == 200:
                self.log_test("OPTIONS Request", True, 
                            f"OPTIONS request handled correctly")
                return True
            else:
                self.log_test("OPTIONS Request", False, 
                            f"Status: {response.status_code}")
                return False
                
        except Exception as e:
            self.log_test("OPTIONS Request", False, f"Exception: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print("=" * 80)
        print("🧪 STARTING COMPREHENSIVE BACKEND API TESTING")
        print("=" * 80)
        print(f"Testing API at: {self.api_base}")
        print(f"Mode: {'Local' if self.use_local else 'External'}")
        print()
        
        # Test sequence - reordered to test CRUD operations properly
        tests = [
            self.test_root_endpoint,
            self.test_get_all_recipes,
            self.test_filter_recipes_by_category,
            self.test_search_recipes,
            self.test_create_recipe,
            self.test_get_single_recipe,
            self.test_update_recipe,
            self.test_toggle_favorite,
            self.test_get_categories,
            self.test_get_age_groups,
            self.test_get_blog_posts,
            self.test_get_products,
            self.test_invalid_endpoint,
            self.test_missing_recipe_id,
            self.test_cors_headers,
            self.test_options_request,
            self.test_delete_recipe  # Move delete to the end
        ]
        
        passed = 0
        failed = 0
        
        for test in tests:
            if test():
                passed += 1
            else:
                failed += 1
            print()  # Add spacing between tests
        
        # Summary
        print("=" * 80)
        print("📊 TEST SUMMARY")
        print("=" * 80)
        print(f"✅ Passed: {passed}")
        print(f"❌ Failed: {failed}")
        print(f"📈 Success Rate: {(passed/(passed+failed)*100):.1f}%")
        print()
        
        if failed > 0:
            print("❌ FAILED TESTS:")
            for result in self.test_results:
                if not result['success']:
                    print(f"   • {result['test']}: {result['message']}")
        else:
            print("🎉 ALL TESTS PASSED!")
        
        print("=" * 80)
        
        return passed, failed

if __name__ == "__main__":
    # Test locally only for now
    print("Testing locally...")
    local_tester = APITester(use_local=True)
    local_passed, local_failed = local_tester.run_all_tests()
    
    print("\n" + "="*80)
    print("🏁 FINAL SUMMARY")
    print("="*80)
    print(f"Local Tests - Passed: {local_passed}, Failed: {local_failed}")
    
    # Exit with error code if any critical tests failed
    sys.exit(0 if local_failed == 0 else 1)
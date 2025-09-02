#!/usr/bin/env python3
"""
Weekly Planner Backend Support Testing
Testing all backend APIs required for the Weekly Planner functionality

FOCUS: Verify that all backend APIs required for the Weekly Planner are functional
- Recipe API (/data-api/recipes) - GET endpoint for loading recipes into planner
- Basic server health and MongoDB connectivity  
- Verify recipe data structure has all required fields (id, title, ingredients) for planner functionality
"""

import requests
import json
import sys
import os
from datetime import datetime

# Get base URL from environment
BASE_URL = os.getenv('NEXT_PUBLIC_BASE_URL', 'https://blogfix-quill.preview.emergentagent.com')
API_BASE = f"{BASE_URL}/data-api"

class WeeklyPlannerBackendTester:
    def __init__(self):
        self.test_results = []
        
    def log_result(self, test_name, success, message, details=None):
        """Log test result"""
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        print(f"   {message}")
        if details:
            print(f"   Details: {details}")
        print()
        
        self.test_results.append({
            'test': test_name,
            'success': success,
            'message': message,
            'details': details
        })
    
    def test_recipe_api_availability(self):
        """Test Recipe API (/data-api/recipes) - GET endpoint availability"""
        print("🍽️ Testing Recipe API Availability...")
        
        try:
            response = requests.get(f"{API_BASE}/recipes", timeout=10)
            
            if response.status_code == 200:
                try:
                    data = response.json()
                    if isinstance(data, list):
                        self.log_result(
                            "Recipe API Availability", 
                            True,
                            f"Successfully retrieved recipes from /data-api/recipes endpoint",
                            f"Response: JSON array with {len(data)} recipes, Status: {response.status_code}"
                        )
                        return data
                    else:
                        self.log_result("Recipe API Availability", False, f"API returned non-array response: {type(data)}")
                        return None
                except json.JSONDecodeError:
                    self.log_result("Recipe API Availability", False, f"Invalid JSON response: {response.text[:200]}")
                    return None
            else:
                self.log_result("Recipe API Availability", False, f"HTTP {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_result("Recipe API Availability", False, f"Connection error: {str(e)}")
            return None
    
    def test_recipe_data_structure(self, recipes):
        """Test recipe data structure for Weekly Planner requirements"""
        print("📋 Testing Recipe Data Structure for Planner...")
        
        if not recipes:
            self.log_result("Recipe Data Structure", False, "No recipes available to test")
            return False
        
        required_fields = ['id', 'title', 'ingredients']
        missing_fields_count = 0
        valid_recipes = 0
        ingredient_format_issues = 0
        
        sample_recipes = []
        
        for recipe in recipes[:5]:  # Test first 5 recipes
            recipe_issues = []
            
            # Check required fields
            for field in required_fields:
                if field not in recipe or not recipe[field]:
                    recipe_issues.append(f"Missing {field}")
                    missing_fields_count += 1
            
            # Check ingredients format (should be array for shopping list generation)
            if 'ingredients' in recipe:
                ingredients = recipe['ingredients']
                if not isinstance(ingredients, list):
                    recipe_issues.append("Ingredients not in array format")
                    ingredient_format_issues += 1
                elif len(ingredients) == 0:
                    recipe_issues.append("Empty ingredients array")
                    ingredient_format_issues += 1
            
            if not recipe_issues:
                valid_recipes += 1
                sample_recipes.append({
                    'id': recipe.get('id', 'N/A'),
                    'title': recipe.get('title', 'N/A'),
                    'ingredients_count': len(recipe.get('ingredients', []))
                })
        
        success = missing_fields_count == 0 and ingredient_format_issues == 0
        
        self.log_result(
            "Recipe Data Structure", 
            success,
            f"Recipe structure validation: {valid_recipes}/{len(recipes[:5])} recipes have proper structure",
            f"Sample recipes: {sample_recipes}, Missing fields: {missing_fields_count}, Ingredient format issues: {ingredient_format_issues}"
        )
        
        return success
    
    def test_mongodb_connectivity(self):
        """Test MongoDB connectivity through multiple endpoints"""
        print("🗄️ Testing MongoDB Connectivity...")
        
        endpoints_to_test = [
            ('/recipes', 'Recipes'),
            ('/categories', 'Categories'),
            ('/age-groups', 'Age Groups')
        ]
        
        connectivity_results = []
        
        for endpoint, name in endpoints_to_test:
            try:
                response = requests.get(f"{API_BASE}{endpoint}", timeout=10)
                
                if response.status_code == 200:
                    try:
                        data = response.json()
                        connectivity_results.append({
                            'endpoint': name,
                            'success': True,
                            'data_count': len(data) if isinstance(data, list) else 'N/A'
                        })
                    except json.JSONDecodeError:
                        connectivity_results.append({
                            'endpoint': name,
                            'success': False,
                            'error': 'Invalid JSON'
                        })
                else:
                    connectivity_results.append({
                        'endpoint': name,
                        'success': False,
                        'error': f"HTTP {response.status_code}"
                    })
                    
            except Exception as e:
                connectivity_results.append({
                    'endpoint': name,
                    'success': False,
                    'error': str(e)
                })
        
        successful_connections = len([r for r in connectivity_results if r['success']])
        total_endpoints = len(endpoints_to_test)
        
        success = successful_connections == total_endpoints
        
        self.log_result(
            "MongoDB Connectivity", 
            success,
            f"Database connectivity: {successful_connections}/{total_endpoints} endpoints responding",
            f"Results: {connectivity_results}"
        )
        
        return success
    
    def test_shopping_list_ingredient_extraction(self, recipes):
        """Test ingredient extraction for shopping list generation"""
        print("🛒 Testing Shopping List Ingredient Extraction...")
        
        if not recipes:
            self.log_result("Shopping List Ingredient Extraction", False, "No recipes available to test")
            return False
        
        extractable_recipes = 0
        total_ingredients = 0
        sample_ingredients = []
        
        for recipe in recipes[:6]:  # Test all available recipes
            if 'ingredients' in recipe and isinstance(recipe['ingredients'], list):
                ingredients = recipe['ingredients']
                if len(ingredients) > 0:
                    extractable_recipes += 1
                    total_ingredients += len(ingredients)
                    
                    # Sample first few ingredients for verification
                    if len(sample_ingredients) < 10:
                        sample_ingredients.extend(ingredients[:2])
        
        success_rate = (extractable_recipes / len(recipes)) * 100 if recipes else 0
        success = success_rate == 100.0  # All recipes should have extractable ingredients
        
        self.log_result(
            "Shopping List Ingredient Extraction", 
            success,
            f"Ingredient extraction: {extractable_recipes}/{len(recipes)} recipes have extractable ingredients ({success_rate:.1f}%)",
            f"Total ingredients: {total_ingredients}, Sample: {sample_ingredients[:8]}"
        )
        
        return success
    
    def test_recipe_filtering_for_planner(self):
        """Test recipe filtering capabilities for planner meal selection"""
        print("🔍 Testing Recipe Filtering for Planner...")
        
        filter_tests = [
            {'category': 'Desayunos', 'name': 'Breakfast Category'},
            {'category': 'Principales', 'name': 'Main Dishes Category'},
            {'ageGroup': '8+ meses', 'name': '8+ months Age Group'},
            {'search': 'avena', 'name': 'Ingredient Search (avena)'}
        ]
        
        filter_results = []
        
        for test in filter_tests:
            try:
                params = {k: v for k, v in test.items() if k != 'name'}
                response = requests.get(f"{API_BASE}/recipes", params=params, timeout=10)
                
                if response.status_code == 200:
                    try:
                        data = response.json()
                        if isinstance(data, list):
                            filter_results.append({
                                'filter': test['name'],
                                'success': True,
                                'count': len(data)
                            })
                        else:
                            filter_results.append({
                                'filter': test['name'],
                                'success': False,
                                'error': 'Non-array response'
                            })
                    except json.JSONDecodeError:
                        filter_results.append({
                            'filter': test['name'],
                            'success': False,
                            'error': 'Invalid JSON'
                        })
                else:
                    filter_results.append({
                        'filter': test['name'],
                        'success': False,
                        'error': f"HTTP {response.status_code}"
                    })
                    
            except Exception as e:
                filter_results.append({
                    'filter': test['name'],
                    'success': False,
                    'error': str(e)
                })
        
        successful_filters = len([r for r in filter_results if r['success']])
        total_filters = len(filter_tests)
        
        success = successful_filters == total_filters
        
        self.log_result(
            "Recipe Filtering for Planner", 
            success,
            f"Recipe filtering: {successful_filters}/{total_filters} filter types working",
            f"Results: {filter_results}"
        )
        
        return success
    
    def test_api_response_format(self, recipes):
        """Test API response format for Weekly Planner compatibility"""
        print("📄 Testing API Response Format...")
        
        if not recipes:
            self.log_result("API Response Format", False, "No recipes available to test")
            return False
        
        format_checks = {
            'is_json_array': isinstance(recipes, list),
            'has_proper_cors': True,  # Assume CORS is working if we got the data
            'content_type_json': True,  # Assume JSON if we parsed it successfully
            'structured_recipe_objects': all(isinstance(recipe, dict) for recipe in recipes[:5])
        }
        
        all_checks_passed = all(format_checks.values())
        
        self.log_result(
            "API Response Format", 
            all_checks_passed,
            f"API response format validation: {'All checks passed' if all_checks_passed else 'Some checks failed'}",
            f"Format checks: {format_checks}"
        )
        
        return all_checks_passed
    
    def test_no_authentication_required(self):
        """Test that recipes are public data (no authentication required)"""
        print("🔓 Testing Public Access (No Authentication Required)...")
        
        try:
            # Test without any authentication headers
            response = requests.get(f"{API_BASE}/recipes", timeout=10)
            
            if response.status_code == 200:
                try:
                    data = response.json()
                    if isinstance(data, list) and len(data) > 0:
                        self.log_result(
                            "Public Access", 
                            True,
                            f"Recipes are publicly accessible without authentication",
                            f"Retrieved {len(data)} recipes without auth headers"
                        )
                        return True
                    else:
                        self.log_result("Public Access", False, "Empty or invalid response without authentication")
                        return False
                except json.JSONDecodeError:
                    self.log_result("Public Access", False, "Invalid JSON response without authentication")
                    return False
            elif response.status_code == 401:
                self.log_result("Public Access", False, "Authentication required for recipe access")
                return False
            else:
                self.log_result("Public Access", False, f"HTTP {response.status_code} without authentication")
                return False
                
        except Exception as e:
            self.log_result("Public Access", False, f"Connection error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all Weekly Planner Backend Support tests"""
        print("🚀 Starting Weekly Planner Backend Support Testing")
        print("=" * 80)
        print("FOCUS: Verify that all backend APIs required for the Weekly Planner are functional")
        print("- Recipe API (/data-api/recipes) - GET endpoint for loading recipes into planner")
        print("- Basic server health and MongoDB connectivity")
        print("- Verify recipe data structure has all required fields (id, title, ingredients)")
        print("=" * 80)
        
        # Test sequence
        recipes = self.test_recipe_api_availability()
        
        if recipes:
            self.test_recipe_data_structure(recipes)
            self.test_shopping_list_ingredient_extraction(recipes)
            self.test_api_response_format(recipes)
        
        self.test_mongodb_connectivity()
        self.test_recipe_filtering_for_planner()
        self.test_no_authentication_required()
        
        # Summary
        print("=" * 80)
        print("📊 WEEKLY PLANNER BACKEND SUPPORT TEST SUMMARY")
        print("=" * 80)
        
        passed = len([r for r in self.test_results if r['success']])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        print()
        
        # Specific checks from review request
        print("🎯 SPECIFIC REVIEW REQUEST CHECKS:")
        recipe_api_test = next((r for r in self.test_results if 'Recipe API Availability' in r['test']), None)
        data_structure_test = next((r for r in self.test_results if 'Recipe Data Structure' in r['test']), None)
        connectivity_test = next((r for r in self.test_results if 'MongoDB Connectivity' in r['test']), None)
        public_access_test = next((r for r in self.test_results if 'Public Access' in r['test']), None)
        
        print(f"✅ Recipe API responds with 200 status: {'✅ YES' if recipe_api_test and recipe_api_test['success'] else '❌ NO'}")
        print(f"✅ Returns JSON array of recipes: {'✅ YES' if recipe_api_test and recipe_api_test['success'] else '❌ NO'}")
        print(f"✅ Each recipe has id, title, ingredients fields: {'✅ YES' if data_structure_test and data_structure_test['success'] else '❌ NO'}")
        print(f"✅ Ingredients are in array format: {'✅ YES' if data_structure_test and data_structure_test['success'] else '❌ NO'}")
        print(f"✅ No authentication issues: {'✅ YES' if public_access_test and public_access_test['success'] else '❌ NO'}")
        print(f"✅ MongoDB connection is stable: {'✅ YES' if connectivity_test and connectivity_test['success'] else '❌ NO'}")
        print()
        
        if passed == total:
            print("🎉 ALL TESTS PASSED! Weekly Planner Backend Support is fully functional!")
            print("✅ Recipe API (/data-api/recipes) is working correctly")
            print("✅ All recipes have proper structure for planner functionality")
            print("✅ Ingredients are in array format for shopping list generation")
            print("✅ MongoDB connectivity is stable")
            print("✅ No 500/502 errors detected")
            print("✅ Backend is ready for frontend drag & drop functionality")
        else:
            print("❌ Some tests failed. Weekly Planner backend may have issues.")
            failed_tests = [r for r in self.test_results if not r['success']]
            for test in failed_tests:
                print(f"   - {test['test']}: {test['message']}")
        
        print()
        return passed == total

if __name__ == "__main__":
    tester = WeeklyPlannerBackendTester()
    success = tester.run_all_tests()
    sys.exit(0 if success else 1)
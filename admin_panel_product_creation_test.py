#!/usr/bin/env python3
"""
Admin Panel Product Creation Backend Testing
===========================================

This script tests the backend functionality for Admin Panel Product Creation,
specifically focusing on the issues mentioned in the review request:

1. Product Creation API endpoints
2. Image upload functionality via Cloudinary
3. RichTextEditor backend support
4. Button functionality through API calls
5. Complete product creation workflow

Focus: Identify why buttons are not working by testing the backend APIs
that the frontend buttons should be calling.
"""

import requests
import json
import base64
import os
import time
from datetime import datetime

# Configuration
BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/data-api"

# Test credentials (admin user)
ADMIN_EMAIL = "admin@ibardamom.com"
ADMIN_PASSWORD = "admin123"

class AdminPanelProductCreationTester:
    def __init__(self):
        self.session = requests.Session()
        self.token = None
        self.test_results = []
        
    def log_test(self, test_name, success, details="", error=None):
        """Log test results"""
        status = "✅ PASS" if success else "❌ FAIL"
        result = {
            "test": test_name,
            "status": status,
            "details": details,
            "error": str(error) if error else None,
            "timestamp": datetime.now().isoformat()
        }
        self.test_results.append(result)
        print(f"{status}: {test_name}")
        if details:
            print(f"   Details: {details}")
        if error:
            print(f"   Error: {error}")
        print()

    def authenticate_admin(self):
        """Test admin authentication - required for product creation"""
        try:
            print("🔐 Testing Admin Authentication...")
            
            auth_data = {
                "email": ADMIN_EMAIL,
                "password": ADMIN_PASSWORD
            }
            
            response = self.session.post(
                f"{API_BASE}/auth/login",
                json=auth_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") and data.get("token"):
                    self.token = data["token"]
                    self.session.headers.update({
                        "Authorization": f"Bearer {self.token}"
                    })
                    self.log_test(
                        "Admin Authentication",
                        True,
                        f"Successfully authenticated as {data.get('user', {}).get('email', 'admin')}"
                    )
                    return True
                else:
                    self.log_test("Admin Authentication", False, "Invalid response format", data)
                    return False
            else:
                self.log_test("Admin Authentication", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Admin Authentication", False, "Network/connection error", e)
            return False

    def test_products_api_get(self):
        """Test GET /data-api/products - List existing products"""
        try:
            print("📦 Testing Products API GET...")
            
            response = self.session.get(f"{API_BASE}/products")
            
            if response.status_code == 200:
                products = response.json()
                if isinstance(products, list):
                    self.log_test(
                        "Products API GET",
                        True,
                        f"Successfully retrieved {len(products)} products"
                    )
                    return True
                else:
                    self.log_test("Products API GET", False, "Response is not a list", products)
                    return False
            else:
                self.log_test("Products API GET", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Products API GET", False, "Network/connection error", e)
            return False

    def test_image_upload_api(self):
        """Test POST /data-api/upload - Image upload functionality"""
        try:
            print("🖼️ Testing Image Upload API...")
            
            # Create a simple test image (1x1 pixel PNG)
            test_image_data = base64.b64decode(
                "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8/5+hHgAHggJ/PchI7wAAAABJRU5ErkJggg=="
            )
            
            # Prepare multipart form data
            files = {
                'file': ('test_product_image.png', test_image_data, 'image/png'),
                'folder': (None, 'products')
            }
            
            response = self.session.post(
                f"{API_BASE}/upload",
                files=files
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") and data.get("url"):
                    self.log_test(
                        "Image Upload API",
                        True,
                        f"Successfully uploaded image: {data.get('url')}"
                    )
                    return data.get("url")
                else:
                    self.log_test("Image Upload API", False, "Invalid response format", data)
                    return None
            else:
                self.log_test("Image Upload API", False, f"HTTP {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_test("Image Upload API", False, "Network/connection error", e)
            return None

    def test_product_creation_api(self, test_image_url=None):
        """Test POST /data-api/products - Create new product"""
        try:
            print("🆕 Testing Product Creation API...")
            
            # Comprehensive product data matching SimpleProductCreator structure
            product_data = {
                "name": "Test Product - Admin Panel Creation",
                "price": 29.99,
                "cost": 15.50,
                "shortDescription": "Test product created via backend API testing",
                "description": "<p>This is a <strong>test product</strong> created during backend testing.</p><p>Features:</p><ul><li>Rich text description</li><li>Multiple variants</li><li>Image support</li></ul>",
                "category": "Test Category",
                "images": [test_image_url] if test_image_url else [],
                "variants": [
                    {"color": "Red", "stock": 10},
                    {"color": "Blue", "stock": 5}
                ],
                "active": True,
                "featured": True,
                "popular": False,
                "productType": "digital",
                "rating": 4.8,
                "reviewCount": 25,
                "features": [
                    "Instant download",
                    "PDF format",
                    "Professional quality",
                    "Money-back guarantee"
                ],
                "idealFor": "Test users and developers",
                "duration": "",
                "delivery": "",
                "sortOrder": 1
            }
            
            response = self.session.post(
                f"{API_BASE}/products",
                json=product_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 201:
                data = response.json()
                if data.get("id") and data.get("name"):
                    profit = data.get("profit", 0)
                    margin = data.get("profitMargin", 0)
                    self.log_test(
                        "Product Creation API",
                        True,
                        f"Successfully created product '{data['name']}' (ID: {data['id']}, Profit: ${profit:.2f}, Margin: {margin:.1f}%)"
                    )
                    return data.get("id")
                else:
                    self.log_test("Product Creation API", False, "Invalid response format", data)
                    return None
            else:
                self.log_test("Product Creation API", False, f"HTTP {response.status_code}", response.text)
                return None
                
        except Exception as e:
            self.log_test("Product Creation API", False, "Network/connection error", e)
            return None

    def test_product_update_api(self, product_id):
        """Test PUT /data-api/products - Update existing product"""
        try:
            print("✏️ Testing Product Update API...")
            
            update_data = {
                "name": "Updated Test Product - Admin Panel",
                "price": 34.99,
                "cost": 18.00,
                "description": "<p>This product has been <strong>updated</strong> via API testing.</p><p>New features:</p><ul><li>Updated pricing</li><li>Enhanced description</li><li>Additional variants</li></ul>",
                "variants": [
                    {"color": "Red", "stock": 15},
                    {"color": "Blue", "stock": 8},
                    {"color": "Green", "stock": 12}
                ],
                "features": [
                    "Instant download",
                    "PDF format", 
                    "Professional quality",
                    "Money-back guarantee",
                    "Updated content"
                ]
            }
            
            response = self.session.put(
                f"{API_BASE}/products?id={product_id}",
                json=update_data,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") == product_id:
                    profit = data.get("profit", 0)
                    margin = data.get("profitMargin", 0)
                    self.log_test(
                        "Product Update API",
                        True,
                        f"Successfully updated product '{data['name']}' (New Profit: ${profit:.2f}, Margin: {margin:.1f}%)"
                    )
                    return True
                else:
                    self.log_test("Product Update API", False, "Invalid response format", data)
                    return False
            else:
                self.log_test("Product Update API", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Product Update API", False, "Network/connection error", e)
            return False

    def test_product_retrieval_api(self, product_id):
        """Test GET /data-api/products?id=X - Get single product"""
        try:
            print("🔍 Testing Product Retrieval API...")
            
            response = self.session.get(f"{API_BASE}/products?id={product_id}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("id") == product_id:
                    variants_count = len(data.get("variants", []))
                    features_count = len(data.get("features", []))
                    self.log_test(
                        "Product Retrieval API",
                        True,
                        f"Successfully retrieved product '{data['name']}' ({variants_count} variants, {features_count} features)"
                    )
                    return True
                else:
                    self.log_test("Product Retrieval API", False, "Invalid response format", data)
                    return False
            else:
                self.log_test("Product Retrieval API", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Product Retrieval API", False, "Network/connection error", e)
            return False

    def test_product_deletion_api(self, product_id):
        """Test DELETE /data-api/products?id=X - Delete product"""
        try:
            print("🗑️ Testing Product Deletion API...")
            
            response = self.session.delete(f"{API_BASE}/products?id={product_id}")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("message") and "eliminado" in data.get("message", "").lower():
                    self.log_test(
                        "Product Deletion API",
                        True,
                        f"Successfully deleted product (ID: {product_id})"
                    )
                    return True
                else:
                    self.log_test("Product Deletion API", False, "Invalid response format", data)
                    return False
            else:
                self.log_test("Product Deletion API", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("Product Deletion API", False, "Network/connection error", e)
            return False

    def test_rich_text_editor_support(self):
        """Test backend support for RichTextEditor content"""
        try:
            print("📝 Testing RichTextEditor Backend Support...")
            
            # Test product with rich HTML content (as would come from RichTextEditor)
            rich_content_product = {
                "name": "Rich Content Test Product",
                "price": 19.99,
                "cost": 8.00,
                "shortDescription": "Testing rich text editor integration",
                "description": """
                <h2 style="color: #647863; font-size: 1.875rem; font-weight: 600; margin-top: 2rem; margin-bottom: 1rem; border-bottom: 2px solid #E9A178; padding-bottom: 0.5rem;">Rich Text Features</h2>
                <p>This product description contains <strong>rich formatting</strong> from the RichTextEditor:</p>
                <ul>
                    <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #647863; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px; vertical-align: middle;">✓</span>Checkmarks with brand color</li>
                    <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #647863; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px; vertical-align: middle;">✓</span>Professional formatting</li>
                    <li><span style="display: inline-block; width: 16px; height: 16px; background-color: #647863; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px; vertical-align: middle;">✓</span>HTML content preservation</li>
                </ul>
                <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; border-left: 4px solid #647863; margin: 1rem 0;">
                    <h3 style="color: #647863; margin-top: 0;">Important Features:</h3>
                    <ul>
                        <li><strong>Rich Text:</strong> Full HTML support</li>
                        <li><strong>Checkmarks:</strong> Brand color integration</li>
                    </ul>
                </div>
                """,
                "category": "Rich Text Test",
                "features": [
                    "Rich HTML content",
                    "Checkmark integration", 
                    "Brand color support",
                    "Professional formatting"
                ],
                "active": True
            }
            
            response = self.session.post(
                f"{API_BASE}/products",
                json=rich_content_product,
                headers={"Content-Type": "application/json"}
            )
            
            if response.status_code == 201:
                data = response.json()
                if data.get("id") and "Rich Text Features" in data.get("description", ""):
                    self.log_test(
                        "RichTextEditor Backend Support",
                        True,
                        f"Successfully created product with rich HTML content (ID: {data['id']})"
                    )
                    # Clean up test product
                    self.session.delete(f"{API_BASE}/products?id={data['id']}")
                    return True
                else:
                    self.log_test("RichTextEditor Backend Support", False, "Rich content not preserved", data)
                    return False
            else:
                self.log_test("RichTextEditor Backend Support", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_test("RichTextEditor Backend Support", False, "Network/connection error", e)
            return False

    def test_button_functionality_simulation(self):
        """Test the backend APIs that frontend buttons should call"""
        try:
            print("🔘 Testing Button Functionality (Backend API Calls)...")
            
            # Simulate what happens when user clicks buttons in SimpleProductCreator
            test_scenarios = []
            
            # 1. Test "Agregar Check" button functionality (insertCheckmark)
            # This should work if RichTextEditor can send HTML content to backend
            checkmark_test = {
                "name": "Checkmark Button Test",
                "price": 15.99,
                "cost": 7.00,
                "description": '<p>Testing checkmark insertion: <span style="display: inline-block; width: 16px; height: 16px; background-color: #647863; border-radius: 50%; text-align: center; line-height: 16px; color: white; font-size: 10px; font-weight: bold; margin-right: 6px; vertical-align: middle;">✓</span>Checkmark added successfully</p>',
                "category": "Button Test"
            }
            
            # 2. Test "Agregar" button for features (addFeature)
            feature_test = {
                "name": "Feature Button Test", 
                "price": 20.99,
                "cost": 10.00,
                "features": [
                    "Feature added via addFeature button",
                    "Second feature added",
                    "Third feature added"
                ],
                "category": "Button Test"
            }
            
            # 3. Test "Agregar Color" button for variants (addVariant)
            variant_test = {
                "name": "Variant Button Test",
                "price": 25.99, 
                "cost": 12.00,
                "variants": [
                    {"color": "Red", "stock": 10},
                    {"color": "Blue", "stock": 15},
                    {"color": "Green", "stock": 8}
                ],
                "category": "Button Test"
            }
            
            # 4. Test image upload button functionality
            image_url = self.test_image_upload_api()
            image_test = {
                "name": "Image Button Test",
                "price": 30.99,
                "cost": 15.00,
                "images": [image_url] if image_url else [],
                "category": "Button Test"
            }
            
            test_scenarios = [
                ("Checkmark Button (insertCheckmark)", checkmark_test),
                ("Feature Button (addFeature)", feature_test), 
                ("Variant Button (addVariant)", variant_test),
                ("Image Upload Button", image_test)
            ]
            
            successful_tests = 0
            created_products = []
            
            for test_name, test_data in test_scenarios:
                try:
                    response = self.session.post(
                        f"{API_BASE}/products",
                        json=test_data,
                        headers={"Content-Type": "application/json"}
                    )
                    
                    if response.status_code == 201:
                        data = response.json()
                        if data.get("id"):
                            successful_tests += 1
                            created_products.append(data["id"])
                            print(f"   ✅ {test_name}: Backend API working correctly")
                        else:
                            print(f"   ❌ {test_name}: Invalid response format")
                    else:
                        print(f"   ❌ {test_name}: HTTP {response.status_code}")
                        
                except Exception as e:
                    print(f"   ❌ {test_name}: Error - {e}")
            
            # Clean up test products
            for product_id in created_products:
                try:
                    self.session.delete(f"{API_BASE}/products?id={product_id}")
                except:
                    pass
            
            if successful_tests == len(test_scenarios):
                self.log_test(
                    "Button Functionality (Backend APIs)",
                    True,
                    f"All {successful_tests}/{len(test_scenarios)} button-related backend APIs working correctly"
                )
                return True
            else:
                self.log_test(
                    "Button Functionality (Backend APIs)",
                    False,
                    f"Only {successful_tests}/{len(test_scenarios)} button-related backend APIs working"
                )
                return False
                
        except Exception as e:
            self.log_test("Button Functionality (Backend APIs)", False, "Network/connection error", e)
            return False

    def run_comprehensive_test(self):
        """Run all tests in sequence"""
        print("🚀 Starting Admin Panel Product Creation Backend Testing")
        print("=" * 70)
        
        # Test 1: Admin Authentication
        if not self.authenticate_admin():
            print("❌ Cannot proceed without admin authentication")
            return False
        
        # Test 2: Products API GET
        self.test_products_api_get()
        
        # Test 3: Image Upload API
        test_image_url = self.test_image_upload_api()
        
        # Test 4: Product Creation API
        product_id = self.test_product_creation_api(test_image_url)
        
        if product_id:
            # Test 5: Product Update API
            self.test_product_update_api(product_id)
            
            # Test 6: Product Retrieval API
            self.test_product_retrieval_api(product_id)
            
            # Test 7: Product Deletion API
            self.test_product_deletion_api(product_id)
        
        # Test 8: RichTextEditor Support
        self.test_rich_text_editor_support()
        
        # Test 9: Button Functionality Simulation
        self.test_button_functionality_simulation()
        
        # Generate summary
        self.generate_test_summary()
        
        return True

    def generate_test_summary(self):
        """Generate comprehensive test summary"""
        print("\n" + "=" * 70)
        print("📊 ADMIN PANEL PRODUCT CREATION BACKEND TEST SUMMARY")
        print("=" * 70)
        
        total_tests = len(self.test_results)
        passed_tests = len([r for r in self.test_results if "✅ PASS" in r["status"]])
        failed_tests = total_tests - passed_tests
        
        print(f"Total Tests: {total_tests}")
        print(f"Passed: {passed_tests} ✅")
        print(f"Failed: {failed_tests} ❌")
        print(f"Success Rate: {(passed_tests/total_tests)*100:.1f}%")
        print()
        
        # Detailed results
        print("DETAILED RESULTS:")
        print("-" * 50)
        for result in self.test_results:
            print(f"{result['status']}: {result['test']}")
            if result['details']:
                print(f"   Details: {result['details']}")
            if result['error']:
                print(f"   Error: {result['error']}")
            print()
        
        # Analysis for button issues
        print("🔍 BUTTON FUNCTIONALITY ANALYSIS:")
        print("-" * 50)
        
        button_related_tests = [
            "RichTextEditor Backend Support",
            "Button Functionality (Backend APIs)",
            "Image Upload API",
            "Product Creation API",
            "Product Update API"
        ]
        
        button_test_results = [r for r in self.test_results if r['test'] in button_related_tests]
        button_passed = len([r for r in button_test_results if "✅ PASS" in r['status']])
        
        if button_passed == len(button_test_results):
            print("✅ All backend APIs supporting button functionality are working correctly.")
            print("   If buttons are not working in the frontend, the issue is likely:")
            print("   1. Frontend JavaScript errors preventing onClick handlers")
            print("   2. State management issues in React components")
            print("   3. Component re-rendering causing focus loss")
            print("   4. Missing event handlers or incorrect function bindings")
        else:
            print("❌ Some backend APIs supporting button functionality have issues.")
            print("   This could explain why buttons are not working properly.")
        
        print("\n" + "=" * 70)

def main():
    """Main test execution"""
    tester = AdminPanelProductCreationTester()
    
    try:
        success = tester.run_comprehensive_test()
        
        if success:
            print("🎉 Backend testing completed successfully!")
        else:
            print("⚠️ Backend testing completed with issues.")
            
    except KeyboardInterrupt:
        print("\n⚠️ Testing interrupted by user")
    except Exception as e:
        print(f"\n❌ Unexpected error during testing: {e}")

if __name__ == "__main__":
    main()
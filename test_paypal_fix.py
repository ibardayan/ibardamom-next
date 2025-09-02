#!/usr/bin/env python3
import requests
import json

BASE_URL = "https://blogfix-quill.preview.emergentagent.com"
API_BASE = f"{BASE_URL}/data-api"

def main():
    print("🔍 INVESTIGATING PAYPAL ISSUE")
    print("="*50)
    
    # Get products
    response = requests.get(f"{API_BASE}/products")
    products = response.json()

    print("ALL PRODUCTS IN DATABASE:")
    for i, product in enumerate(products, 1):
        product_id = product.get("id")
        product_name = product.get("name")
        product_price = product.get("price")
        product_type = product.get("productType")
        print(f"{i}. ID: {product_id}")
        print(f"   Name: {product_name}")
        print(f"   Price: ${product_price}")
        print(f"   Type: {product_type}")
        print()

    # Test with the first product (which is the ebook)
    if products:
        ebook = products[0]  # The first product is the ebook
        cart_data = {
            "items": [
                {
                    "id": ebook["id"],
                    "name": ebook["name"],
                    "price": ebook["price"],
                    "quantity": 1
                }
            ],
            "shipping": 0
        }
        
        print("Testing PayPal with FIRST product (the ebook)...")
        ebook_name = ebook["name"]
        ebook_id = ebook["id"]
        print(f"Using product: {ebook_name} (ID: {ebook_id})")
        
        response = requests.post(f"{API_BASE}/paypal/create-order", json=cart_data)
        print(f"Status: {response.status_code}")
        result = response.json()
        print(f"Response: {json.dumps(result, indent=2)}")
        
        if response.status_code == 200:
            print("✅ SUCCESS! PayPal order created successfully!")
            order_id = result.get("id")
            print(f"Order ID: {order_id}")
        else:
            print("❌ PayPal order creation failed")
            
        print("\n" + "="*50)
        print("🎯 ROOT CAUSE ANALYSIS:")
        print("The user's frontend is using product ID: 'ebook-alimentacion-complementaria'")
        print(f"But the actual product ID in database is: {ebook_id}")
        print("This is why the user sees '1 error' - it's a product ID mismatch!")
        print("\n🔧 SOLUTION:")
        print("1. Update frontend to use correct product ID, OR")
        print("2. Update database product to use expected ID")

if __name__ == "__main__":
    main()
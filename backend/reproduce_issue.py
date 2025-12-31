import requests
import json

BASE_URL = 'http://localhost:5000/api'

def test_login_flow():
    print("1. Creating test user/logging in...")
    email = "test_login_repro@example.com"
    password = "password123"
    
    # Try creating user first
    try:
        requests.post(f"{BASE_URL}/auth/register", json={
            "email": email,
            "password": password,
            "full_name": "Test User",
            "role": "student"
        })
    except:
        pass # User might exist

    # Login
    response = requests.post(f"{BASE_URL}/auth/login", json={
        "email": email,
        "password": password
    })
    
    if response.status_code != 200:
        print(f"FAILED: Login failed: {response.text}")
        return

    data = response.json()
    token = data.get('access_token')
    print(f"SUCCESS: Login successful. Token obtained.")

    # Test Protected Route
    print("\n2. Testing protected route /connections/pending...")
    headers = {"Authorization": f"Bearer {token}"}
    
    try:
        protected_res = requests.get(f"{BASE_URL}/connections/pending", headers=headers)
        print(f"Status Code: {protected_res.status_code}")
        if protected_res.status_code == 200:
            print("SUCCESS: Protected route accessed.")
        elif protected_res.status_code == 401:
            print("FAILED: Protected route returned 401 Unauthorized immediately after login.")
            print(f"Response: {protected_res.text}")
        else:
            print(f"FAILED: Protected route returned {protected_res.status_code}")
    except Exception as e:
        print(f"ERROR: {e}")

    # Test OPTIONS Request (Simulate Preflight)
    print("\n3. Testing OPTIONS request for CORS check...")
    try:
        options_res = requests.options(f"{BASE_URL}/connections/pending", headers={
            "Access-Control-Request-Method": "GET",
            "Origin": "http://localhost:5173"
        })
        print(f"OPTIONS Status Code: {options_res.status_code}")
        print(f"Headers: {options_res.headers}")
        
        if options_res.status_code not in [200, 204]:
            print("WARNING: OPTIONS request failed (likely 405 Method Not Allowed).")
            print("This causes browser CORS errors.")
    except Exception as e:
        print(f"ERROR: {e}")

if __name__ == "__main__":
    test_login_flow()

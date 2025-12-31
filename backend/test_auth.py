"""
Authentication Test Script
Tests the registration and login endpoints
"""
import requests
import json

API_BASE = "http://localhost:5000/api/auth"

def print_section(title):
    print(f"\n{'='*50}")
    print(f"  {title}")
    print('='*50)

def test_register(email, password, full_name, role):
    """Test user registration"""
    url = f"{API_BASE}/register"
    payload = {
        "email": email,
        "password": password,
        "full_name": full_name,
        "role": role
    }
    
    print(f"\nRegistering: {email} as {role}")
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status: {response.status_code}")
        print(f"Response: {response.json()}")
        return response.status_code == 201
    except requests.exceptions.ConnectionError:
        print("❌ ERROR: Cannot connect to backend. Is it running on port 5000?")
        return False
    except Exception as e:
        print(f"❌ ERROR: {e}")
        return False

def test_login(email, password):
    """Test user login"""
    url = f"{API_BASE}/login"
    payload = {
        "email": email,
        "password": password
    }
    
    print(f"\nLogging in: {email}")
    print(f"Payload: {json.dumps(payload, indent=2)}")
    
    try:
        response = requests.post(url, json=payload)
        print(f"Status: {response.status_code}")
        data = response.json()
        print(f"Response: {json.dumps(data, indent=2)}")
        
        if response.status_code == 200:
            print(f"✓ Login successful!")
            print(f"  Token: {data.get('access_token', 'N/A')[:50]}...")
            print(f"  User: {data.get('user', {}).get('full_name')} ({data.get('user', {}).get('role')})")
            return True
        else:
            print(f"✗ Login failed: {data.get('message')}")
            return False
    except requests.exceptions.ConnectionError:
        print("❌ ERROR: Cannot connect to backend. Is it running on port 5000?")
        return False
    except Exception as e:
        print(f"❌ ERROR: {e}")
        return False

if __name__ == "__main__":
    print_section("AUTHENTICATION TEST SCRIPT")
    
    # Test data
    test_student = {
        "email": "test.student@example.com",
        "password": "password123",
        "full_name": "Test Student",
        "role": "student"
    }
    
    test_alumni = {
        "email": "test.alumni@example.com",
        "password": "password123",
        "full_name": "Test Alumni",
        "role": "alumni"
    }
    
    # Test 1: Register Student
    print_section("TEST 1: Register Student")
    test_register(**test_student)
    
    # Test 2: Register Alumni
    print_section("TEST 2: Register Alumni")
    test_register(**test_alumni)
    
    # Test 3: Try to register duplicate (should fail with 400)
    print_section("TEST 3: Duplicate Registration (Should Fail)")
    test_register(**test_student)
    
    # Test 4: Login Student
    print_section("TEST 4: Login Student")
    test_login(test_student["email"], test_student["password"])
    
    # Test 5: Login Alumni
    print_section("TEST 5: Login Alumni")
    test_login(test_alumni["email"], test_alumni["password"])
    
    # Test 6: Login with wrong password (should fail with 401)
    print_section("TEST 6: Wrong Password (Should Fail)")
    test_login(test_student["email"], "wrongpassword")
    
    # Test 7: Login with non-existent user (should fail with 401)
    print_section("TEST 7: Non-existent User (Should Fail)")
    test_login("nobody@example.com", "password123")
    
    print_section("TESTS COMPLETE")

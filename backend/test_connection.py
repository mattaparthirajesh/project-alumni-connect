import requests
import json
import random
import string

BASE_URL = 'http://localhost:5000/api'

def get_random_string(length=8):
    return ''.join(random.choices(string.ascii_lowercase + string.digits, k=length))

def register_user(email, password, name, role):
    url = f"{BASE_URL}/auth/register"
    data = {
        "email": email,
        "password": password,
        "full_name": name,
        "role": role
    }
    response = requests.post(url, json=data)
    return response

def login_user(email, password):
    url = f"{BASE_URL}/auth/login"
    data = {
        "email": email,
        "password": password
    }
    response = requests.post(url, json=data)
    if response.status_code == 200:
        return response.json()['access_token']
    return None

def test_connection_flow():
    # 1. Create Users
    student_email = f"student_{get_random_string()}@test.com"
    alumni_email = f"alumni_{get_random_string()}@test.com"
    password = "password123"

    print(f"DTO: Registering Student {student_email}...")
    reg_student = register_user(student_email, password, "Test Student", "student")
    if reg_student.status_code != 201:
        print(f"Failed to register student: {reg_student.text}")
        return

    print(f"DTO: Registering Alumni {alumni_email}...")
    reg_alumni = register_user(alumni_email, password, "Test Alumni", "alumni")
    if reg_alumni.status_code != 201:
        print(f"Failed to register alumni: {reg_alumni.text}")
        return
    
    # Get IDs (assuming register returns user data or we can get it from login/me)
    # Actually register returns user dict usually? Let's check auth.py. 
    # Usually it returns {"message": "User registered successfully", "user": {...}} or just message.
    # We'll login and get ID from /me or assume register returns it.
    
    # Login
    print("DTO: Logging in...")
    student_token = login_user(student_email, password)
    alumni_token = login_user(alumni_email, password)
    
    if not student_token or not alumni_token:
        print("Failed to login.")
        return

    # Get User IDs
    headers_student = {"Authorization": f"Bearer {student_token}"}
    headers_alumni = {"Authorization": f"Bearer {alumni_token}"}

    student_res = requests.get(f"{BASE_URL}/users/me", headers=headers_student)
    student_id = student_res.json()['id']
    
    alumni_res = requests.get(f"{BASE_URL}/users/me", headers=headers_alumni)
    alumni_id = alumni_res.json()['id']
    
    print(f"Student ID: {student_id}, Alumni ID: {alumni_id}")

    # 2. Alumni sends request to Student
    print("DTO: Alumni sending connection request...")
    conn_data = {"receiver_id": student_id, "message": "Let's connect!"}
    send_res = requests.post(f"{BASE_URL}/connections/", json=conn_data, headers=headers_alumni)
    
    if send_res.status_code != 201:
        print(f"Failed to send connection: {send_res.status_code} {send_res.text}")
        return
    
    print("Connection request sent successfully.")

    # 3. Student checks pending requests
    print("DTO: Student checking pending requests...")
    pending_res = requests.get(f"{BASE_URL}/connections/pending", headers=headers_student)
    pending_data = pending_res.json()
    
    if not pending_data:
        print("No pending requests found!")
        return
    
    connection_id = pending_data[0]['id']
    print(f"Found pending connection ID: {connection_id}")

    # 4. Student accepts request
    print(f"DTO: Student accepting connection {connection_id}...")
    accept_data = {"status": "accepted"}
    accept_res = requests.put(f"{BASE_URL}/connections/{connection_id}", json=accept_data, headers=headers_student)
    
    if accept_res.status_code == 200:
        print("SUCCESS: Connection accepted!")
        print(accept_res.json())
    else:
        print(f"FAILURE: Failed to accept connection. Status: {accept_res.status_code}")
        print(accept_res.text)

if __name__ == "__main__":
    test_connection_flow()

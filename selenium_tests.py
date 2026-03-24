"""
Selenium Automation Tests for Food Donation & Rescue System
Tests: Valid Login, Invalid Login, Add Food without Name,
       Add Food without Quantity, Accept Food
"""

import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.support.ui import WebDriverWait, Select
from selenium.webdriver.support import expected_conditions as EC

BASE_URL = "http://localhost:3000"


def get_driver():
    """Create and return a Chrome WebDriver instance."""
    options = Options()
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")
    options.add_argument("--start-maximized")
    driver = webdriver.Chrome(options=options)
    driver.implicitly_wait(5)
    return driver


def setup_test_users(driver):
    """Register restaurant and home users for testing."""
    # Register restaurant user
    driver.get(f"{BASE_URL}/register")
    time.sleep(1)

    driver.find_element(By.ID, "username").clear()
    driver.find_element(By.ID, "username").send_keys("testrestaurant")

    driver.find_element(By.ID, "password").clear()
    driver.find_element(By.ID, "password").send_keys("test123456")

    role_select = Select(driver.find_element(By.ID, "role"))
    role_select.select_by_value("restaurant")

    driver.find_element(By.ID, "location").clear()
    driver.find_element(By.ID, "location").send_keys("Chennai")

    driver.find_element(By.ID, "register-btn").click()
    time.sleep(2)

    # Register home user
    driver.get(f"{BASE_URL}/register")
    time.sleep(1)

    driver.find_element(By.ID, "username").clear()
    driver.find_element(By.ID, "username").send_keys("testhome")

    driver.find_element(By.ID, "password").clear()
    driver.find_element(By.ID, "password").send_keys("test123456")

    role_select = Select(driver.find_element(By.ID, "role"))
    role_select.select_by_value("home")

    driver.find_element(By.ID, "location").clear()
    driver.find_element(By.ID, "location").send_keys("Chennai")

    driver.find_element(By.ID, "register-btn").click()
    time.sleep(2)


# ========== TEST CASE 1: Valid Login ==========
def test_valid_login(driver):
    """
    Test Case 1: Valid Login
    Input: Valid credentials (testrestaurant / test123456)
    Expected: Dashboard loads successfully
    """
    print("\n--- Test Case 1: Valid Login ---")
    try:
        driver.get(f"{BASE_URL}/login")
        time.sleep(1)

        driver.find_element(By.ID, "username").clear()
        driver.find_element(By.ID, "username").send_keys("testrestaurant")

        driver.find_element(By.ID, "password").clear()
        driver.find_element(By.ID, "password").send_keys("test123456")

        driver.find_element(By.ID, "login-btn").click()
        time.sleep(2)

        # Check if redirected to restaurant dashboard
        WebDriverWait(driver, 5).until(
            EC.url_contains("/restaurant-dashboard")
        )

        if "/restaurant-dashboard" in driver.current_url:
            print("Test Case 1: Valid Login => PASS")
        else:
            print("Test Case 1: Valid Login => FAIL")

        # Logout
        driver.find_element(By.ID, "logout-btn").click()
        time.sleep(1)

    except Exception as e:
        print(f"Test Case 1: Valid Login => FAIL ({e})")


# ========== TEST CASE 2: Invalid Login ==========
def test_invalid_login(driver):
    """
    Test Case 2: Invalid Login
    Input: Wrong password
    Expected: Error message displayed
    """
    print("\n--- Test Case 2: Invalid Login ---")
    try:
        driver.get(f"{BASE_URL}/login")
        time.sleep(1)

        driver.find_element(By.ID, "username").clear()
        driver.find_element(By.ID, "username").send_keys("testrestaurant")

        driver.find_element(By.ID, "password").clear()
        driver.find_element(By.ID, "password").send_keys("wrongpassword")

        driver.find_element(By.ID, "login-btn").click()
        time.sleep(2)

        error_msg = WebDriverWait(driver, 5).until(
            EC.presence_of_element_located((By.ID, "error-msg"))
        )

        if error_msg.is_displayed() and "Invalid credentials" in error_msg.text:
            print("Test Case 2: Invalid Login => PASS")
        else:
            print("Test Case 2: Invalid Login => FAIL")

    except Exception as e:
        print(f"Test Case 2: Invalid Login => FAIL ({e})")


# ========== TEST CASE 3: Add Food WITHOUT Food Name ==========
def test_add_food_without_name(driver):
    """
    Test Case 3: Add Food WITHOUT Food Name
    Input: Leave food_name empty, enter quantity
    Expected: Success - food added with name shown as 'Mixed Food'
    """
    print("\n--- Test Case 3: Add Food WITHOUT Food Name ---")
    try:
        # Login as restaurant
        driver.get(f"{BASE_URL}/login")
        time.sleep(1)

        driver.find_element(By.ID, "username").clear()
        driver.find_element(By.ID, "username").send_keys("testrestaurant")

        driver.find_element(By.ID, "password").clear()
        driver.find_element(By.ID, "password").send_keys("test123456")

        driver.find_element(By.ID, "login-btn").click()
        time.sleep(2)

        # Leave food name empty, enter quantity
        food_name_field = driver.find_element(By.ID, "food-name")
        food_name_field.clear()

        quantity_field = driver.find_element(By.ID, "quantity")
        quantity_field.clear()
        quantity_field.send_keys("10 plates")

        driver.find_element(By.ID, "add-food-btn").click()
        time.sleep(2)

        success_msg = WebDriverWait(driver, 5).until(
            EC.presence_of_element_located((By.ID, "success-msg"))
        )

        if success_msg.is_displayed() and "Food added successfully" in success_msg.text:
            print("Test Case 3: Add Food WITHOUT Food Name => PASS")
        else:
            print("Test Case 3: Add Food WITHOUT Food Name => FAIL")

        # Logout
        driver.find_element(By.ID, "logout-btn").click()
        time.sleep(1)

    except Exception as e:
        print(f"Test Case 3: Add Food WITHOUT Food Name => FAIL ({e})")


# ========== TEST CASE 4: Add Food WITHOUT Quantity ==========
def test_add_food_without_quantity(driver):
    """
    Test Case 4: Add Food WITHOUT Quantity
    Input: Enter food_name, leave quantity empty
    Expected: Error 'Quantity is required'
    """
    print("\n--- Test Case 4: Add Food WITHOUT Quantity ---")
    try:
        # Login as restaurant
        driver.get(f"{BASE_URL}/login")
        time.sleep(1)

        driver.find_element(By.ID, "username").clear()
        driver.find_element(By.ID, "username").send_keys("testrestaurant")

        driver.find_element(By.ID, "password").clear()
        driver.find_element(By.ID, "password").send_keys("test123456")

        driver.find_element(By.ID, "login-btn").click()
        time.sleep(2)

        # Enter food name, leave quantity empty
        food_name_field = driver.find_element(By.ID, "food-name")
        food_name_field.clear()
        food_name_field.send_keys("Biryani")

        quantity_field = driver.find_element(By.ID, "quantity")
        quantity_field.clear()

        driver.find_element(By.ID, "add-food-btn").click()
        time.sleep(2)

        error_msg = WebDriverWait(driver, 5).until(
            EC.presence_of_element_located((By.ID, "error-msg"))
        )

        if error_msg.is_displayed() and "Quantity is required" in error_msg.text:
            print("Test Case 4: Add Food WITHOUT Quantity => PASS")
        else:
            print("Test Case 4: Add Food WITHOUT Quantity => FAIL")

        # Logout
        driver.find_element(By.ID, "logout-btn").click()
        time.sleep(1)

    except Exception as e:
        print(f"Test Case 4: Add Food WITHOUT Quantity => FAIL ({e})")


# ========== TEST CASE 5: Accept Food ==========
def test_accept_food(driver):
    """
    Test Case 5: Accept Food
    Input: Login as home user, click Accept
    Expected: Status changes to 'Accepted', food removed from list
    """
    print("\n--- Test Case 5: Accept Food ---")
    try:
        # Login as home user
        driver.get(f"{BASE_URL}/login")
        time.sleep(1)

        driver.find_element(By.ID, "username").clear()
        driver.find_element(By.ID, "username").send_keys("testhome")

        driver.find_element(By.ID, "password").clear()
        driver.find_element(By.ID, "password").send_keys("test123456")

        driver.find_element(By.ID, "login-btn").click()
        time.sleep(2)

        # Check if on home dashboard
        WebDriverWait(driver, 5).until(
            EC.url_contains("/home-dashboard")
        )

        # Find and click the first Accept button
        accept_btn = WebDriverWait(driver, 5).until(
            EC.element_to_be_clickable((By.CLASS_NAME, "accept-btn"))
        )
        accept_btn.click()
        time.sleep(2)

        status_msg = WebDriverWait(driver, 5).until(
            EC.presence_of_element_located((By.ID, "status-msg"))
        )

        if status_msg.is_displayed() and "Food accepted successfully" in status_msg.text:
            print("Test Case 5: Accept Food => PASS")
        else:
            print("Test Case 5: Accept Food => FAIL")

        # Logout
        driver.find_element(By.ID, "logout-btn").click()
        time.sleep(1)

    except Exception as e:
        print(f"Test Case 5: Accept Food => FAIL ({e})")


# ========== MAIN ==========
if __name__ == "__main__":
    print("=" * 50)
    print("Food Donation & Rescue System - Selenium Tests")
    print("=" * 50)

    driver = get_driver()

    try:
        # Setup: Register test users
        print("\n[Setup] Registering test users...")
        setup_test_users(driver)
        print("[Setup] Done.\n")

        # Run all test cases
        test_valid_login(driver)
        test_invalid_login(driver)
        test_add_food_without_name(driver)
        test_add_food_without_quantity(driver)
        test_accept_food(driver)

    finally:
        print("\n" + "=" * 50)
        print("All tests completed.")
        print("=" * 50)
        time.sleep(2)
        driver.quit()

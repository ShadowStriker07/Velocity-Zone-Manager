print("Step 1: app.py started")

from app import create_app

print("Step 2: create_app imported")

app = create_app()

print("Step 3: Flask app created")

if __name__ == "__main__":
    print("Step 4: Running server...")
    app.run(host="0.0.0.0", port=5000, debug=True)

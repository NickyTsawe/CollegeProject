from flask import Flask, request, render_template, jsonify, send_from_directory
import mysql.connector
import qrcode
import uuid
import os
import socket
import threading
import time
import subprocess
import pandas as pd
from send_certificate import generate_certificate
from werkzeug.utils import secure_filename
from flask_cors import CORS, cross_origin


app = Flask(__name__, static_folder="static")
CORS(app,)

# QR storage directory
QR_FOLDER = "static/qrs/"
if not os.path.exists(QR_FOLDER):
    os.makedirs(QR_FOLDER)

try:
    db = mysql.connector.connect(
        host="localhost",
        user="root",  # Your MySQL username
        password="",  # Your MySQL password (leave empty if no password set)
        database="qr_scanner_db"  # The database you're using
    )
    cursor = db.cursor()
    print("Successfully connected to MySQL database!")
except mysql.connector.Error as err:
    print(f"Error: {err}")

UPLOAD_FOLDER = 'uploads'
if not os.path.exists(UPLOAD_FOLDER):
    os.makedirs(UPLOAD_FOLDER)

app.config['UPLOAD_FOLDER'] = UPLOAD_FOLDER

# Function to get local IP dynamically
def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip_address = s.getsockname()[0]
        s.close()
        return ip_address
    except Exception:
        return "localhost"

# Generate a new QR function
def generate_qr():
    local_ip = get_local_ip()
    qr_id = str(uuid.uuid4())
    qr_url = f"http://{local_ip}:5000/form/{qr_id}"

    try:
        cursor.execute("INSERT INTO users (qr_id, scanned, expired) VALUES (%s, 0, 0)", (qr_id,))
        db.commit()
        print("[GENERATED] New QR:", qr_id)
    except mysql.connector.Error as err:
        print("[ERROR] Database error:", err)

    qr = qrcode.make(qr_url)
    qr_path = os.path.join(QR_FOLDER, f"{qr_id}.png")
    qr.save(qr_path)

    return qr_id, qr_path

# Initialize first QR
global current_qr_id, current_qr_path
current_qr_id, current_qr_path = generate_qr()

@app.route("/get_ip")
def get_ip():
    ip = get_local_ip()  # This is your function that gets the local IP
    return jsonify({"ip": ip})

# This will make sure Flask serves the index.html from the 'static' directory
@app.route('/qr')
def serve_qr_page():
    return render_template("index.html", qr_path=current_qr_path)

@app.route("/check_qr_update")
def check_qr_update():
    return jsonify({"qr_path": current_qr_path})

@app.route("/form/<qr_id>", methods=["GET", "POST"])
def form(qr_id):
    global current_qr_id, current_qr_path

    print(f"\n[SCAN] QR Code Scanned: {qr_id}")

    try:
        cursor.execute("SELECT scanned, expired FROM users WHERE qr_id=%s", (qr_id,))
        result = cursor.fetchone()
    except mysql.connector.Error as err:
        print(f"[DB ERROR] Failed to fetch QR data: {err}")
        return "Server error while processing QR code", 500

    if not result:
        print("[INVALID] QR Code not found in database.")
        return "Invalid QR Code!", 400

    scanned, expired = result
    print(f"[INFO] Database Record - Scanned: {scanned}, Expired: {expired}")

    if expired == 1:
        print("[EXPIRED] QR Code has already expired.")
        return "This QR Code is Expired", 400

    if scanned == 0:
        print("[PROCESS] Marking QR as scanned...")
        cursor.execute("UPDATE users SET scanned=1 WHERE qr_id=%s", (qr_id,))
        db.commit()

        # Generate a new QR for next user
        current_qr_id, current_qr_path = generate_qr()
        print(f"[NEW QR] Generated QR ID: {current_qr_id}")

    if request.method == "POST":
        name = request.form.get("name")
        email = request.form.get("email")

        if not name or not email:
            print("[ERROR] Missing name or email from form.")
            return "Name and Email are required!", 400

        print(f"[SUBMIT] Name: {name}, Email: {email}")
        cursor.execute("UPDATE users SET name=%s, email=%s, expired=1 WHERE qr_id=%s", (name, email, qr_id))
        db.commit()
        print(f"[SUCCESS] Submission complete. QR {qr_id} marked as expired.")
        
        # Generate and send the certificate after submission
        generate_certificate(name, email, user_id)

        return "Name & Email submitted successfully! QR is now expired.", 200

    return render_template("form.html", qr_id=qr_id)

@app.route("/refresh_qr")
def refresh_qr():
    global current_qr_id, current_qr_path
    
    # Generate a new QR when scanned
    current_qr_id, current_qr_path = generate_qr()
    return jsonify({"new_qr": current_qr_path})

# Function to delete rows with NULL name or email after 1 minute
def delete_null_rows():
    while True:
        # Delete only if name or email is NULL AND record is older than 2 minutes
        cursor.execute(""" 
            DELETE FROM users 
            WHERE (name IS NULL OR email IS NULL)
            AND created_at < NOW() - INTERVAL 2 MINUTE
        """)
        db.commit()
        time.sleep(60)  # Runs every 60 seconds

# Start background task for cleanup
threading.Thread(target=delete_null_rows, daemon=True).start()

@app.route("/api/generate-certificates", methods=["POST"])
def generate_certificates():
    try:
        # Run the certificate script
        subprocess.run(["python", "send_certificate.py"], check=True)
        return jsonify({"message": "Certificates generated and sent successfully."})
    except subprocess.CalledProcessError as e:
        return jsonify({"error": str(e)}), 500

@app.route('/generate-certificate/<qr_id>', methods=['GET', 'POST'])
def generate_certificate_view(qr_id):
    if request.method == 'GET':
        # Fetch user data from the database using qr_id
        cursor.execute("SELECT id, name, email FROM users WHERE qr_id = %s", (qr_id,))
        user = cursor.fetchone()

        if not user:
            return "User not found", 404

        user_id, name, email = user

        # Generate certificate and save to the 'certificates' folder
        output_path = generate_certificate(name, email, user_id)

        return render_template("certificate_page.html", name=name, output_path=output_path, user_id=user_id)

@app.route('/download-certificate/<user_id>', methods=['GET'])
def download_certificate(user_id):
    # Fetch certificate file based on user_id
    cursor.execute("SELECT certificate_path FROM certificates WHERE user_id = %s", (user_id,))
    cert = cursor.fetchone()
    
    if cert:
        return send_from_directory('certificates', cert[0], as_attachment=True)
    return "Certificate not found", 404

@app.route('/send-certificate/<user_id>', methods=['GET'])
def send_certificate(user_id):
    # Fetch user data from the database using user_id
    cursor.execute("SELECT name, email FROM users WHERE id = %s", (user_id,))
    user = cursor.fetchone()

    if not user:
        return "User not found", 404

    name, email = user

    # Fetch certificate path
    cursor.execute("SELECT certificate_path FROM certificates WHERE user_id = %s", (user_id,))
    cert = cursor.fetchone()

    if cert:
        certificate_path = f"certificates/{cert[0]}"
        # Call your email function here to send the certificate
        send_certificate_email(email, certificate_path)
        return f"Certificate sent to {email}."
    return "Certificate not found", 404

# CSV Sheet

@app.route('/upload-csv/', methods=['POST'])
@cross_origin()
def upload_csv():
    file = request.files.get('file')
    table_name = request.form.get('table_name')

    if not file or not file.filename.endswith('.csv'):
        return jsonify({"error": "Please upload a valid CSV file"}), 400

    filename = secure_filename(file.filename)
    filepath = os.path.join(app.config['UPLOAD_FOLDER'], filename)
    file.save(filepath)

    try:
        df = pd.read_csv(filepath)

        # Use given table_name or derive from file
        if not table_name:
            table_name = os.path.splitext(filename)[0].replace(" ", "_").lower()

        # Dynamically create table with columns from CSV
        columns_sql = ', '.join([f"`{col}` TEXT" for col in df.columns])
        create_sql = f"""
        CREATE TABLE IF NOT EXISTS `{table_name}` (
            id INT AUTO_INCREMENT PRIMARY KEY,
            {columns_sql}
        )
        """
        cursor.execute(create_sql)

        # Insert each row of the DataFrame into the table
        for _, row in df.iterrows():
            col_names = ', '.join([f"`{col}`" for col in df.columns])
            placeholders = ', '.join(['%s'] * len(row))
            insert_sql = f"INSERT INTO `{table_name}` ({col_names}) VALUES ({placeholders})"
            cursor.execute(insert_sql, tuple(row))

        db.commit()
        return jsonify({"message": f"✅ CSV uploaded and data stored in table `{table_name}` successfully!"})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)

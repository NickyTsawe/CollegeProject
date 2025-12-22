import qrcode
import uuid
import os
import mysql.connector
import socket

# Database connection
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="",
    database="qr_scanner_db"
)
cursor = db.cursor()

QR_FOLDER = "static/qrs/"
if not os.path.exists(QR_FOLDER):
    os.makedirs(QR_FOLDER)

# Function to get local IP
def get_local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip_address = s.getsockname()[0]
        s.close()
        return ip_address
    except Exception:
        return "localhost"

# Function to generate a QR code
def generate_qr():
    global current_qr_id, current_qr_path, qr_updated

    local_ip = get_local_ip()  # Get system's IP dynamically

    # Check if there's an existing unused QR code
    cursor.execute("SELECT qr_id FROM users WHERE scanned=0 LIMIT 1")
    existing_qr = cursor.fetchone()

    if existing_qr:
        current_qr_id = existing_qr[0]
        current_qr_path = os.path.join(QR_FOLDER, f"{current_qr_id}.png")
        qr_updated = True
        return  # Exit the function if an unused QR already exists

    # Generate a new unique QR ID
    qr_id = str(uuid.uuid4())
    qr_url = f"http://{local_ip}:5000/form/{qr_id}"  # URL for scanning

    # Insert a new row only if there's no unused QR
    cursor.execute("""
        INSERT INTO users (qr_id, scanned, expired) 
        VALUES (%s, 0, 0) 
        ON DUPLICATE KEY UPDATE qr_id=VALUES(qr_id)
    """, (qr_id,))
    db.commit()

    # Generate QR code image
    qr = qrcode.make(qr_url)
    qr_path = os.path.join(QR_FOLDER, f"{qr_id}.png")
    qr.save(qr_path)

    # Store the current QR information
    current_qr_id = qr_id
    current_qr_path = qr_path
    qr_updated = True

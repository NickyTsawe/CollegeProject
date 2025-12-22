import os
import mysql.connector
from datetime import datetime
from PIL import Image, ImageDraw, ImageFont
import smtplib
from email.mime.multipart import MIMEMultipart
from email.mime.base import MIMEBase
from email import encoders
from PIL import ImageFont

# Database Connection
db = mysql.connector.connect(
    host="localhost",
    user="root",
    password="",
    database="qr_scanner_db"
)
cursor = db.cursor()

def convert_image_to_binary(image_path):
    with open(image_path, "rb") as file:
        binary_data = file.read()
    return binary_data

def generate_certificate(name, user_id):
    if not name:
        raise ValueError("Name is required to generate certificate")

    template_path = "Cert.png"
    output_dir = "certificates"
    output_path = os.path.join(output_dir, f"{name}.png")

    if not os.path.exists(output_dir):
        os.makedirs(output_dir)

    image = Image.open(template_path)
    draw = ImageDraw.Draw(image)
    font = ImageFont.load_default()

    bbox = draw.textbbox((0, 0), name, font=font)
    text_width = bbox[2] - bbox[0]
    text_height = bbox[3] - bbox[1]
    image_width, image_height = image.size
    position = ((image_width - text_width) // 2, image_height // 2)

    draw.text(position, name, fill="black", font=font)
    image.save(output_path)

    binary_image = convert_image_to_binary(output_path)

    cursor.execute(
        "INSERT INTO certificates (user_id, certificate_image, issue_date) VALUES (%s, %s, %s)",
        (user_id, binary_image, datetime.now())
    )
    db.commit()

    return output_path  # Now returns path without sending email

def send_certificate(email, file_path):
    sender_email = "dipesh.s.1000@gmail.com"
    sender_password = "peju knby nhjb hwvl"
    subject = "Your Certificate of Achievement"
    body = "Congratulations! Please find your certificate attached."

    msg = MIMEMultipart()
    msg['From'] = sender_email
    msg['To'] = email
    msg['Subject'] = subject

    with open(file_path, "rb") as attachment:
        part = MIMEBase("application", "octet-stream")
        part.set_payload(attachment.read())
        encoders.encode_base64(part)
        part.add_header("Content-Disposition", f"attachment; filename={os.path.basename(file_path)}")
        msg.attach(part)

    server = smtplib.SMTP("smtp.gmail.com", 587)
    server.starttls()
    server.login(sender_email, sender_password)
    server.sendmail(sender_email, email, msg.as_string())
    server.quit()

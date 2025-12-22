// src/components/QRDisplay.js
import React, { useState, useEffect } from "react";
import axios from "axios";

const QRDisplay = () => {
  const [qrPath, setQrPath] = useState("");

  // Fetch the QR code path from the backend
  useEffect(() => {
    const fetchQR = async () => {
      try {
        const response = await axios.get("http://localhost:8000/check_qr_update");
        setQrPath(response.data.qr_path);
      } catch (error) {
        console.error("Error fetching QR code:", error);
      }
    };

    fetchQR();

    // Optionally, refresh the QR code periodically
    const interval = setInterval(fetchQR, 5000); // Every 5 seconds
    return () => clearInterval(interval); // Clean up on component unmount
  }, []);

  return (
    <div style={{ textAlign: "center" }}>
      <h2>Generated QR Code</h2>
      {qrPath ? (
        <img src={`http://localhost:8000/${qrPath}`} alt="QR Code" style={{ width: "300px", height: "300px" }} />
      ) : (
        <p>Loading QR code...</p>
      )}
    </div>
  );
};

export default QRDisplay;

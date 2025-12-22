import React, { useEffect, useState } from "react";

const QRCodePage = () => {
  const [qrPath, setQrPath] = useState("");
  const [serverIp, setServerIp] = useState("");

  useEffect(() => {
    // Fetch server IP dynamically from the backend
    const fetchServerIp = async () => {
      try {
        const response = await fetch("/get_ip"); // Call the backend to get the IP
        const data = await response.json();
        setServerIp(data.ip);  // Store the IP address
      } catch (error) {
        console.error("Failed to fetch server IP:", error);
      }
    };

    fetchServerIp();
  }, []);

  useEffect(() => {
    // If the server IP is available, fetch the QR code
    if (serverIp) {
      const fetchQrCode = async () => {
        try {
          const response = await fetch(`http://${serverIp}:5000/path_to_qr_image`);
          const data = await response.json();
          setQrPath(data.qrPath); // Assuming the QR path is returned in a JSON object
        } catch (error) {
          console.error("Failed to fetch QR code:", error);
        }
      };

      fetchQrCode();
    }
  }, [serverIp]);  // Trigger fetching QR code when server IP is available

  return (
    <div>
      <h1>Scan the QR Code</h1>
      {qrPath ? (
        <img src={qrPath} alt="QR Code" style={{ display: "block", margin: "auto" }} />
      ) : (
        <p>Loading QR Code...</p>
      )}
    </div>
  );
};

export default QRCodePage;

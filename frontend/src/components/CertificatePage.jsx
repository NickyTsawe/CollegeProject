import React from "react";
import { Button } from "@mui/material";

const CertificatePage = () => {
  const userId = 1; // Replace with actual user ID
  const certificatePath = "/static/certificates/sample_certificate.png"; // Replace with dynamic path

  const downloadCertificate = async () => {
    const response = await fetch(`/download-certificate/${userId}`);
    const blob = await response.blob();
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `${userId}_certificate.png`;
    link.click();
  };

  const sendCertificate = async () => {
    const response = await fetch(`/send-certificate/${userId}`);
    const result = await response.text();
    alert(result);
  };

  return (
    <div style={{ padding: "20px", textAlign: "center" }}>
      <h2>Certificate Preview</h2>
      <img
        src={certificatePath}
        alt="Certificate"
        style={{ width: "80%", maxWidth: "800px", marginBottom: "20px" }}
      />
      <div>
        <Button
          variant="contained"
          color="primary"
          onClick={downloadCertificate}
          style={{ marginRight: "10px" }}
        >
          Download Certificate
        </Button>
        <Button variant="contained" color="secondary" onClick={sendCertificate}>
          Send Certificate via Email
        </Button>
      </div>
    </div>
  );
};

export default CertificatePage;

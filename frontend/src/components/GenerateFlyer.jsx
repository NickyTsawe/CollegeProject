import React, { useState, useEffect } from "react";
import { Button, Container, Typography } from "@mui/material";
import axios from "axios";

function GenerateFlyer({ formData }) {
  const [flyerUrl, setFlyerUrl] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // Added state for error handling

  useEffect(() => {
    async function generateFlyer() {
      if (!formData) return; // Safety check to ensure formData is available

      try {
        const requestData = {
          template: formData.selectedTemplate || "template1",
          topic: formData.topic || "Default Topic",
          guest_name: formData.guest_name || "Guest Name",
          date: formData.date || "2024-03-23",
          time: formData.time || "10:00 AM",
          venue: formData.venue || "Default Venue",
        };

        const response = await axios.post("http://127.0.0.1:8000/generate-flyer/", requestData, {
          headers: { "Content-Type": "application/json" },
          responseType: "blob",
        });

        if (response.status === 200) {
          const blob = new Blob([response.data], { type: "image/png" });
          const url = URL.createObjectURL(blob);
          setFlyerUrl(url);
        } else {
          throw new Error("Could not generate flyer. Try again.");
        }
      } catch (error) {
        console.error("Error generating flyer:", error);
        setError("❌ Error generating flyer. Please check your input and try again.");
      } finally {
        setLoading(false);
      }
    }

    generateFlyer();
  }, [formData]);

  return (
    <Container maxWidth="sm">
      <Typography variant="h4" gutterBottom>
        Generated Flyer
      </Typography>

      {loading ? (
        <Typography>⏳ Generating flyer... Please wait.</Typography>
      ) : error ? (
        <Typography color="error">{error}</Typography> // Display error on the UI
      ) : flyerUrl ? (
        <div style={{ marginTop: "20px" }}>
          <img src={flyerUrl} alt="Generated Flyer" style={{ width: "100%", marginTop: "10px" }} />
          <Button variant="contained" color="secondary" href={flyerUrl} download="flyer.png">
            Download Flyer
          </Button>
        </div>
      ) : (
        <Typography>❌ Error: Could not generate flyer. Please try again.</Typography>
      )}
    </Container>
  );
}

export default GenerateFlyer;

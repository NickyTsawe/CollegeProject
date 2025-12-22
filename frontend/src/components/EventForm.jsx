import React, { useState, useEffect } from "react";
import { TextField, Button, Container, Typography, Grid } from "@mui/material";

function EventForm({ setCurrentSection, formData, setFormData }) {
  const [isFormComplete, setIsFormComplete] = useState(false);

  // Get current date in YYYY-MM-DD format
  const today = new Date().toISOString().split("T")[0];

  useEffect(() => {
    // Reset form only when navigating back to this form
    setFormData({
      topic: "",
      guest_name: "",
      date: "",
      time: "",
      venue: "",
      selectedTemplate: formData.selectedTemplate || "", // keep template if needed
    });
  }, []);
  
  // Function to handle input field changes
  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value || "" });
  }

  // Function to handle form submission
  function handleSubmit(e) {
    e.preventDefault();
    if (!isFormComplete) {
      alert("⚠️ Please fill all required fields and select a flyer template!");
      return;
    }

    // ✅ Proceed to flyer generation WITHOUT resetting formData
    setCurrentSection("generateFlyer");
  }

  // Check if all required fields are filled
  useEffect(() => {
    setIsFormComplete(
      formData.topic &&
      formData.guest_name &&
      formData.date &&
      formData.time &&
      formData.venue &&
      formData.selectedTemplate
    );
  }, [formData]);

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>Event Details</Typography>
      <form onSubmit={handleSubmit}>
        <Grid container spacing={2}>
          {["topic", "guest_name", "date", "time", "venue"].map((field) => (
            <Grid item xs={field === "date" || field === "time" ? 6 : 12} key={field}>
              <TextField
                fullWidth
                label={field.charAt(0).toUpperCase() + field.slice(1).replace("_", " ")}
                name={field}
                type={field === "date" ? "date" : field === "time" ? "time" : "text"}
                InputLabelProps={{ shrink: true }}
                value={formData[field] || ""}
                onChange={handleChange}
                required
                inputProps={{
                  min: field === "date" ? today : undefined
                }}
              />
            </Grid>
          ))}
          <Grid item xs={12}>
            <Button 
              variant="contained" 
              color="primary" 
              type="submit" 
              fullWidth
              disabled={!isFormComplete}
            >
              Generate Flyer
            </Button>
          </Grid>
        </Grid>
      </form>
    </Container>
  );
}

export default EventForm;

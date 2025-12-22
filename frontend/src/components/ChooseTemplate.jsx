import React, { useState } from "react";
import { Container, Typography, Box, IconButton, Button } from "@mui/material";
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import flyerTemplate1 from "../assets/flyer1.png";
import flyerTemplate2 from "../assets/flyer2.png";
import flyerTemplate3 from "../assets/flyer3.png";
import flyerTemplate4 from "../assets/flyer4.png";
import flyerTemplate5 from "../assets/flyer5.png";

function ChooseTemplate({ setCurrentSection, formData, setFormData }) {
  const [selectedTemplate, setSelectedTemplate] = useState(formData.selectedTemplate || "");
  const [currentIndex, setCurrentIndex] = useState(0);

  const templates = [
    { img: flyerTemplate1, key: "template1" },
    { img: flyerTemplate2, key: "template2" },
    { img: flyerTemplate3, key: "template3" },
    { img: flyerTemplate4, key: "template4" },
    { img: flyerTemplate5, key: "template5" },
  ];

  function handleTemplateSelect(template) {
    setSelectedTemplate(template);
  }

  function handleNext() {
    if (!selectedTemplate) {
      alert("⚠️ Please select a flyer template before proceeding!");
      return;
    }
    setFormData({ ...formData, selectedTemplate });
    setCurrentSection("eventForm");
  }

  function handleNextFlyer() {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % templates.length);
  }

  function handlePreviousFlyer() {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + templates.length) % templates.length);
  }

  return (
    <Container maxWidth="sm">
      <Box sx={{ textAlign: "center", marginBottom: 4, mt: 6 }}>
        <Typography variant="h4" sx={{ fontWeight: 600, color: "#333", marginBottom: 2 }}>
          Choose Flyer Template
        </Typography>
        <Typography variant="body1" sx={{ color: "#666", fontSize: "1rem" }}>
          Select one of the flyer templates below to proceed.
        </Typography>
      </Box>

      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center" }}>
        <IconButton 
          onClick={handlePreviousFlyer} 
          
          sx={{
            fontSize: "2rem", 
            color: "#007bff", 
            '&:hover': { backgroundColor: "#e3f2fd" },
            marginRight: 2,
          }}
        >
          <ArrowBackIcon />
        </IconButton>

        <Box sx={{ textAlign: "center", marginBottom: 3 }}>
          <img
            src={templates[currentIndex].img}
            alt={templates[currentIndex].key}
            style={{
              width: "250px",
              height: "auto",
              borderRadius: "8px",
              border: selectedTemplate === templates[currentIndex].key ? "3px solid #007bff" : "1px solid #ccc",
              cursor: "pointer",
              transition: "all 0.3s ease",
              boxShadow: selectedTemplate === templates[currentIndex].key
                ? "0 0 12px 4px rgba(0, 123, 255, 0.5)"
                : "0 0 6px rgba(0, 0, 0, 0.1)",
            }}
            onClick={() => handleTemplateSelect(templates[currentIndex].key)}
          />
        </Box>

        <IconButton 
          onClick={handleNextFlyer} 
          sx={{
            fontSize: "2rem", 
            color: "#007bff", 
            '&:hover': { backgroundColor: "#e3f2fd" },
            marginLeft: 2,
          }}
        >
          <ArrowForwardIcon />
        </IconButton>
      </Box>

      <Box sx={{ marginTop: 4 }}>
        <Button
          variant="contained"
          color="primary"
          fullWidth
          onClick={handleNext}
          sx={{
            padding: "12px 16px",
            fontSize: "1.1rem",
            fontWeight: 600,
            borderRadius: "8px",
            backgroundColor: "#007bff",
            '&:hover': {
              backgroundColor: "#0056b3",
            },
            boxShadow: "0 4px 6px rgba(0, 0, 0, 0.1)",
          }}
        >
          Next
        </Button>
      </Box>
    </Container>
  );
}

export default ChooseTemplate;

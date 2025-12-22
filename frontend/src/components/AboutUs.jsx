import React from "react";
import { Box, Typography, Container } from "@mui/material";

function AboutUs() {
  return (
    <Box id="aboutUs" sx={{ padding: "50px 0", backgroundColor: "#f4f4f4" }}>
      <Container maxWidth="lg">
        <Typography variant="h3" sx={{ fontWeight: 600, marginBottom: 3 }}>
          About Us
        </Typography>
        <Typography variant="h6" sx={{ marginBottom: 2 }}>
          Welcome to Code Avaitors – Simplifying Event Management for Educators!
        </Typography>
        <Typography variant="body1" sx={{ color: "#555" }}>
          At Code Avaitors, we believe in the power of technology to make everyday tasks easier. Our mission is to empower teachers by providing an intuitive, all-in-one platform to organize and manage events seamlessly.
          <br />
          We are a team of 5 passionate individuals: Om, Dhanraj, Shreya, Maruti, and Wexx.
        </Typography>
      </Container>
    </Box>
  );
}

export default AboutUs;

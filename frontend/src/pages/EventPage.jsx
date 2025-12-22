import React from "react";
import { Container, Typography, Button, Box } from "@mui/material";

const EventPage = ({ selectedEvent, setCurrentSection }) => {
  return (
    <Container maxWidth="md" sx={{ textAlign: "center", mt: 5 }}>
      <Typography variant="h4" gutterBottom>📅 {selectedEvent} Details</Typography>
      <Typography variant="h6" sx={{ mb: 3 }}>Manage your event by choosing an action:</Typography>

      <Box display="flex" flexDirection="column" gap={2}>
        <Button variant="contained" color="primary" onClick={() => setCurrentSection("eventForm")}>
          📝 Fill Event Form
        </Button>
        <Button variant="contained" color="success" onClick={() => setCurrentSection("generateForm")}>
          🔗 Generate Google Form
        </Button>
        <Button variant="contained" color="warning" onClick={() => setCurrentSection("permissionLetter")}>
          📜 Generate Permission Letter
        </Button>
        <Button variant="contained" color="info" onClick={() => setCurrentSection("invitationLetter")}>
          ✉️ Generate Invitation Letter
        </Button>
      </Box>
    </Container>
  );
};

export default EventPage;

import React from "react";
import { Box, Typography, Container, Button, IconButton } from "@mui/material";
import backgroundImg from "../assets/fergusson.jpg";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import LinkedInIcon from "@mui/icons-material/LinkedIn";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf"; // Flyer icon
import MailOutlineIcon from "@mui/icons-material/MailOutline"; // Letter icon
import EmojiEventsIcon from "@mui/icons-material/EmojiEvents"; // Certificate icon
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead"; // Email icon
import EventNoteIcon from "@mui/icons-material/EventNote"; // Event icon

const Home = () => {
  return (
    <Box
      sx={{
        minHeight: "100vh",
        backgroundImage: `url(${backgroundImg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
      }}
    >
      {/* Top Section with Text Box aligned right */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "flex-end",
          alignItems: "center",
          flex: 1,
          px: { xs: 4, md: 8 },
          pt: { xs: 6, md: 12 },
        }}
      >
        <Box
          sx={{
            backgroundColor: "rgba(245, 238, 231, 0.8)",
            p: { xs: 3, md: 4 },
            maxWidth: 400,
            borderRadius: 1,
            boxShadow: 3,
          }}
        >
          <Typography
            variant="h4"
            fontWeight="bold"
            gutterBottom
            sx={{ fontSize: { xs: "2rem", md: "2.5rem" } }}
          >
            Code Avaitors!
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            paragraph
            sx={{ fontSize: { xs: "0.9rem", md: "1rem" } }}
          >
            Empowering organizers to create seamless events effortlessly.
          </Typography>
         
        </Box>
      </Box>

      {/* Overview Section - Fully Transparent, Small, Left Aligned, and Visually Appealing */}
      <Box
        sx={{
          position: "absolute",
          left: "5%", // Positioned slightly away from the left edge for better alignment
          top: "50%",
          transform: "translateY(-50%)", // Centered vertically
          width: { xs: "80%", sm: "60%", md: "25%" }, // Width adjusted for different screen sizes
          background: "linear-gradient(145deg, rgba(0,0,0,0.6), rgba(0,0,0,0.5))", // Adjusted opacity
          p: { xs: 2, sm: 3 }, // Padding to make the content feel less cramped
          borderRadius: 2, // Rounded corners for a more modern look
          boxShadow: 3, // Optional shadow to create depth
          color: "#fff", // White text for contrast on the dark background
          textAlign: "left",
        }}
      >
        <Typography
          variant="h5"
          fontWeight="bold"
          gutterBottom
          sx={{
            textAlign: "left",
            fontSize: { xs: "1.2rem", md: "1.5rem" },
            color: "#fff", // White text color for better contrast
            textShadow: "2px 2px 8px rgba(0, 0, 0, 0.6)", // Enhanced shadow for readability
          }}
        >
          What We Do
        </Typography>
        <Typography
          variant="body2"
          sx={{
            color: "#fff",
            fontSize: { xs: "0.9rem", md: "1rem" },
            lineHeight: "1.6",
          }}
        >
          Our system helps event organizers:
        </Typography>

        {/* Features List with Icons */}
        <Box sx={{ mt: 2 }}>
          {[ 
            { icon: <PictureAsPdfIcon fontSize="large" />, title: "Generate Flyers", description: "Create customized flyers for events." },
            { icon: <MarkEmailReadIcon fontSize="large" />, title: "Generate Google Forms", description: "Generate forms for event registrations." },
            { icon: <MailOutlineIcon fontSize="large" />, title: "Generate Letters", description: "Generate invitation letters for guests." },
            { icon: <EmojiEventsIcon fontSize="large" />, title: "Generate Certificates", description: "Automatically generate event certificates." },
            { icon: <EventNoteIcon fontSize="large" />, title: "Mark Attendance", description: "Track event attendance efficiently." },
          ].map((feature, index) => (
            <Box
              key={index}
              sx={{
                mt: 2,
                display: "flex",
                alignItems: "center",
                "&:hover": {
                  transform: "scale(1.05)",
                  transition: "transform 0.3s ease-in-out",
                },
              }}
            >
              <Box sx={{ mr: 2 }}>{feature.icon}</Box>
              <Box>
                <Typography variant="body2" fontWeight="bold" sx={{ color: "#fff" }}>
                  {feature.title}:
                </Typography>
                <Typography variant="body2" sx={{ color: "#ddd" }}>
                  {feature.description}
                </Typography>
              </Box>
            </Box>
          ))}
        </Box>
      </Box>

      {/* Footer Section */}
      <Box
        sx={{
          backgroundColor: "#f5f5f5",
          py: 2,
          width: "100%",
          textAlign: "center",
          boxShadow: "0 -1px 5px rgba(0,0,0,0.1)",
        }}
      >
        <Container maxWidth="lg">
          <Typography variant="body2" sx={{ color: "#777" }}>
            &copy; {new Date().getFullYear()} Code Avaitors. All Rights Reserved.
          </Typography>
          {/* Social Media Links */}
          <Box sx={{ display: "flex", justifyContent: "center", mt: 1 }}>
            <IconButton
              sx={{ "&:hover": { color: "#3b5998" } }}
              href="https://facebook.com"
              target="_blank"
            >
              <FacebookIcon />
            </IconButton>
            <IconButton
              sx={{ "&:hover": { color: "#1da1f2" } }}
              href="https://twitter.com"
              target="_blank"
            >
              <TwitterIcon />
            </IconButton>
            <IconButton
              sx={{ "&:hover": { color: "#0077b5" } }}
              href="https://linkedin.com"
              target="_blank"
            >
              <LinkedInIcon />
            </IconButton>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Home;

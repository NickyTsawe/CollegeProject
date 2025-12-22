import React, { useState } from "react";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import ChooseTemplate from "./components/ChooseTemplate";
import EventForm from "./components/EventForm";
import GenerateFlyer from "./components/GenerateFlyer";
import GenerateForm from "./components/GenerateForm";
import GenerateLetters from "./components/GenerateLetters";
import Sidebar from "./components/Sidebar";
import AboutUs from "./components/AboutUs"; // Import AboutUs component
import { Element } from "react-scroll"; // To wrap sections for smooth scrolling
import UploadSheet from "./components/UploadSheet"; 
import QRCodePage from "./components/QRCodePage";  // Import the new QR Code Page
import GenerateCertificate from "./components/GenerateCertificate"; // Adjust the path as needed

import { BrowserRouter as Router, Routes, Route } from "react-router-dom"; // Import React Router

function App() {
  const [showSidebar, setShowSidebar] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [currentSection, setCurrentSection] = useState("chooseTemplate");

  const [formData, setFormData] = useState({
    topic: "",
    guest_name: "",
    date: "",
    time: "",
    venue: "",
    selectedTemplate: "",
  });

  const handleEventSelection = (event) => {
    setSelectedEvent(event);
    setCurrentSection("chooseTemplate");
  };

  const renderCurrentSection = () => {
    const sectionComponents = {
      chooseTemplate: (
        <ChooseTemplate
          setCurrentSection={setCurrentSection}
          formData={formData}
          setFormData={setFormData}
        />
      ),
      eventForm: (
        <EventForm
          setCurrentSection={setCurrentSection}
          formData={formData}
          setFormData={setFormData}
        />
      ),
      generateForm: <GenerateForm />,
      generateLetters: <GenerateLetters />,
      uploadSheet: <UploadSheet />,
      generateFlyer: (
        <GenerateFlyer
          formData={formData}
          setFormData={setFormData}
          setCurrentSection={setCurrentSection}
        />
      ),
    };

    return sectionComponents[currentSection] || <GenerateFlyer />;
  };

  return (
    <Router> {/* Wrap everything in Router for navigation */}
      <div>
        {/* Navbar */}
        <Navbar
          setShowSidebar={setShowSidebar}
          selectedEvent={selectedEvent}
          setSelectedEvent={handleEventSelection}
        />

        {/* Sidebar */}
        <Sidebar
          showSidebar={showSidebar}
          setShowSidebar={setShowSidebar}
          setCurrentSection={setCurrentSection}
        />

        {/* Main Content */}
        {!selectedEvent ? (
          <Home setSelectedEvent={handleEventSelection} />
        ) : (
          renderCurrentSection() // Render the appropriate section dynamically
        )}

        {/* Conditionally render About Us section only if no event is selected */}
        {!selectedEvent && (
          <Element name="aboutUs">
            <AboutUs /> {/* Display the About Us section */}
          </Element>
        )}

        {/* Routes for different pages */}
        <Routes>
          {/* Add route for the QR Code page */}
          <Route path="/qr-code" element={<QRCodePage />} />
        </Routes>
        
        <Routes>
          <Route path="/qr-code" element={<QRCodePage />} />
          <Route path="/generate-certificate" element={<GenerateCertificate />} /> {/* ✅ ADD THIS */}
        </Routes>

      </div>
    </Router>
  );
}

export default App;

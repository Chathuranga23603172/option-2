import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import './Hero.css';

const Hero = () => {
  const navigate = useNavigate();
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    {
      id: 1,
      image: '/images/hero1.jpg',
    
    },
    {
      id: 2,
      image: '/images/hero2.jpg',
     
    },
    {
      id: 3,
      image: '/images/hero3.jpg',
      
    }
  ];

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  // Auto-slide every 5 seconds
  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="hero-section">
      <div 
        className="hero-background"
        style={{ backgroundImage: `url(${slides[currentSlide].image})` }}
      >
        <div className="hero-overlay"></div>
        
        <div className="hero-container">
          {/* Left Side Content */}
          <div className="hero-content">
            <h1 className="hero-heading">
              We Picked Every Item<br />With Care
            </h1>
            <h2 className="hero-subheading">You Must Try</h2>
            <p className="hero-text">
              Use this code to receive 50% discount off all products
            </p>
            <div className="hero-code">
              CODE: FASHION50
            </div>
            <button 
              className="hero-cta"
              onClick={() => navigate('/menswear')}
            >
              Go To Collection →
            </button>
          </div>

          {/* Right Side Model Image */}
          <div className="hero-model">
            <img 
              src={slides[currentSlide].modelImage} 
              alt="Fashion Model" 
              className="model-image"
            />
          </div>
        </div>

        {/* Navigation Arrows */}
        <button className="hero-arrow hero-arrow-left" onClick={prevSlide}>
          <FaChevronLeft />
        </button>
        <button className="hero-arrow hero-arrow-right" onClick={nextSlide}>
          <FaChevronRight />
        </button>

        {/* Slide Indicators */}
        <div className="hero-indicators">
          {slides.map((_, index) => (
            <div
              key={index}
              className={`indicator ${currentSlide === index ? 'active' : ''}`}
              onClick={() => setCurrentSlide(index)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Hero;
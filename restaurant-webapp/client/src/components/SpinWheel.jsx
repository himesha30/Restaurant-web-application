import React, { useState, useRef, useEffect } from 'react';
import { Modal, Button, Spinner } from 'reactstrap';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../styles/SpinWheel.css';

const SpinWheel = ({ isOpen, toggle, onDiscountApplied, cart, totalAmount, userId }) => {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);
  const [resultText, setResultText] = useState('');
  const [finalDiscount, setFinalDiscount] = useState(0);
  const [totalRotation, setTotalRotation] = useState(0);
  const wheelRef = useRef(null);
  
  // Define the wheel segments with better colors
  const segments = [
    { text: '10% OFF', color: '#FF6B6B', discount: 10 },
    { text: '20% OFF', color: '#4ECDC4', discount: 20 },
    { text: '30% OFF', color: '#FFD166', discount: 30 },
    { text: '40% OFF', color: '#6A0572', discount: 40 },
    { text: '50% OFF', color: '#1A936F', discount: 50 },
    { text: 'No Offer', color: '#F7F7F7', discount: 0 },
  ];
  
  useEffect(() => {
    // Reset spin when modal is closed and reopened
    if (isOpen && wheelRef.current) {
      wheelRef.current.style.transition = 'none';
      wheelRef.current.style.transform = 'rotate(0deg)';
      // Force reflow - fix the ESLint error by using void operator
      void wheelRef.current.offsetHeight;
    }
  }, [isOpen]);
  
  const spinWheel = () => {
    if (spinning) return;
    
    setSpinning(true);
    setResult(null);
    setResultText('');
    
    // Random number of full rotations (5-7) plus a random segment
    const segmentAngle = 360 / segments.length;
    const fullRotations = Math.floor(Math.random() * 3) + 5; 
    const randomSegmentIndex = Math.floor(Math.random() * segments.length);
    const segmentRotation = randomSegmentIndex * segmentAngle;
    
    // Calculate total rotation - we add an offset to have the pointer point to the middle of the segment
    const segmentOffset = segmentAngle / 2;
    const newTotalRotation = fullRotations * 360 + segmentRotation + segmentOffset;
    setTotalRotation(newTotalRotation);
    
    // Apply rotation to wheel
    if (wheelRef.current) {
      wheelRef.current.style.transition = 'transform 5s cubic-bezier(0.17, 0.67, 0.21, 0.99)';
      wheelRef.current.style.transform = `rotate(${newTotalRotation}deg)`;
    }
    
    // Calculate which segment will be selected
    setTimeout(() => {
      const selectedSegment = segments[randomSegmentIndex];
      setResult(selectedSegment);
      setResultText(selectedSegment.text);
      setFinalDiscount(selectedSegment.discount);
      setSpinning(false);
      
      // If there's a discount, save it to the user
      if (userId && selectedSegment.discount > 0) {
        saveDiscount(selectedSegment.discount);
      } else if (selectedSegment.discount === 0) {
        toast.info("Better luck next time! No discount this time.");
      }
    }, 5000); // Match this with CSS transition duration
  };
  
  const saveDiscount = async (discount) => {
    try {
      const response = await axios.post('http://localhost:5001/api/wheel/spin', {
        userId: userId,
        discount: discount
      });
      
      if (response.data.success) {
        toast.success(`Congratulations! You got ${discount}% discount!`);
      }
    } catch (error) {
      console.error('Error saving discount:', error);
      toast.error('Failed to save your discount.');
    }
  };
  
  const applyDiscount = () => {
    // Calculate the discounted amount
    const discountAmount = (totalAmount * finalDiscount) / 100;
    const discountedTotal = totalAmount - discountAmount;
    
    // Pass the discount information back to the parent component
    onDiscountApplied(finalDiscount, discountedTotal);
    toggle();
  };
  
  return (
    <Modal isOpen={isOpen} toggle={toggle} className="wheel-modal" centered size="lg">
      <div className="wheel-container" style={{ 
        padding: '2rem', 
        textAlign: 'center',
        borderRadius: '10px', 
        backgroundColor: '#FFFFFF',
        boxShadow: '0 5px 15px rgba(0,0,0,0.1)'
      }}>
        <div className="wheel-header" style={{ marginBottom: '1.5rem' }}>
          <h2 className="wheel-title" style={{ 
            color: '#333', 
            fontWeight: 'bold',
            marginBottom: '0.5rem',
            fontSize: '2rem'
          }}>Spin & Win!</h2>
          <p className="wheel-subtitle" style={{ 
            color: '#666',
            fontSize: '1.1rem' 
          }}>Try your luck and win up to 50% off your order</p>
        </div>
        
        <div className="wheel-wrapper" style={{ 
          position: 'relative',
          margin: '0 auto',
          width: '300px',
          height: '300px',
          maxWidth: '100%'
        }}>
          {/* Pointer */}
          <div className="wheel-pointer" style={{
            position: 'absolute',
            top: '-20px',
            left: '50%',
            transform: 'translateX(-50%)',
            width: '0',
            height: '0',
            borderLeft: '15px solid transparent',
            borderRight: '15px solid transparent',
            borderTop: '30px solid #d93025',
            zIndex: 2
          }}></div>
          
          {/* Wheel */}
          <div className="wheel-outer" style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            borderRadius: '50%',
            overflow: 'hidden',
            boxShadow: '0 0 0 5px #f3f3f3, 0 0 0 10px #e0e0e0, 0 5px 20px rgba(0,0,0,0.2)',
            transition: 'transform 0.2s ease'
          }}>
            <div 
              ref={wheelRef}
              className={`wheel-inner ${spinning ? 'spinning' : ''}`} 
              style={{
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                position: 'relative',
                overflow: 'hidden',
                transform: 'rotate(0deg)'
              }}
            >
              {segments.map((segment, index) => {
                const angle = 360 / segments.length;
                const rotation = index * angle;
                return (
                  <div 
                    key={index}
                    className="wheel-segment" 
                    style={{
                      position: 'absolute',
                      width: '100%',
                      height: '100%',
                      transformOrigin: '50% 50%',
                      transform: `rotate(${rotation}deg)`,
                      clipPath: `polygon(50% 50%, 40% 0%, 100% 0%)`,
                      backgroundColor: segment.color                    }}
                  >
                    <div className="segment-content" style={{
                      position: 'absolute',
                      left: '60%',
                      top: '10%',
                      width: '100%',
                      padding: '0 50px',
                      transform: `translateX(-50%) rotate(${angle/2}deg)`,
                      transformOrigin: 'center bottom'
                    }}>
                      <p style={{
                        margin: 0,
                        color: segment.color === '#F7F7F7' ? '#333' : '#000',
                        fontWeight: 'bold',
                        fontSize: '14px',
                        textShadow: '0px 1px 2px rgba(0,0,0,0.4)',
                        whiteSpace: 'nowrap'
                      }}>{segment.text}</p>
                    </div>
                  </div>
                );
              })}
              <div className="wheel-center" style={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#333',
                boxShadow: 'inset 0 0 0 2px #fff, 0 0 0 5px #e0e0e0',
                zIndex: 1
              }}></div>
            </div>
          </div>
        </div>
        
        <div className="wheel-controls" style={{ 
          marginTop: '2rem',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          {result ? (
            <div className="result-container" style={{
              padding: '1rem',
              borderRadius: '10px',
              backgroundColor: finalDiscount > 0 ? '#f0fff0' : '#f7f7f7',
              boxShadow: '0 2px 10px rgba(0,0,0,0.05)',
              width: '100%',
              maxWidth: '450px'
            }}>
              <h3 className="result-text" style={{
                fontSize: '1.4rem',
                fontWeight: 'bold',
                color: finalDiscount > 0 ? '#2e7d32' : '#757575',
                marginBottom: '1rem'
              }}>{
                finalDiscount > 0 
                  ? `🎉 Congratulations! You got ${resultText}!` 
                  : `😔 ${resultText}`
              }</h3>
              {finalDiscount > 0 && (
                <div className="discount-details" style={{
                  backgroundColor: '#ffffff',
                  padding: '1rem',
                  borderRadius: '8px',
                  marginBottom: '1rem',
                  boxShadow: '0 1px 5px rgba(0,0,0,0.1)'
                }}>
                  <p style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>
                    <span style={{ fontWeight: 'bold' }}>You saved:</span> Rs. {((totalAmount * finalDiscount) / 100).toFixed(2)}
                  </p>
                  <p style={{ fontSize: '1.2rem', fontWeight: 'bold', marginBottom: '0' }}>
                    <span>New Total:</span> Rs. {(totalAmount - (totalAmount * finalDiscount) / 100).toFixed(2)}
                  </p>
                </div>
              )}
              <Button 
                color={finalDiscount > 0 ? "success" : "primary"} 
                size="lg" 
                className="apply-btn"
                onClick={applyDiscount}
                style={{
                  width: '100%',
                  borderRadius: '25px',
                  fontWeight: 'bold',
                  padding: '0.75rem',
                  transition: 'all 0.3s ease'
                }}
              >
                {finalDiscount > 0 ? 'Apply & Checkout' : 'Continue to Checkout'}
              </Button>
            </div>
          ) : (
            <Button 
              color="primary" 
              size="lg" 
              className="spin-btn"
              onClick={spinWheel}
              disabled={spinning}
              style={{
                minWidth: '200px',
                borderRadius: '25px',
                fontWeight: 'bold',
                padding: '0.75rem 2rem',
                backgroundColor: spinning ? '#6c757d' : '#0d6efd',
                border: 'none',
                boxShadow: '0 4px 10px rgba(13, 110, 253, 0.2)',
                transition: 'all 0.3s ease'
              }}
            >
              {spinning ? 
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Spinner size="sm" style={{ marginRight: '10px' }} /> 
                  <span>Spinning...</span>
                </div> : 
                'SPIN THE WHEEL'
              } 
            </Button>
          )}
        </div>
      </div>
    </Modal>
  );
};

export default SpinWheel;

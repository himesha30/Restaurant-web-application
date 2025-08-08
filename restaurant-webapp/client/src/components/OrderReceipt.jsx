import React from "react";
import { Button } from "reactstrap";
import { FaFileDownload } from "react-icons/fa";
import { jsPDF } from "jspdf";
import "jspdf-autotable";

const OrderReceipt = ({ order }) => {
  const generatePDF = () => {
    const doc = new jsPDF();
    
    // Restaurant name and info
    doc.setFontSize(22);
    doc.setTextColor(128, 0, 128); // Purple color
    doc.text("Flavor Fusion Restaurant", 50, 25);
    
    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    doc.text("123 Culinary Street, Foodie City", 50, 32);
    doc.text("Tel: +1-234-567-8900 | Email: info@flavorfusion.com", 50, 37);
    
    // Divider
    doc.setDrawColor(128, 0, 128);
    doc.setLineWidth(0.5);
    doc.line(15, 45, 195, 45);
    
    // Order information
    doc.setFontSize(14);
    doc.setTextColor(0, 0, 0);
    doc.text("ORDER RECEIPT", 15, 55);
    
    doc.setFontSize(10);
    doc.text(`Order ID: ${order._id}`, 15, 65);
    doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`, 15, 70);
    doc.text(`Status: ${order.status.toUpperCase()}`, 15, 75);
    doc.text(`Order Type: ${order.orderType.toUpperCase()}`, 15, 80);
    
    // Customer information
    doc.setFontSize(14);
    doc.text("Customer Details", 120, 65);
    
    doc.setFontSize(10);
    doc.text(`Name: ${order.userName}`, 120, 70);
    doc.text(`Email: ${order.userEmail}`, 120, 75);
    
    // Delivery details if applicable
    if (order.orderType === "delivery" && order.deliveryDetails) {
      doc.setFontSize(14);
      doc.text("Delivery Information", 15, 90);
      
      doc.setFontSize(10);
      doc.text(`Address: ${order.deliveryDetails.address}`, 15, 95);
      doc.text(`City: ${order.deliveryDetails.city}`, 15, 100);
      doc.text(`Postal Code: ${order.deliveryDetails.postalCode}`, 15, 105);
      doc.text(`Phone: ${order.deliveryDetails.phoneNumber}`, 15, 110);
    }
    
    // Order items table
    const tableY = order.orderType === "delivery" ? 120 : 90;
    
    doc.autoTable({
      startY: tableY,
      head: [['Item', 'Price (Rs.)', 'Quantity', 'Subtotal (Rs.)']],
      body: order.items.map(item => [
        item.name,
        item.price.toFixed(2),
        item.quantity,
        (item.price * item.quantity).toFixed(2)
      ]),
      foot: [['Total', '', '', order.totalAmount.toFixed(2)]],
      theme: 'grid',
      headStyles: {
        fillColor: [128, 0, 128],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      footStyles: {
        fillColor: [240, 240, 240],
        textColor: [0, 0, 0],
        fontStyle: 'bold'
      },
      margin: { top: 10 }
    });
    
    // Special instructions if any
    if (order.notes) {
      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(12);
      doc.text("Special Instructions:", 15, finalY);
      doc.setFontSize(10);
      doc.text(order.notes, 15, finalY + 5);
    }
    
    // Footer
    const pageHeight = doc.internal.pageSize.height;
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("Thank you for dining with Flavor Fusion! We hope to serve you again soon.", 15, pageHeight - 20);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 15, pageHeight - 15);
    
    // Save the PDF
    doc.save(`FlavorFusion_Order_${order._id.substr(-6)}.pdf`);
  };

  return (
    <Button
      color="success"
      size="sm"
      className="mt-2 d-flex align-items-center justify-content-center"
      onClick={generatePDF}
      style={{
        backgroundColor: "#8e44ad",
        border: "none",
        borderRadius: "8px",
        padding: "8px 15px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.2)"
      }}
    >
      <FaFileDownload className="me-2" /> Download Receipt
    </Button>
  );
};

export default OrderReceipt;
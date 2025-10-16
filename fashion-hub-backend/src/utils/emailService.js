const nodemailer = require('nodemailer');

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

// Send order confirmation email
exports.sendOrderConfirmation = async (order, user) => {
  try {
    const mailOptions = {
      from: `Fashion Hub <${process.env.EMAIL_USER}>`,
      to: user.email,
      subject: `Order Confirmation - #${order._id}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Thank you for your order!</h2>
          <p>Hi ${user.name},</p>
          <p>Your order has been confirmed and will be processed soon.</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; margin: 20px 0;">
            <h3>Order Details</h3>
            <p><strong>Order ID:</strong> ${order._id}</p>
            <p><strong>Order Date:</strong> ${new Date(order.createdAt).toLocaleDateString()}</p>
            <p><strong>Total Amount:</strong> $${order.totalPrice.toFixed(2)}</p>
            <p><strong>Payment Method:</strong> ${order.paymentMethod.toUpperCase()}</p>
          </div>

          <h3>Items Ordered:</h3>
          <ul>
            ${order.orderItems.map(item => `
              <li>${item.name} (Size: ${item.size}, Qty: ${item.quantity}) - $${(item.price * item.quantity).toFixed(2)}</li>
            `).join('')}
          </ul>

          <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd;">
            <p>You can track your order status in your account dashboard.</p>
            <p>If you have any questions, please contact us at support@fashionhub.com</p>
          </div>

          <p style="margin-top: 30px;">Best regards,<br>Fashion Hub Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent successfully');
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
  }
};

// Send subscription welcome email
exports.sendSubscriptionWelcome = async (email) => {
  try {
    const mailOptions = {
      from: `Fashion Hub <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Welcome to Fashion Hub Newsletter!',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to Fashion Hub!</h2>
          <p>Thank you for subscribing to our newsletter.</p>
          
          <div style="background-color: #f5f5f5; padding: 20px; margin: 20px 0;">
            <h3>🎁 Special Offer</h3>
            <p>As a subscribed member, you'll receive a <strong>20% loyalty discount</strong> after completing 5 orders with us!</p>
          </div>

          <p>Stay tuned for:</p>
          <ul>
            <li>Exclusive deals and discounts</li>
            <li>New collection launches</li>
            <li>Style tips and fashion trends</li>
            <li>Early access to sales</li>
          </ul>

          <p style="margin-top: 30px;">Happy Shopping!<br>Fashion Hub Team</p>
        </div>
      `
    };

    await transporter.sendMail(mailOptions);
    console.log('Subscription welcome email sent successfully');
  } catch (error) {
    console.error('Error sending subscription welcome email:', error);
  }
};

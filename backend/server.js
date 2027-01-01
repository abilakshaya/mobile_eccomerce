const express = require("express");
const cors = require("cors");
require("dotenv").config();

const { Resend } = require("resend");

const app = express();
const resend = process.env.RESEND_API_KEY
    ? new Resend(process.env.RESEND_API_KEY)
    : null;

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.send("MOBIWORLD Backend is Running!");
});
// Receive customer orders and send email notifications
app.post("/api/orders", async (req, res) => {
    try {
        const {
            id,
            customer,
            email,
            phone,
            address,
            city,
            pincode,
            products,
            amount,
            payment,
            date
        } = req.body;

        if (!id || !customer || !phone || !products || amount == null) {
            return res.status(400).json({
                success: false,
                message: "Missing order details"
            });
        }

        if (!resend) {
            return res.status(500).json({
                success: false,
                message: "Email service is not configured"
            });
        }

        const productDetails = products.map(item =>
            `${item.name} - Quantity: ${item.quantity} - Price: ₹${item.price}`
        ).join("\n");

        const { data, error } = await resend.emails.send({
            from: process.env.RESEND_FROM_EMAIL,
            to: [process.env.ORDER_EMAIL],
            subject: `New MobiWorld Order - ${id}`,
            text: `
NEW MOBIWORLD ORDER ❤️

Order ID: ${id}

CUSTOMER DETAILS
Name: ${customer}
Email: ${email}
Phone: ${phone}

DELIVERY ADDRESS
${address}
${city} - ${pincode}

ORDER DETAILS
${productDetails}

Total Amount: ₹${amount}
Payment: ${payment}
Order Date: ${date}
            `
        });

        if (error) {
            console.error("Email error:", error);

            return res.status(500).json({
                success: false,
                message: "Failed to send order email"
            });
        }

        console.log("Order email sent:", id);

        res.status(200).json({
            success: true,
            message: "Order email sent successfully",
            orderId: id
        });

    } catch (error) {
        console.error("Order error:", error);

        res.status(500).json({
            success: false,
            message: "Something went wrong"
        });
    }
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`MOBIWORLD Backend running on port ${PORT}`);
});

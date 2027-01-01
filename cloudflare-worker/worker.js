export default {
    async fetch(request, env) {

        const corsHeaders = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "Content-Type"
        };

        if (request.method === "OPTIONS") {
            return new Response(null, {
                headers: corsHeaders
            });
        }

        const jsonResponse = (data, status = 200) => {
            return new Response(JSON.stringify(data), {
                status,
                headers: {
                    ...corsHeaders,
                    "Content-Type": "application/json"
                }
            });
        };

        // Backend health check
        if (request.method === "GET") {
            return jsonResponse({
                success: true,
                message: "MOBIWORLD Backend is Running!"
            });
        }

        // Receive customer orders
        if (request.method === "POST" &&
            new URL(request.url).pathname === "/api/orders") {

            try {
                const order = await request.json();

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
                } = order;

                if (
                    !id ||
                    !customer ||
                    !email ||
                    !phone ||
                    !address ||
                    !products ||
                    !products.length ||
                    amount == null
                ) {
                    return jsonResponse({
                        success: false,
                        message: "Missing order details"
                    }, 400);
                }

                if (
                    !env.RESEND_API_KEY ||
                    !env.RESEND_FROM_EMAIL ||
                    !env.ORDER_EMAIL
                ) {
                    return jsonResponse({
                        success: false,
                        message: "Email service is not configured"
                    }, 500);
                }

                const productDetails = products.map(item =>
                    `${item.name} - Quantity: ${item.quantity} - Price: ₹${item.price}`
                ).join("\n");

                // Email to store owner
                const ownerEmail = `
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
                `;

                // Email to customer
                const customerEmail = `
Hello ${customer}! ❤️

Thank you for shopping with MobiWorld!

Your order has been successfully received.

ORDER CONFIRMATION
Order ID: ${id}

YOUR PRODUCTS
${productDetails}

Total Amount: ₹${amount}
Payment Method: ${payment}

DELIVERY ADDRESS
${address}
${city} - ${pincode}

Order Date: ${date}

We'll keep you updated about your order.

Thank you for choosing MobiWorld!
                `;

                // Send emails through Resend
                const sendEmail = async (to, subject, text) => {
                    const response = await fetch(
                        "https://api.resend.com/emails",
                        {
                            method: "POST",
                            headers: {
                                "Authorization": `Bearer ${env.RESEND_API_KEY}`,
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({
                                from: env.RESEND_FROM_EMAIL,
                                to: [to],
                                subject,
                                text
                            })
                        }
                    );

                    const result = await response.json();

                    if (!response.ok) {
                        throw new Error(
                            result.message || "Email sending failed"
                        );
                    }

                    return result;
                };

                const [ownerResult, customerResult] = await Promise.all([
                    sendEmail(
                        env.ORDER_EMAIL,
                        `New MobiWorld Order - ${id}`,
                        ownerEmail
                    ),
                    sendEmail(
                        email,
                        `MobiWorld Order Confirmation - ${id}`,
                        customerEmail
                    )
                ]);

                console.log("Owner email sent:", ownerResult.id);
                console.log("Customer email sent:", customerResult.id);

                return jsonResponse({
                    success: true,
                    message: "Order confirmation emails sent successfully",
                    orderId: id
                });

            } catch (error) {
                console.error("Order error:", error);

                return jsonResponse({
                    success: false,
                    message: error.message || "Something went wrong"
                }, 500);
            }
        }

        return jsonResponse({
            success: false,
            message: "Route not found"
        }, 404);
    }
};

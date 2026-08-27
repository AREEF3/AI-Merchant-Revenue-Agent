import { useEffect } from "react";
import { verifyPayment, createOrder } from "../api/client";

export default function RazorpayCheckout({ paymentData, cartId, customerId, onSuccess, onFailure }) {
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.crossOrigin = "anonymous";
    script.onload = openCheckout;
    document.body.appendChild(script);
    return () => document.body.removeChild(script);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openCheckout = () => {
    const options = {
      key: paymentData.key_id,
      amount: paymentData.amount * 100,
      currency: "INR",
      name: "AI Merchant Store",
      description: "Order Payment",
      order_id: paymentData.razorpay_order_id,
      handler: async (response) => {
        try {
          await verifyPayment({
            razorpay_order_id: response.razorpay_order_id,
            razorpay_payment_id: response.razorpay_payment_id,
            razorpay_signature: response.razorpay_signature,
            cart_id: cartId,
          });
          const order = await createOrder({
            cart_id: cartId,
            customer_id: customerId,
            payment_id: response.razorpay_payment_id,
            razorpay_order_id: response.razorpay_order_id,
          });
          onSuccess(order.data);
        } catch {
          onFailure("Payment verification failed. No order was created.");
        }
      },
      modal: { ondismiss: () => onFailure("Payment was cancelled.") },
      theme: { color: "#cba6f7" },
    };
    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", () => onFailure("Payment failed. No order was created."));
    rzp.open();
  };

  return null;
}

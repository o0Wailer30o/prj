package vn.backend.core.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;
import vn.backend.core.constant.ErrorCode;
import vn.backend.core.data.request.PayOSCreatePaymentRequest;
import vn.backend.core.data.request.PayOSWebhookRequest;
import vn.backend.core.data.response.PayOSResponse;
import vn.backend.core.exception.AppException;
import vn.backend.core.repository.OrderRepository;
import vn.backend.core.repository.PaymentRepository;
import vn.backend.entity.data.constant.OrderStatus;
import vn.backend.entity.data.constant.PaymentMethod;
import vn.backend.entity.data.constant.PaymentStatus;
import vn.backend.entity.data.mysql.Order;
import vn.backend.entity.data.mysql.Payment;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.HexFormat;

@Service
@RequiredArgsConstructor
@Slf4j
public class PayOSService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${payos.client-id}")
    private String clientId;

    @Value("${payos.api-key}")
    private String apiKey;

    @Value("${payos.checksum-key}")
    private String checksumKey;

    public PayOSResponse createPaymentLink(PayOSCreatePaymentRequest req) {

        Order order = orderRepository.getById(req.getOrderCode());
        if (order == null) {
            throw new AppException("Order not found", ErrorCode.NOT_FOUND.getCode());
        }

        // Check if payment already completed
        Payment existingPayment = paymentRepository.findByOrderId(order.getId());
        if (existingPayment != null && existingPayment.getPaymentStatus() == PaymentStatus.COMPLETED) {
            throw new AppException("Payment has already been completed for this order", ErrorCode.BAD_REQUEST.getCode());
        }

        String rawData = String.format(
                "amount=%d&cancelUrl=%s&description=%s&orderCode=%d&returnUrl=%s",
                req.getAmount(),
                req.getCancelUrl(),
                req.getDescription(),
                req.getOrderCode(),
                req.getReturnUrl()
        );

        req.setSignature(hmacSHA256(rawData, checksumKey));

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("x-client-id", clientId);
        headers.set("x-api-key", apiKey);

        HttpEntity<PayOSCreatePaymentRequest> entity = new HttpEntity<>(req, headers);

        ResponseEntity<PayOSResponse> response = restTemplate.postForEntity(
                "https://api-merchant.payos.vn/v2/payment-requests",
                entity,
                PayOSResponse.class
        );

        // Create or update Payment entity
        Payment payment;
        if (existingPayment != null) {
            assert response.getBody() != null;
            existingPayment.setTransactionId(response.getBody().getData().getPaymentLinkId());
            existingPayment.setPaymentStatus(PaymentStatus.PENDING);
            existingPayment.setUpdatedAt(LocalDateTime.now());
            existingPayment.setGatewayResponseObject(null);
            payment = paymentRepository.update(existingPayment);
        } else {
            assert response.getBody() != null;
            payment = Payment.builder()
                    .orderId(order.getId())
                    .transactionId(response.getBody().getData().getPaymentLinkId())
                    .externalReference(null)
                    .amount(order.getTotalPrice())
                    .currency("VND")
                    .paymentMethod(PaymentMethod.PAYOS)
                    .paymentStatus(PaymentStatus.PENDING)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
             paymentRepository.insert(payment);
        }

        return response.getBody();
    }

    @Transactional
    public String handleWebhook(PayOSWebhookRequest req) {

        String rawData =
                "amount=" + req.getData().getAmount()
                        + "&orderCode=" + req.getData().getOrderCode()
                        + "&paymentLinkId=" + req.getData().getPaymentLinkId();

        String expectedSignature = hmacSHA256(rawData, checksumKey);
//
//        if (!expectedSignature.equals(req.getSignature())) {
//            log.error("INVALID PAYOS SIGNATURE");
//            return "INVALID SIGNATURE";
//        }

        if (!"00".equals(req.getCode()) || !req.isSuccess()) {
            log.warn("Webhook not success");
            return "IGNORED";
        }

        Integer orderId = req.getData().getOrderCode();

        Payment payment =
                paymentRepository.findByTransactionId(
                        req.getData().getPaymentLinkId()
                );

        if (payment == null) {
            log.warn("Payment not found for order {}", orderId);
            return "PAYMENT NOT FOUND";
        }

        if (payment.getPaymentStatus() == PaymentStatus.COMPLETED) {
            return "ALREADY PROCESSED";
        }

        // 1️⃣ Update payment
        payment.setPaymentStatus(PaymentStatus.COMPLETED);
        payment.setExternalReference(req.getData().getReference());
        payment.setPaidAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());
        payment.setGatewayResponseObject(req);
        paymentRepository.update(payment);

        // 2️⃣ Update order
        Order order = orderRepository.getById(orderId);
        if (order != null && order.getStatus() == OrderStatus.PENDING) {
            order.setStatus(OrderStatus.PROCESSING);
            orderRepository.update(order);
        }

        log.info("PayOS payment completed for order {}", orderId);
        return "OK";
    }


    public String hmacSHA256(String data, String key) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKey = new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKey);
            byte[] rawHmac = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(rawHmac);
        } catch (Exception e) {
            throw new RuntimeException("Cannot generate HMAC", e);
        }
    }
}

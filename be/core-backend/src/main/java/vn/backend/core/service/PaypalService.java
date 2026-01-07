package vn.backend.core.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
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
import vn.backend.core.data.request.PaypalCreatePaymentRequest;
import vn.backend.core.data.response.PaypalResponse;
import vn.backend.core.exception.AppException;
import vn.backend.core.repository.OrderRepository;
import vn.backend.core.repository.PaymentRepository;
import vn.backend.entity.data.constant.OrderStatus;
import vn.backend.entity.data.constant.PaymentMethod;
import vn.backend.entity.data.constant.PaymentStatus;
import vn.backend.entity.data.mysql.Order;
import vn.backend.entity.data.mysql.Payment;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaypalService {

    private final OrderRepository orderRepository;
    private final PaymentRepository paymentRepository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${paypal.client-id}")
    private String clientId;

    @Value("${paypal.client-secret}")
    private String clientSecret;

    @Transactional
    public PaypalResponse createPayment(PaypalCreatePaymentRequest req) {

        Order order = orderRepository.getById(req.getOrderId());
        if (order == null) {
            throw new AppException("Order not found", ErrorCode.NOT_FOUND.getCode());
        }

        String accessToken = getAccessToken();

        Map<String, Object> payload = Map.of(
                "intent", "CAPTURE",
                "purchase_units", List.of(
                        Map.of(
                                "reference_id", order.getId().toString(),
                                "amount", Map.of(
                                        "currency_code", "USD",
                                        "value", order.getTotalPrice().toString()
                                )
                        )
                ),
                "application_context", Map.of(
                        "return_url", req.getReturnUrl(),
                        "cancel_url", req.getCancelUrl()
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(accessToken);
        headers.setContentType(MediaType.APPLICATION_JSON);

        HttpEntity<?> entity = new HttpEntity<>(payload, headers);

        ResponseEntity<Map> response =
                restTemplate.postForEntity(
                        "https://api-m.sandbox.paypal.com/v2/checkout/orders",
                        entity,
                        Map.class
                );

        Map body = response.getBody();
        String paypalOrderId = (String) body.get("id");

        String approveUrl = ((List<Map>) body.get("links"))
                .stream()
                .filter(l -> "approve".equals(l.get("rel")))
                .findFirst()
                .map(l -> (String) l.get("href"))
                .orElseThrow();

        // save payment
        Payment payment = Payment.builder()
                .orderId(order.getId())
                .transactionId(paypalOrderId)
                .amount(order.getTotalPrice())
                .currency("VND")
                .paymentMethod(PaymentMethod.PAYPAL)
                .paymentStatus(PaymentStatus.PENDING)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        paymentRepository.insert(payment);

        return PaypalResponse.builder()
                .orderId(paypalOrderId)
                .approveUrl(approveUrl)
                .build();
    }

    @Transactional
    public String handleWebhook(String payload) throws JsonProcessingException {

        JsonNode json = new ObjectMapper().readTree(payload);
        String eventType = json.get("event_type").asText();

        if (!"CHECKOUT.ORDER.APPROVED".equals(eventType)
                && !"PAYMENT.CAPTURE.COMPLETED".equals(eventType)) {
            return "Sai sự kiện";
        }

        String paypalOrderId =
                json.at("/resource/id").asText();

        Payment payment =
                paymentRepository.findByTransactionId(paypalOrderId);

        if (payment == null ||
                payment.getPaymentStatus() == PaymentStatus.COMPLETED) {
            return "Đã thanh toán rồi";
        }

        payment.setPaymentStatus(PaymentStatus.COMPLETED);
        payment.setPaidAt(LocalDateTime.now());
        payment.setUpdatedAt(LocalDateTime.now());
        paymentRepository.update(payment);

        Order order = orderRepository.getById(payment.getOrderId());
        if (order != null && order.getStatus() == OrderStatus.PENDING) {
            order.setStatus(OrderStatus.PROCESSING);
            orderRepository.update(order);
        }
        return "";
    }

    private String getAccessToken() {
        HttpHeaders headers = new HttpHeaders();
        headers.setBasicAuth(clientId, clientSecret);
        headers.setContentType(MediaType.APPLICATION_FORM_URLENCODED);

        HttpEntity<String> entity =
                new HttpEntity<>("grant_type=client_credentials", headers);

        ResponseEntity<Map> response =
                restTemplate.postForEntity(
                        "https://api-m.sandbox.paypal.com/v1/oauth2/token",
                        entity,
                        Map.class
                );

        return (String) response.getBody().get("access_token");
    }
}

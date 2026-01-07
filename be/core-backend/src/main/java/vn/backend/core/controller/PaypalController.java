package vn.backend.core.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;
import vn.backend.core.data.request.PayOSCreatePaymentRequest;
import vn.backend.core.data.request.PayOSWebhookRequest;
import vn.backend.core.data.request.PaypalCreatePaymentRequest;
import vn.backend.core.data.response.PaypalResponse;
import vn.backend.core.service.PayOSService;
import vn.backend.core.service.PaypalService;

@RestController
@RequiredArgsConstructor
public class PaypalController {

    private final PaypalService paypalService;

    @PostMapping("/paypal/create-payment")
    public ResponseEntity<PaypalResponse> create(@RequestBody PaypalCreatePaymentRequest request) {
        return ResponseEntity.ok(paypalService.createPayment(request));
    }

    @PostMapping("/paypal/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody String payload) throws JsonProcessingException {
        String response = paypalService.handleWebhook(payload);
        return ResponseEntity.ok(response);
    }
}

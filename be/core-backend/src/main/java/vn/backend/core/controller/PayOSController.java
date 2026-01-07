package vn.backend.core.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RestController;
import vn.backend.core.data.request.PayOSCreatePaymentRequest;
import vn.backend.core.data.request.PayOSWebhookRequest;
import vn.backend.core.data.response.PayOSResponse;
import vn.backend.core.service.PayOSService;

@RestController
@RequiredArgsConstructor
public class PayOSController {

    private final PayOSService payOSService;

    @PostMapping("/payos/create-payment")
    public ResponseEntity<PayOSResponse> create(@RequestBody PayOSCreatePaymentRequest request) {
        return ResponseEntity.ok(payOSService.createPaymentLink(request));
    }

    @PostMapping("/payos/webhook")
    public ResponseEntity<String> handleWebhook(@RequestBody PayOSWebhookRequest payload) {
        System.out.println("-----------------------------------");
        String response = payOSService.handleWebhook(payload);
        return ResponseEntity.ok(response);
    }
}

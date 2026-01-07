package vn.backend.core.data.request;

import lombok.AccessLevel;
import lombok.Getter;
import lombok.Setter;
import lombok.experimental.FieldDefaults;

@FieldDefaults(level = AccessLevel.PRIVATE)
@Getter
@Setter
public class PaypalCreatePaymentRequest {
    Integer orderId;
    String returnUrl;
    String cancelUrl;
}

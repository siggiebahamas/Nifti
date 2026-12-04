package ph.nifti.app;

import static org.junit.Assert.*;
import org.junit.Test;

public class PayParseTest {
    private static void in(String pkg, String title, String text, double amt, String payer, String ref) {
        PayParse.Hit h = PayParse.parse(pkg, title, text);
        assertNotNull(text, h);
        assertEquals(amt, h.amount, 0.001);
        assertEquals(payer, h.payer);
        assertEquals(ref, h.reference);
    }
    @Test public void moneyIn() {
        in("com.globe.gcash.android", "GCash", "You have received PHP 1,250.00 of GCash from JUAN DELA CRUZ 09171234567. Ref. No. 5012 345 678901.", 1250, "JUAN DELA CRUZ", "5012345678901");
        in("com.paymaya", "Maya", "You received ₱2,320.00 from Lorna Reyes via InstaPay. Reference: ABC123XYZ", 2320, "Lorna Reyes", "ABC123XYZ");
        in("com.paymaya", "Money in", "Jose Rizal sent you ₱300.00", 300, "Jose Rizal", null);
        in("com.unionbankph.online", "Fund transfer", "PHP 15,000.00 has been credited to your account from RIVERSIDE PET SHOP via InstaPay. Ref: 77889900", 15000, "RIVERSIDE PET SHOP", "77889900");
    }
    @Test public void moneyOutAndOthersIgnored() {
        assertNull(PayParse.parse("com.globe.gcash.android", "GCash", "You have sent PHP 200.00 to JUAN DELA CRUZ. Ref No. 999999"));
        assertNull(PayParse.parse("com.globe.gcash.android", "GCash", "Your OTP is 123456. Do not share."));
        assertNull(PayParse.parse("com.paymaya", "Maya", "You paid ₱150.00 to 7-Eleven"));
        assertNull(PayParse.parse("com.viber.voip", "Juan", "Received P500 thanks"));
    }
}

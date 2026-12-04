package ph.nifti.app;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Reads "you received money" notifications from GCash, Maya and bank apps.
 * Plain Java (no Android parts) so it can be tested on any computer.
 * Only money coming IN is kept. Money going out (sent, paid, cash-out) is ignored.
 */
public final class PayParse {
    private PayParse() {}

    public static final class Hit {
        public final String app; public final double amount; public final String payer; public final String reference;
        Hit(String app, double amount, String payer, String reference) { this.app = app; this.amount = amount; this.payer = payer; this.reference = reference; }
    }

    /** Which money app a phone package belongs to, or null when it is not one we read. */
    public static String app(String pkg) {
        if (pkg == null) return null;
        String p = pkg.toLowerCase(Locale.ROOT);
        if (p.contains("gcash")) return "gcash";
        if (p.contains("paymaya") || p.endsWith(".maya") || p.contains(".maya.")) return "maya";
        String[] banks = {"bdo", "bpi", "metrobank", "unionbank", "securitybank", "landbank", "rcbc", "chinabank", "pnb", "eastwest",
            "psbank", "gotyme", "seabank", "cimb", "tonik", "komo", "maybank", "aub", "robinsonsbank", "ofbank", "dbp"};
        for (String b : banks) if (p.contains(b)) return "bank";
        return null;
    }

    private static final Pattern OUT = Pattern.compile("(?i)\\b(you (have )?(sent|paid|transferred)|sent to|paid to|payment to|cash[ -]?out|withdraw|purchase|bought|debited|deducted|bills? pay|load(ed)? to|otp|one[- ]time|verification code|login|log in)\\b");
    private static final Pattern IN = Pattern.compile("(?i)\\b(receiv|credited|incoming|deposit(ed)?|fund transfer from|transfer from|sent you)\\w*");
    private static final Pattern AMT = Pattern.compile("(?i)(?:PHP|Php|P|₱)\\s?([0-9]{1,3}(?:,[0-9]{3})+(?:\\.[0-9]{1,2})?|[0-9]+(?:\\.[0-9]{1,2})?)");
    private static final Pattern FROM = Pattern.compile("(?i)\\bfrom\\s+([A-Za-zÑñ][A-Za-zÑñ.,'\\- ]{1,60}?)(?=\\s+(?:with|via|on|thru|through|to your|account|acct|ref|reference|mobile|\\+?63|09|\\d)|[.,;:(]|$)");
    private static final Pattern SENTYOU = Pattern.compile("(?i)^([A-Za-zÑñ][A-Za-zÑñ.,'\\- ]{1,60}?)\\s+sent you");
    private static final Pattern REF = Pattern.compile("(?i)\\bref(?:erence)?\\.?\\s*(?:no\\.?|number|#|:)?\\s*:?\\s*([A-Z0-9][A-Z0-9 \\-]{3,30}[A-Z0-9])");

    /** Returns what came in, or null if this is not a "money received" notification. */
    public static Hit parse(String pkg, String title, String text) {
        String app = app(pkg);
        if (app == null) return null;
        String all = ((title == null ? "" : title) + " . " + (text == null ? "" : text)).replaceAll("\\s+", " ").trim();
        if (all.length() < 8) return null;
        if (!IN.matcher(all).find()) return null;
        if (OUT.matcher(all).find() && !Pattern.compile("(?i)receiv|credited|sent you").matcher(all).find()) return null;
        Matcher m = AMT.matcher(all);
        if (!m.find()) return null;
        double amount;
        try { amount = Double.parseDouble(m.group(1).replace(",", "")); } catch (Exception e) { return null; }
        if (!(amount >= 1) || amount > 10_000_000) return null;
        String payer = null;
        Matcher f = FROM.matcher(all);
        while (f.find()) { String c = clean(f.group(1)); if (c != null && !isBrand(c)) { payer = c; break; } }
        if (payer == null) { Matcher s = SENTYOU.matcher(text == null ? "" : text.trim()); if (s.find()) payer = clean(s.group(1)); }
        String ref = null;
        Matcher r = REF.matcher(all);
        if (r.find()) ref = r.group(1).replaceAll("\\s+", "").trim();
        return new Hit(app, amount, payer, ref);
    }

    private static boolean isBrand(String s) {
        String l = s.toLowerCase(Locale.ROOT);
        return l.equals("gcash") || l.equals("maya") || l.equals("instapay") || l.equals("pesonet") || l.startsWith("bank") || l.equals("another bank") || l.equals("other bank");
    }

    private static String clean(String s) {
        if (s == null) return null;
        String c = s.replaceAll("[.,'\\- ]+$", "").replaceAll("\\s+", " ").trim();
        if (c.length() < 2) return null;
        return c.length() > 60 ? c.substring(0, 60) : c;
    }
}

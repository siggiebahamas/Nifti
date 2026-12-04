package ph.nifti.app;

import android.app.Notification;
import android.content.Context;
import android.os.Bundle;
import android.service.notification.StatusBarNotification;

import org.json.JSONArray;
import org.json.JSONObject;

import java.util.List;

/**
 * When GCash, Maya or a bank app says money came in, Nifti hears it the same way it hears Viber
 * (from the notification on this phone) and sends the amount, the sender's name and the reference
 * to the shop, where it is matched with who owes what. The owner still taps Confirm.
 * Nothing else from these apps is read or kept. The owner can turn it off in Nifti (the payment matching popup,
 * "Stop reading payment alerts"), which calls Bridge.payMatch(false).
 */
public final class PayRelay {
    private PayRelay() {}
    private static final String QUEUE = "pay_queue.json";

    /** True when the notification came from a money app (handled here, never treated as a Viber chat). */
    public static boolean handle(Context ctx, StatusBarNotification sbn) {
        if (sbn == null || PayParse.app(sbn.getPackageName()) == null) return false;
        Relay relay = Relay.get(ctx);
        Store store = relay.store;
        if (!store.connected() || store.getBool("pay_off")) return true;
        Notification n = sbn.getNotification();
        if (n == null || n.extras == null) return true;
        if ((n.flags & Notification.FLAG_GROUP_SUMMARY) != 0) return true;
        Bundle ex = n.extras;
        CharSequence t = ex.getCharSequence(Notification.EXTRA_TITLE);
        CharSequence big = ex.getCharSequence(Notification.EXTRA_BIG_TEXT);
        CharSequence txt = big != null ? big : ex.getCharSequence(Notification.EXTRA_TEXT);
        String title = t == null ? "" : t.toString(), text = txt == null ? "" : txt.toString();
        PayParse.Hit h = PayParse.parse(sbn.getPackageName(), title, text);
        if (h == null) return true;
        if (!store.firstTime("pay:" + sbn.getPackageName() + ":" + h.amount + ":" + (h.reference != null ? h.reference : String.valueOf(sbn.getPostTime() / 60000)))) return true;
        try {
            JSONObject it = new JSONObject();
            it.put("app", h.app);
            it.put("amount", h.amount);
            if (h.payer != null) it.put("payer", h.payer);
            if (h.reference != null) it.put("reference", h.reference);
            String raw = (title + " · " + text).trim();
            it.put("raw", raw.length() > 240 ? raw.substring(0, 240) : raw);
            it.put("at", new java.text.SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssZ", java.util.Locale.US).format(new java.util.Date(sbn.getPostTime())));
            store.add(QUEUE, it);
        } catch (Exception ignore) { return true; }
        flush(ctx);
        return true;
    }

    /** Sends what is waiting. Kept on the phone when there is no signal and tried again later. */
    public static void flush(Context ctx) {
        final Store store = Relay.get(ctx).store;
        new Thread(() -> {
            synchronized (PayRelay.class) {
                List<JSONObject> q = store.list(QUEUE);
                if (q.isEmpty() || !store.connected()) return;
                try {
                    JSONArray items = new JSONArray();
                    for (JSONObject o : q) items.put(o);
                    JSONObject args = new JSONObject();
                    args.put("p_items", items);
                    new Api(store).rpc("viber_dev_payment", args);
                    store.saveList(QUEUE, new java.util.ArrayList<>());
                } catch (Api.Fail f) {
                    if (f.disconnected) store.saveList(QUEUE, new java.util.ArrayList<>());
                } catch (Exception ignore) {}
            }
        }, "nifti-pay").start();
    }
}

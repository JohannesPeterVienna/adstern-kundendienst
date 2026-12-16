package at.adstern.servicebericht;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryPurchasesParams;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

/**
 * Vollversion auf Android: einmaliger Kauf (nicht verbrauchbar) über Google Play Billing, dazu der Zähler der eigenen Einsätze.
 * Gleiche Schnittstelle wie das iPhone-Modul (ios/App/App/VollversionPlugin.swift): status, price, used, buy, restore, setUsed
 * und die Meldung „changed“. Die Regeln (drei Einsätze frei) stehen in docs/core.js (License); dieses Modul liefert nur Preis,
 * Besitz und Zähler. Es überträgt nichts an eigene Server; die Kaufabwicklung läuft ausschließlich über Google Play.
 *
 * Unterschied zum iPhone, ehrlich: Android hat keinen Schlüsselbund, der das Löschen der App übersteht. Der Zähler liegt in den
 * App-Einstellungen (SharedPreferences, keine Android-Sicherung: allowBackup=false) und beginnt nach einer Neuinstallation bei 0.
 * Ein Kauf ist an das Google-Konto gebunden und kommt über „Käufe wiederherstellen“ oder beim Start zurück.
 */
@CapacitorPlugin(name = "Vollversion")
public class VollversionPlugin extends Plugin {

    private static final String SPEICHER = "vollversion";
    private static final String ZAEHLER = "eigene-einsaetze";

    private BillingClient client;
    /** Der laufende Kauf: seine Antwort kommt über onPurchasesUpdated. Es gibt höchstens einen (die App sperrt die Tasten). */
    private PluginCall offenerKauf;
    private String offenesProdukt;

    @Override
    public void load() {
        client = BillingClient.newBuilder(getContext())
            .setListener(this::kaufGemeldet)
            .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
            .enableAutoServiceReconnection()
            .build();
    }

    @Override
    protected void handleOnDestroy() {
        if (client != null) client.endConnection();
    }

    // ---------- Verbindung zu Google Play ----------

    private interface Weiter { void los(); }
    private interface Scheitern { void mit(String grund); }

    /** Verbindet bei Bedarf und ruft dann „weiter“ auf; ohne Verbindung „scheitern“ mit Grund. */
    private void verbunden(Weiter weiter, Scheitern scheitern) {
        if (client.isReady()) { weiter.los(); return; }
        client.startConnection(new BillingClientStateListener() {
            private boolean fertig = false;
            @Override public void onBillingSetupFinished(BillingResult r) {
                if (fertig) return; fertig = true;
                if (r.getResponseCode() == BillingClient.BillingResponseCode.OK) weiter.los();
                else scheitern.mit("Google Play nicht erreichbar (" + r.getResponseCode() + ")");
            }
            @Override public void onBillingServiceDisconnected() {
                if (fertig) return; fertig = true;
                scheitern.mit("Google Play getrennt");
            }
        });
    }

    // ---------- Besitz ----------

    /** Ergebnis einer Besitzabfrage: null = ungeklärt (Abfrage gescheitert), sonst gekauft ja/nein. */
    private interface Besitz { void ist(Boolean owned, String grund); }

    /**
     * Fragt Google Play nach den Käufen dieses Kontos (Play hält sie auch ohne Netz bereit). Ein bezahlter, noch nicht bestätigter
     * Kauf wird hier bestätigt (acknowledge) – sonst erstattet Google ihn nach drei Tagen. Ein Kauf, der noch auf Zahlung wartet
     * (PENDING), gilt nicht als Besitz.
     */
    private void besitz(String produkt, Besitz antwort) {
        verbunden(() -> client.queryPurchasesAsync(
            QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
            (r, kaeufe) -> {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { antwort.ist(null, "Abfrage gescheitert (" + r.getResponseCode() + ")"); return; }
                boolean owned = false;
                for (Purchase k : kaeufe) {
                    if (!k.getProducts().contains(produkt)) continue;
                    if (k.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { owned = true; bestaetige(k); }
                }
                antwort.ist(owned, null);
            }), (grund) -> antwort.ist(null, grund));
    }

    private void bestaetige(Purchase k) { bestaetige(k, 0); }

    /**
     * Bestätigt einen bezahlten Kauf. Scheitert es (z. B. Netz weg direkt nach der Zahlung), folgen bis zu drei weitere Versuche
     * nach 5, 10 und 15 Sekunden; danach bei der nächsten Besitzabfrage (Start, Rückkehr in die App, Wiederherstellen) – Lauf 11a.
     */
    private void bestaetige(Purchase k, int versuch) {
        if (k.isAcknowledged()) return;
        client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(k.getPurchaseToken()).build(), (r) -> {
            int c = r.getResponseCode();
            if (c == BillingClient.BillingResponseCode.OK || c == BillingClient.BillingResponseCode.ITEM_NOT_OWNED || versuch >= 3) return;
            new Handler(Looper.getMainLooper()).postDelayed(() -> verbunden(() -> bestaetige(k, versuch + 1), (grund) -> { }), 5000L * (versuch + 1));
        });
    }

    @PluginMethod
    public void status(PluginCall call) {
        String id = call.getString("product", "");
        if (id == null || id.isEmpty()) { call.reject("product fehlt"); return; }
        besitz(id, (owned, grund) -> {
            // ungeklärter Besitz: checked = false, die App behält dann ihren zuletzt bekannten Stand
            JSObject out = new JSObject();
            out.put("checked", owned != null);
            out.put("owned", owned != null && owned);
            out.put("used", liesZaehler());
            call.resolve(out);
        });
    }

    @PluginMethod
    public void restore(PluginCall call) {
        String id = call.getString("product", "");
        if (id == null || id.isEmpty()) { call.reject("product fehlt"); return; }
        // Google Play hat keinen eigenen Abgleich wie Apple: die aktuelle Kaufliste des Kontos ist die Antwort.
        // Ungeklärter Besitz ist kein „nicht gekauft“: dann gilt der Abgleich als nicht gelungen.
        besitz(id, (owned, grund) -> {
            if (owned == null) { call.reject(grund == null ? "Besitz ungeklärt" : grund); return; }
            JSObject out = new JSObject();
            out.put("owned", owned);
            call.resolve(out);
        });
    }

    // ---------- Preis und Kauf ----------

    private interface Produkt { void ist(ProductDetails p, String grund); }

    private void produkt(String id, Produkt antwort) {
        List<QueryProductDetailsParams.Product> liste = Collections.singletonList(
            QueryProductDetailsParams.Product.newBuilder().setProductId(id).setProductType(BillingClient.ProductType.INAPP).build());
        verbunden(() -> client.queryProductDetailsAsync(QueryProductDetailsParams.newBuilder().setProductList(liste).build(), (r, ergebnis) -> {
            if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) { antwort.ist(null, "Produktabfrage gescheitert (" + r.getResponseCode() + ")"); return; }
            for (ProductDetails p : ergebnis.getProductDetailsList()) {
                if (id.equals(p.getProductId())) { antwort.ist(p, null); return; }
            }
            antwort.ist(null, "Produkt nicht gefunden");
        }), (grund) -> antwort.ist(null, grund));
    }

    private static String preis(ProductDetails p) {
        ProductDetails.OneTimePurchaseOfferDetails o = p.getOneTimePurchaseOfferDetails();
        return o == null ? null : o.getFormattedPrice();
    }

    @PluginMethod
    public void price(PluginCall call) {
        String id = call.getString("product", "");
        if (id == null || id.isEmpty()) { call.reject("product fehlt"); return; }
        produkt(id, (p, grund) -> {
            String text = p == null ? null : preis(p);
            if (text == null) { call.reject(grund == null ? "Kein Preis" : grund); return; }
            JSObject out = new JSObject();
            out.put("price", text);
            call.resolve(out);
        });
    }

    @PluginMethod
    public void buy(PluginCall call) {
        String id = call.getString("product", "");
        if (id == null || id.isEmpty()) { call.reject("product fehlt"); return; }
        if (offenerKauf != null) { call.reject("Ein Kauf läuft bereits"); return; }
        produkt(id, (p, grund) -> {
            if (p == null || preis(p) == null) { call.reject(grund == null ? "Produkt nicht kaufbar" : grund); return; }
            getActivity().runOnUiThread(() -> {
                List<BillingFlowParams.ProductDetailsParams> teile = new ArrayList<>();
                teile.add(BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(p).build());
                offenerKauf = call;
                offenesProdukt = id;
                BillingResult r = client.launchBillingFlow(getActivity(), BillingFlowParams.newBuilder().setProductDetailsParamsList(teile).build());
                if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
                    besitzStattMeldung();
                } else if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                    schliesseKauf(false, false, false, "Kauf nicht gestartet (" + r.getResponseCode() + ")");
                }
                // bei OK kommt die Antwort über kaufGemeldet
            });
        });
    }

    /**
     * „Gehört schon diesem Konto“ ist keine Freischaltung: der Besitz wird bei Google Play nachgefragt (dabei auch bestätigt).
     * Bezahlt → freigeschaltet; noch nicht bezahlt (ausstehende Zahlung) → wartet; ungeklärt → Fehler (Konsortium, Lauf 11a).
     */
    private void besitzStattMeldung() {
        String produkt = offenesProdukt;
        if (produkt == null) { schliesseKauf(false, false, false, "Kauf nicht bestätigt"); return; }
        besitz(produkt, (owned, grund) -> {
            if (owned == null) schliesseKauf(false, false, false, grund == null ? "Besitz ungeklärt" : grund);
            else if (owned) schliesseKauf(true, false, false, null);
            else schliesseKauf(false, true, false, null);
        });
    }

    /** Beendet den offenen Kauf genau einmal. */
    private void schliesseKauf(boolean owned, boolean pending, boolean cancelled, String fehler) {
        PluginCall call = offenerKauf;
        offenerKauf = null;
        offenesProdukt = null;
        if (call == null) return;
        if (fehler != null) { call.reject(fehler); return; }
        JSObject out = new JSObject();
        if (owned) out.put("owned", true);
        else if (pending) out.put("pending", true);
        else out.put("cancelled", cancelled);
        call.resolve(out);
    }

    /** Antwort von Google Play auf einen Kauf – auch für Käufe, die später bestätigt werden (z. B. Barzahlung, Familienfreigabe). */
    private void kaufGemeldet(BillingResult r, List<Purchase> kaeufe) {
        int code = r.getResponseCode();
        String produkt = offenesProdukt;
        if (code == BillingClient.BillingResponseCode.OK && kaeufe != null) {
            boolean gekauft = false, wartet = false;
            for (Purchase k : kaeufe) {
                if (produkt != null && !k.getProducts().contains(produkt)) continue;
                if (k.getPurchaseState() == Purchase.PurchaseState.PURCHASED) { gekauft = true; bestaetige(k); }
                else if (k.getPurchaseState() == Purchase.PurchaseState.PENDING) wartet = true;
            }
            if (offenerKauf != null) {
                if (gekauft) schliesseKauf(true, false, false, null);
                else if (wartet) schliesseKauf(false, true, false, null);
                else schliesseKauf(false, false, false, "Kauf nicht bestätigt");
            } else if (gekauft) {
                // ein früher ausstehender Kauf ist jetzt bezahlt: die Oberfläche liest den Besitz neu
                JSObject data = new JSObject();
                data.put("product", "");
                notifyListeners("changed", data);
            }
        } else if (code == BillingClient.BillingResponseCode.USER_CANCELED) {
            schliesseKauf(false, false, true, null);
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            besitzStattMeldung();
        } else {
            schliesseKauf(false, false, false, "Kauf gescheitert (" + code + ")");
        }
    }

    // ---------- Zähler der eigenen Einsätze ----------

    private SharedPreferences speicher() {
        return getContext().getSharedPreferences(SPEICHER, Context.MODE_PRIVATE);
    }

    private int liesZaehler() {
        int n = speicher().getInt(ZAEHLER, 0);
        return Math.max(0, n);
    }

    @PluginMethod
    public void used(PluginCall call) {
        JSObject out = new JSObject();
        out.put("used", liesZaehler());
        call.resolve(out);
    }

    /** Schreibt den Zähler; er geht nie zurück. */
    @PluginMethod
    public void setUsed(PluginCall call) {
        Integer neu = call.getInt("used", 0);
        int n = Math.max(neu == null ? 0 : neu, liesZaehler());
        if (!speicher().edit().putInt(ZAEHLER, n).commit()) { call.reject("Zähler nicht schreibbar"); return; }
        JSObject out = new JSObject();
        out.put("used", n);
        call.resolve(out);
    }
}
